// @flow
import React from 'react';
import {observer} from 'mobx-react';
import {observable, action} from 'mobx';
import {Button, Dialog, Loader} from 'sulu-admin-bundle/components';
import {translate} from 'sulu-admin-bundle/utils';
import {can} from '../services/permissions';
import SubtitleLanguages from '../components/SubtitleLanguages';
import WebhookSettings from '../components/WebhookSettings';
import Feedback from '../components/Feedback';
import {getSettings, saveSettings, testConnection, clearToken} from '../services/api';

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
    // Last settings returned by the API (webhook state); the secret input is write-only.
    @observable settings = {};
    @observable webhookSecret = '';
    @observable message = null;

    componentDidMount() {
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

    @action handleTokenChange = (event: SyntheticInputEvent<HTMLInputElement>) => {
        this.token = event.target.value;
    };

    @action handleLibraryChange = (event: SyntheticInputEvent<HTMLInputElement>) => {
        this.defaultLibraryId = event.target.value;
    };

    @action handlePlayerChange = (event: SyntheticInputEvent<HTMLSelectElement>) => {
        this.defaultPlayer = event.target.value;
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

                    <fieldset className="vo-fieldset" disabled={!canEdit}>
                    <label className="vo-label" htmlFor="vo-api-token">{translate('scale_videooptimizer.api_token')}</label>
                    <input
                        id="vo-api-token"
                        type="password"
                        className="vo-input"
                        value={this.token}
                        placeholder={translate('scale_videooptimizer.api_token_placeholder')}
                        onChange={this.handleTokenChange}
                        autoComplete="off"
                    />

                    <label className="vo-label" htmlFor="vo-default-library">{translate('scale_videooptimizer.default_library')}</label>
                    <input
                        id="vo-default-library"
                        type="text"
                        className="vo-input"
                        value={this.defaultLibraryId}
                        onChange={this.handleLibraryChange}
                    />

                    <label className="vo-label" htmlFor="vo-default-player">{translate('scale_videooptimizer.default_player')}</label>
                    <select
                        id="vo-default-player"
                        className="vo-input"
                        value={this.defaultPlayer}
                        onChange={this.handlePlayerChange}
                    >
                        <option value="hosted">{translate('scale_videooptimizer.player_hosted')}</option>
                        <option value="native">{translate('scale_videooptimizer.player_native')}</option>
                    </select>
                    </fieldset>

                    {canEdit && <div className="vo-actions">
                        <Button skin="primary" onClick={this.handleSave} loading={this.saving}>
                            {translate('scale_videooptimizer.save')}
                        </Button>
                        <Button skin="secondary" onClick={this.handleTest} disabled={!this.configured}>
                            {translate('scale_videooptimizer.test_connection')}
                        </Button>
                        {this.configured && (
                            <Button skin="link" onClick={this.handleRemoveClick} disabled={this.removing}>
                                {translate('scale_videooptimizer.remove_token')}
                            </Button>
                        )}
                    </div>}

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

export default Settings;
