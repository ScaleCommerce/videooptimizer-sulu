// @flow
import React from 'react';
import {observer} from 'mobx-react';
import {observable, action} from 'mobx';
import {Button, Dialog, Input, Loader, SingleSelect} from 'sulu-admin-bundle/components';
import {withToolbar} from 'sulu-admin-bundle/containers';
import {translate} from 'sulu-admin-bundle/utils';
import {can} from '../services/permissions';
import SubtitleLanguages from '../components/SubtitleLanguages';
import WebhookSettings from '../components/WebhookSettings';
import Feedback from '../components/Feedback';
import FormField from '../components/FormField';
import {getSettings, getLibraries, saveSettings, testConnection, clearToken} from '../services/api';

@observer
class Settings extends React.Component<*> {
    @observable loading = true;
    // The settings (webhook state, saved defaults) were loaded: the webhook save needs them.
    @observable settingsLoaded = false;
    @observable saving = false;
    @observable savingWebhook = false;
    @observable removing = false;
    @observable showRemoveDialog = false;
    @observable configured = false;
    @observable token = '';
    @observable defaultLibraryId = '';
    @observable defaultPlayer = 'hosted';
    // Libraries for the default-library select (empty when the token is missing or the API is not reachable).
    @observable libraries = [];
    // Last settings returned by the API (webhook state); the secret input is write-only.
    @observable settings = {};
    @observable webhookSecret = '';
    @observable message = null;

    // Fills the default-library select; called again after a token was saved (before, the list was empty).
    loadLibraries() {
        getLibraries()
            .then(action((libraries) => { this.libraries = libraries; }))
            .catch(() => {});
    }

    componentDidMount() {
        this.loadLibraries();
        getSettings()
            .then(action((data) => {
                this.settings = data;
                this.settingsLoaded = true;
                this.configured = !!data.configured;
                this.defaultLibraryId = data.defaultLibraryId || '';
                this.defaultPlayer = data.defaultPlayer || 'hosted';
                this.loading = false;
            }))
            .catch(action((error) => {
                // Never trap the settings form behind a failed load — the token must always be enterable,
                // even when nothing is configured yet or the API routes are missing.
                this.loading = false;
                this.message = {type: 'error', text: error.message || String(error)};
            }));
    }

    @action handleTokenChange = (value: ?string) => {
        this.token = value || '';
    };

    @action handleLibraryChange = (value: string) => {
        this.defaultLibraryId = value;
    };

    @action handlePlayerChange = (value: string) => {
        this.defaultPlayer = value;
    };

    @action handleWebhookSecretChange = (value) => {
        this.webhookSecret = value;
    };

    @action handleWebhookChanged = (data) => {
        this.settings = data;
    };

    @action handleSave = () => {
        this.saving = true;
        this.message = null;
        saveSettings({token: this.token, defaultLibraryId: this.defaultLibraryId, defaultPlayer: this.defaultPlayer, webhookSecret: this.webhookSecret})
            .then(action((data) => {
                this.settings = data;
                this.configured = !!data.configured;
                this.token = '';
                this.webhookSecret = '';
                this.saving = false;
                this.message = {type: 'success', text: translate('scale_videooptimizer.saved')};
                this.loadLibraries();
            }))
            .catch(action((error) => {
                this.saving = false;
                this.message = {type: 'error', text: error.message || String(error)};
            }));
    };

    @action handleMessage = (message) => {
        this.message = message;
    };

    @action clearMessage = () => {
        this.message = null;
    };

    // Saves only the webhook secret: the other fields are sent as last saved, so unsaved edits in the token card
    // neither get saved nor lost.
    @action handleSaveWebhook = () => {
        this.savingWebhook = true;
        this.message = null;
        // The saved defaults are read again right before saving, so a stale or partial copy never overwrites them.
        getSettings()
            .then((fresh) => saveSettings({
                token: '',
                defaultLibraryId: fresh.defaultLibraryId || '',
                defaultPlayer: fresh.defaultPlayer || 'hosted',
                webhookSecret: this.webhookSecret,
            }))
            .then(action((data) => {
                this.settings = data;
                this.webhookSecret = '';
                this.savingWebhook = false;
                this.message = {type: 'success', text: translate('scale_videooptimizer.webhook_saved')};
            }))
            .catch(action((error) => {
                this.savingWebhook = false;
                this.message = {type: 'error', text: error.message || String(error)};
            }));
    };

    @action handleTest = () => {
        this.message = null;
        testConnection().then(action((result) => {
            this.message = result.ok
                ? {type: 'success', text: translate('scale_videooptimizer.test_ok', {count: result.libraryCount})}
                : {type: 'error', text: translate('scale_videooptimizer.test_failed', {message: result.message})};
        }));
    };

    @action handleRemoveClick = () => {
        this.showRemoveDialog = true;
    };

    @action handleRemoveCancel = () => {
        this.showRemoveDialog = false;
    };

    @action handleRemoveConfirm = () => {
        this.removing = true;
        this.message = null;
        clearToken()
            .then(action((data) => {
                this.configured = !!data.configured;
                this.removing = false;
                this.showRemoveDialog = false;
                this.message = {type: 'success', text: translate('scale_videooptimizer.token_removed')};
            }))
            .catch(action((error) => {
                this.removing = false;
                this.showRemoveDialog = false;
                this.message = {type: 'error', text: error.message || String(error)};
            }));
    };

    // Options of the default-library select: "none", the token's libraries and (if it is not among them) the stored id.
    libraryOptions() {
        const options = [
            <SingleSelect.Option key="" value="">{translate('scale_videooptimizer.default_library_none')}</SingleSelect.Option>,
        ];
        let known = this.defaultLibraryId === '';
        this.libraries.forEach((library) => {
            known = known || library.id === this.defaultLibraryId;
            options.push(<SingleSelect.Option key={library.id} value={library.id}>{library.name}</SingleSelect.Option>);
        });
        if (!known) {
            options.push(<SingleSelect.Option key={this.defaultLibraryId} value={this.defaultLibraryId}>{this.defaultLibraryId}</SingleSelect.Option>);
        }

        return options;
    }

    render() {
        if (this.loading) {
            return <div className="vo-page"><Loader /></div>;
        }

        const canEdit = can('settings', 'edit');

        return (
            <div className="vo-page">
                <Feedback
                    error={this.message && 'error' === this.message.type ? this.message.text : null}
                    success={this.message && 'error' !== this.message.type ? this.message.text : null}
                    onClose={this.clearMessage}
                />
                <div className="vo-card">
                    <h1>{translate('scale_videooptimizer.settings_title')}</h1>
                    <p className="vo-intro">{translate('scale_videooptimizer.settings_intro')}</p>

                    <div className={'vo-status ' + (this.configured ? 'vo-status--ok' : 'vo-status--warn')}>
                        {this.configured
                            ? translate('scale_videooptimizer.token_configured')
                            : translate('scale_videooptimizer.token_missing')}
                    </div>

                    <FormField id="vo-api-token" label={translate('scale_videooptimizer.api_token')}>
                        <Input
                            id="vo-api-token"
                            type="password"
                            value={this.token}
                            placeholder={translate('scale_videooptimizer.api_token_placeholder')}
                            onChange={this.handleTokenChange}
                            autocomplete="off"
                            disabled={!canEdit}
                        />
                    </FormField>

                    <FormField id="vo-default-library" label={translate('scale_videooptimizer.default_library')} help={translate('scale_videooptimizer.default_library_help')} group>
                        <SingleSelect value={this.defaultLibraryId} onChange={this.handleLibraryChange} disabled={!canEdit}>
                            {this.libraryOptions()}
                        </SingleSelect>
                    </FormField>

                    <FormField id="vo-default-player" label={translate('scale_videooptimizer.default_player')} group>
                        <SingleSelect value={this.defaultPlayer} onChange={this.handlePlayerChange} disabled={!canEdit}>
                            <SingleSelect.Option value="hosted">{translate('scale_videooptimizer.player_hosted')}</SingleSelect.Option>
                            <SingleSelect.Option value="native">{translate('scale_videooptimizer.player_native')}</SingleSelect.Option>
                        </SingleSelect>
                    </FormField>
                </div>

                <WebhookSettings
                    settings={this.settings}
                    secret={this.webhookSecret}
                    onSecretChange={this.handleWebhookSecretChange}
                    onChanged={this.handleWebhookChanged}
                    onSave={this.handleSaveWebhook}
                    saving={this.savingWebhook}
                    ready={this.settingsLoaded}
                    onMessage={this.handleMessage}
                />

                {this.configured && <SubtitleLanguages onMessage={this.handleMessage} />}

                <Dialog
                    cancelText={translate('sulu_admin.cancel')}
                    confirmLoading={this.removing}
                    confirmText={translate('scale_videooptimizer.remove_token')}
                    onCancel={this.handleRemoveCancel}
                    onConfirm={this.handleRemoveConfirm}
                    open={this.showRemoveDialog}
                    title={translate('scale_videooptimizer.remove_token')}
                >
                    {translate('scale_videooptimizer.remove_token_confirm')}
                </Dialog>
            </div>
        );
    }
}

// Save, test and remove live in the Sulu toolbar like in any core form view.
export default withToolbar(Settings, function() {
    if (this.loading || !can('settings', 'edit')) {
        return {items: []};
    }

    const items = [
        {
            type: 'button',
            label: translate('scale_videooptimizer.save'),
            icon: 'su-save',
            primary: true,
            loading: this.saving,
            onClick: this.handleSave,
        },
        {
            type: 'button',
            label: translate('scale_videooptimizer.test_connection'),
            icon: 'su-check-circle',
            disabled: !this.configured,
            onClick: this.handleTest,
        },
    ];
    if (this.configured) {
        items.push({
            type: 'button',
            label: translate('scale_videooptimizer.remove_token'),
            icon: 'su-trash-alt',
            disabled: this.removing,
            onClick: this.handleRemoveClick,
        });
    }

    return {items};
});
