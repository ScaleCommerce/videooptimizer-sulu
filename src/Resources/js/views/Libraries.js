// @flow
import React from 'react';
import {observer} from 'mobx-react';
import {observable, action, computed, reaction} from 'mobx';
import {Button, Checkbox, Dialog, Input, Loader, SingleSelect} from 'sulu-admin-bundle/components';
import Hint from 'sulu-admin-bundle/components/Hint';
import {withToolbar} from 'sulu-admin-bundle/containers';
import FolderList from 'sulu-admin-bundle/components/FolderList';
import {translate} from 'sulu-admin-bundle/utils';
import {
    getLibraries,
    getEncodings,
    createLibrary,
    updateLibrary,
    deleteLibrary,
    reprocessLibrary,
} from '../services/api';
import {can} from '../services/permissions';
import {replaceRoute} from '../services/routing';
import {formatBytes} from '../services/format';
import {joinKeys, planLadder, sameKeys, splitKeys, storedKeys} from '../services/ladder';
import {userLocale} from '../services/locale';
import SavingsSummary from '../components/SavingsSummary';
import Feedback from '../components/Feedback';
import ApiNotice from '../components/ApiNotice';
import FormField from '../components/FormField';

const CREATE_ID = '__new__';

function formatDate(value: ?string): string {
    if (!value) {
        return '—';
    }
    const date = new Date(value);

    return isNaN(date.getTime()) ? value : date.toLocaleDateString(userLocale());
}

@observer
class Libraries extends React.Component<*> {
    @observable loading = true;
    @observable libraries = [];
    // {codecs: [{key,label,access,available}], resolutions: [...]} — org-wide encoding options.
    @observable encodings = {codecs: [], resolutions: []};

    // The open library lives in the URL (?library=<id>, or `__new__` for the create form), bound to the router, so
    // the browser's back button and links work: null = the list.
    activeBox = observable.box(undefined);
    disposers = [];

    // Shared cockpit form state (create and edit).
    @observable formName = '';
    @observable formDescription = '';
    @observable selectedCodecs = [];
    @observable selectedResolutions = [];
    // The ladder the edit form was filled with: only what differs from it is a change of the user.
    @observable loadedLadder = {codecs: [], resolutions: []};
    // A save that removes options and waits for the confirmation: {id, payload, options, narrowsAll, qualityChanged}.
    // `payload` is without the ladder: that is planned again on confirm, from the library as stored then.
    @observable removal = null;
    @observable formQuality = 'performance';
    @observable saving = false;

    @observable error = null;
    @observable success = null;
    // Loading the libraries failed (e.g. token rejected): no "new library" or "select" hints next to the error.
    @observable loadFailed = false;
    @observable deleteId = null;
    @observable deleting = false;
    @observable reprocessId = null;
    @observable reprocessing = false;
    // "Re-encode all qualities" in the reprocess dialog; pre-ticked after the quality mode changed.
    @observable forceReprocess = false;
    @observable forceReprocessSuggestedFor = null;

    get activeId(): ?string {
        return this.activeBox.get();
    }

    componentDidMount() {
        const {router} = this.props;
        if (router) {
            router.bind('library', this.activeBox, undefined);
        }
        this.disposers = [reaction(() => this.activeBox.get(), this.handleRoute)];
        this.load();
    }

    componentWillUnmount() {
        this.disposers.forEach((dispose) => dispose());
        this.disposers = [];
    }

    // The URL changed (back button, link, toolbar): fill the form for the library it names.
    handleRoute = () => {
        const keep = this.keepFeedback;
        this.keepFeedback = false;
        if (!this.loading) {
            this.fillForm(keep);
        }
    };

    // The next route change was caused by a save/delete here: its success message must survive the refill.
    keepFeedback = false;

    openSettings = () => {
        const {router} = this.props;
        if (router) {
            router.navigate('scale_videooptimizer.settings');
        }
    };

    @action load = () => {
        this.loading = true;
        this.loadFailed = false;
        this.error = null;
        getLibraries()
            .then(action((libraries) => {
                this.libraries = libraries;
                this.loading = false;
                this.fillForm();
            }))
            .catch(action((e) => {
                this.loading = false;
                this.loadFailed = true;
                this.error = 428 === e.status
                    ? translate('scale_videooptimizer.not_configured')
                    : (e.message || String(e));
            }));

        // Best-effort: the ladder pickers still work from stored keys if this fails.
        getEncodings()
            .then(action((encodings) => {
                this.encodings = encodings;
                this.selectAllResolutions();
            }))
            .catch(() => {});
    }

    @computed get activeLibrary(): ?Object {
        if (!this.activeId || this.activeId === CREATE_ID) {
            return null;
        }

        return this.libraries.find((library) => library.id === this.activeId) || null;
    }

    // A delivery-only library (media_managed === false) can't change its ladder or reprocess.
    @computed get mediaManaged(): boolean {
        const library = this.activeLibrary;

        return !library || library.media_managed !== false;
    }

    // A library without stored resolutions has all of them: tick them once the options are known.
    @action selectAllResolutions() {
        const library = this.activeLibrary;
        if (library && !splitKeys(library.resolutions).length && !this.selectedResolutions.length) {
            const all = storedKeys(library, 'resolutions', this.encodings);
            this.selectedResolutions = all;
            this.loadedLadder = {codecs: this.loadedLadder.codecs, resolutions: all};
        }
    }

    // Opening a library or the create form only changes the URL; the reaction fills the form.
    @action selectLibrary = (id: string | number) => {
        this.activeBox.set(String(id));
    };

    @action startCreate = () => {
        this.activeBox.set(CREATE_ID);
    };

    @action closeCockpit = () => {
        this.activeBox.set(undefined);
    };

    // Fills the form from the library named by the URL (an unknown id falls back to the list).
    @action fillForm(keepFeedback: boolean = false) {
        const id = this.activeBox.get();
        this.removal = null;
        if (!keepFeedback) {
            this.success = null;
            this.error = null;
        }
        if (id === CREATE_ID) {
            if (!can('libraries', 'add')) {
                replaceRoute(this.props.router, () => this.activeBox.set(undefined));

                return;
            }
            this.formName = '';
            this.formDescription = '';
            this.selectedCodecs = [];
            this.selectedResolutions = [];
            this.formQuality = 'performance';

            return;
        }
        if (!id) {
            return;
        }
        const library = this.libraries.find((l) => l.id === id);
        if (!library) {
            replaceRoute(this.props.router, () => this.activeBox.set(undefined));

            return;
        }
        this.formName = library.name || '';
        this.formDescription = library.description || '';
        this.selectedCodecs = storedKeys(library, 'codecs', this.encodings);
        this.selectedResolutions = storedKeys(library, 'resolutions', this.encodings);
        this.loadedLadder = {codecs: this.selectedCodecs.slice(), resolutions: this.selectedResolutions.slice()};
        this.formQuality = library.encoding_quality || 'performance';
    }

    @action handleNameChange = (value: ?string) => {
        this.formName = value || '';
    };

    @action handleDescriptionChange = (value: ?string) => {
        this.formDescription = value || '';
    };

    @action handleQualityChange = (value: string) => {
        this.formQuality = value;
    };

    @action toggleCodec = (key: string) => {
        this.selectedCodecs = this.selectedCodecs.includes(key)
            ? this.selectedCodecs.filter((k) => k !== key)
            : [...this.selectedCodecs, key];
    };

    @action toggleResolution = (key: string) => {
        this.selectedResolutions = this.selectedResolutions.includes(key)
            ? this.selectedResolutions.filter((k) => k !== key)
            : [...this.selectedResolutions, key];
    };

    // The API's comma-separated form of the selected keys, in the catalog order.
    ladderValue(group: string, selected: Array<string>): string {
        return joinKeys(this.encodings[group], selected.slice());
    }

    groupChanged(group: 'codecs' | 'resolutions'): boolean {
        const selected = group === 'codecs' ? this.selectedCodecs : this.selectedResolutions;

        return !sameKeys(this.loadedLadder[group].slice(), selected.slice());
    }

    // True when the in-form ladder differs from the one the form was loaded with.
    ladderChanged(): boolean {
        return !!this.activeLibrary && this.mediaManaged && (this.groupChanged('codecs') || this.groupChanged('resolutions'));
    }

    // An empty list is never saved: the API would read it as "default codec" or "all resolutions".
    ladderEmpty(): boolean {
        return this.ladderChanged() && (
            (this.groupChanged('codecs') && !this.selectedCodecs.length)
            || (this.groupChanged('resolutions') && !this.selectedResolutions.length)
        );
    }

    // True when the in-form quality mode differs from the saved library: finished renditions are
    // then only re-encoded by a forced reprocess.
    qualityChanged(): boolean {
        const library = this.activeLibrary;

        return !!library && (library.encoding_quality || 'performance') !== this.formQuality;
    }

    // Reloads the list and selects `selectId`; `success` is shown after the selection (which clears feedback).
    reload(selectId: ?string, success: ?string = null) {
        getLibraries()
            .then(action((libraries) => {
                this.libraries = libraries;
                const target = selectId && libraries.some((l) => l.id === selectId) ? selectId : undefined;
                if (this.activeBox.get() === target) {
                    // No route change: the form is refilled here.
                    this.fillForm(true);
                } else {
                    this.keepFeedback = true;
                    // After a delete the library's page must not stay in the history.
                    replaceRoute(this.props.router, () => this.activeBox.set(target));
                }
                this.success = success;
            }))
            .catch(action((e) => { this.error = e.message || String(e); }));
    }

    @action save = () => {
        const name = this.formName.trim();
        if (!name) {
            return;
        }
        this.saving = true;
        this.error = null;

        if (this.activeId === CREATE_ID) {
            const payload = {name};
            const description = this.formDescription.trim();
            const codec = this.ladderValue('codecs', this.selectedCodecs);
            const resolutions = this.ladderValue('resolutions', this.selectedResolutions);
            // Omit empty optionals on create so we don't overwrite server defaults.
            if (description) {
                payload.description = description;
            }
            // New libraries start with the API default (performance); only send a deliberate choice.
            if (this.formQuality !== 'performance') {
                payload.encoding_quality = this.formQuality;
            }
            if (codec) {
                payload.codec = codec;
            }
            if (resolutions) {
                payload.resolutions = resolutions;
            }

            createLibrary(payload)
                .then(action((created) => {
                    this.saving = false;
                    this.reload(created && created.id, translate('scale_videooptimizer.library_created'));
                }))
                .catch(action((e) => { this.saving = false; this.error = e.message || String(e); }));

            return;
        }

        if (this.ladderEmpty()) {
            this.saving = false;

            return;
        }

        // Edit: always send name/description (empty clears).
        const id = this.activeId;
        const payload = {name, description: this.formDescription.trim()};
        const qualityChanged = this.mediaManaged && this.qualityChanged();
        // Only send the quality when the user changed it, never the displayed fallback value.
        if (qualityChanged) {
            payload.encoding_quality = this.formQuality;
        }
        // Codec and resolutions are only sent when changed here (never for a delivery-only library).
        if (!this.ladderChanged()) {
            this.update(id, payload, qualityChanged);

            return;
        }

        this.saveLadder(id, payload, qualityChanged);
    };

    // Compares with the stored state first: others may have changed the library meanwhile. `confirmed` is the
    // removal the editor agreed to; anything else that would be removed is asked again.
    saveLadder(id: ?string, payload: Object, qualityChanged: boolean, confirmed: ?Object = null) {
        getLibraries()
            .then(action((libraries) => {
                if (this.activeId !== id) {
                    this.saving = false;

                    return;
                }
                const fresh = libraries.find((library) => library.id === id);
                if (!fresh) {
                    this.saving = false;
                    this.error = translate('scale_videooptimizer.error_not_found');

                    return;
                }
                const plan = planLadder({
                    loaded: {codecs: this.loadedLadder.codecs.slice(), resolutions: this.loadedLadder.resolutions.slice()},
                    selected: {codecs: this.selectedCodecs.slice(), resolutions: this.selectedResolutions.slice()},
                    fresh,
                    catalog: this.encodings,
                });
                // The form takes over the stored state, so it shows what a locked option refers to.
                if (plan.keys) {
                    this.loadedLadder = plan.stored;
                    this.selectedCodecs = plan.keys.codecs;
                    this.selectedResolutions = plan.keys.resolutions;
                }
                if (plan.error) {
                    this.saving = false;
                    if (plan.error === 'locked') {
                        this.error = translate('scale_videooptimizer.ladder_locked', {options: plan.options.join(', ')});
                    } else {
                        this.error = translate(plan.error === 'empty'
                            ? 'scale_videooptimizer.ladder_empty_hint'
                            : 'scale_videooptimizer.ladder_unreadable');
                    }

                    return;
                }
                const options = plan.removed.slice().sort().join(', ');
                if (options && !(confirmed && confirmed.options === options && confirmed.narrowsAll === plan.narrowsAll)) {
                    this.saving = false;
                    this.removal = {id, payload, options, narrowsAll: plan.narrowsAll, qualityChanged};

                    return;
                }
                this.update(id, Object.assign({}, payload, plan.payload), qualityChanged);
            }))
            .catch(action((e) => {
                this.saving = false;
                this.error = translate('scale_videooptimizer.ladder_unreadable') + ' ' + (e.message || String(e));
            }));
    }

    @action update(id: ?string, payload: Object, qualityChanged: boolean) {
        this.saving = true;
        updateLibrary(id, payload)
            .then(action(() => {
                this.saving = false;
                if (qualityChanged) {
                    this.forceReprocessSuggestedFor = id;
                }
                this.reload(id, translate('scale_videooptimizer.library_saved'));
            }))
            .catch(action((e) => { this.saving = false; this.error = e.message || String(e); }));
    }

    @action confirmRemoval = () => {
        const {id, payload, options, narrowsAll, qualityChanged} = this.removal;
        this.removal = null;
        this.saving = true;
        this.error = null;
        this.saveLadder(id, payload, qualityChanged, {options, narrowsAll});
    };

    @action cancelRemoval = () => { this.removal = null; };

    @action askDelete = () => { this.deleteId = this.activeId; this.error = null; };
    @action cancelDelete = () => { this.deleteId = null; };
    @action confirmDelete = () => {
        const id = this.deleteId;
        this.deleting = true;
        deleteLibrary(id)
            .then(action(() => { this.deleting = false; this.deleteId = null; this.reload(null); }))
            .catch(action((e) => { this.deleting = false; this.deleteId = null; this.error = e.message || String(e); }));
    };

    @action askReprocess = () => {
        this.reprocessId = this.activeId;
        this.forceReprocess = this.forceReprocessSuggestedFor === this.activeId;
        this.success = null;
        this.error = null;
    };
    @action setForceReprocess = (checked: boolean) => { this.forceReprocess = !!checked; };
    @action cancelReprocess = () => { this.reprocessId = null; };
    @action confirmReprocess = () => {
        const id = this.reprocessId;
        this.reprocessing = true;
        reprocessLibrary(id, this.forceReprocess)
            .then(action((result) => {
                if (this.forceReprocess) {
                    this.forceReprocessSuggestedFor = null;
                }
                this.reprocessing = false;
                this.reprocessId = null;
                this.success = translate('scale_videooptimizer.reprocess_queued', {count: (result && result.queued) || 0});
            }))
            .catch(action((e) => { this.reprocessing = false; this.reprocessId = null; this.error = e.message || String(e); }));
    };

    @action clearFeedback = () => {
        this.error = null;
        this.success = null;
    };

    renderRail() {
        const folders = this.libraries.map((library) => (
            <FolderList.Folder
                key={library.id}
                id={library.id}
                title={library.name}
                info={translate('scale_videooptimizer.library_videos_count', {count: library.video_count || 0})}
            />
        ));

        return <FolderList onFolderClick={this.selectLibrary}>{folders}</FolderList>;
    }

    renderLadderGroup(group: string, availableKeys: ?Array<string>, selected: Array<string>, onToggle: (key: string) => void) {
        const options = this.encodings[group] || [];
        const known = new Set(options.map((option) => option.key));
        const allowed = (Array.isArray(availableKeys) && availableKeys.length) ? availableKeys : null;
        const readOnly = !this.mediaManaged || !can('libraries', this.activeId === CREATE_ID ? 'add' : 'edit');
        // In edit mode the library's available_* list decides what's selectable; without it (or on
        // create) fall back to the org-wide "available" flag.
        const isSelectable = (option) => (allowed ? allowed.includes(option.key) : !!option.available);

        // Stored options stay selectable: the API accepts them again after they were unticked.
        const stored = this.activeId === CREATE_ID ? [] : this.loadedLadder[group].slice();
        // Keys the encodings endpoint doesn't know are kept, and stay visible when unticked.
        const unknown = [...stored, ...selected.filter((key) => !stored.includes(key))].filter((key) => !known.has(key));

        return (
            <div className="vo-chips" role="group" aria-labelledby={'vo-library-' + group}>
                {options.map((option) => {
                    const active = selected.includes(option.key);
                    const selectable = isSelectable(option) || stored.includes(option.key);
                    const interactive = !readOnly && (selectable || active);
                    const locked = !selectable && !active;
                    const isAddon = option.access === 'addon';
                    const classNames = ['vo-chip'];
                    if (active) {
                        classNames.push('vo-chip--active');
                    }
                    if (locked) {
                        classNames.push('vo-chip--locked');
                    }

                    return (
                        <button
                            key={option.key}
                            type="button"
                            className={classNames.join(' ')}
                            disabled={!interactive}
                            aria-pressed={active}
                            title={isAddon && !option.available ? translate('scale_videooptimizer.addon_hint') : undefined}
                            onClick={interactive ? () => onToggle(option.key) : undefined}
                        >
                            {option.label || option.key}
                            {isAddon && (
                                <span className="vo-chip-badge">{translate('scale_videooptimizer.addon')}</span>
                            )}
                        </button>
                    );
                })}

                {unknown.map((key) => (
                    <button
                        key={key}
                        type="button"
                        className={selected.includes(key) ? 'vo-chip vo-chip--active' : 'vo-chip'}
                        aria-pressed={selected.includes(key)}
                        disabled={readOnly}
                        onClick={readOnly ? undefined : () => onToggle(key)}
                    >
                        {key}
                    </button>
                ))}
            </div>
        );
    }

    renderCockpit() {
        const isNew = this.activeId === CREATE_ID;
        const library = this.activeLibrary;
        const mediaManaged = this.mediaManaged;
        const canSave = can('libraries', isNew ? 'add' : 'edit');

        return (
            <div className="vo-cockpit">
                <div className="vo-list-header">
                    <h1>{isNew ? translate('scale_videooptimizer.new_library') : (library ? library.name : '')}</h1>
                </div>

                {library && (
                    <dl className="vo-meta">
                        <div className="vo-meta__row">
                            <dt>{translate('scale_videooptimizer.videos_label')}</dt>
                            <dd>{library.video_count || 0}</dd>
                        </div>
                        <div className="vo-meta__row">
                            <dt>{translate('scale_videooptimizer.library_storage')}</dt>
                            <dd>{formatBytes(library.storage_usage || 0, userLocale())}</dd>
                        </div>
                        <div className="vo-meta__row">
                            <dt>{translate('scale_videooptimizer.created')}</dt>
                            <dd>{formatDate(library.created_at)}</dd>
                        </div>
                    </dl>
                )}
                {library && !mediaManaged && (
                    <span className="vo-badge vo-badge--muted">
                        {translate('scale_videooptimizer.delivery_only')}
                    </span>
                )}

                <FormField id="vo-library-name" label={translate('scale_videooptimizer.library_name')}>
                    <Input id="vo-library-name" value={this.formName} onChange={this.handleNameChange} disabled={!canSave} />
                </FormField>

                <FormField id="vo-library-description" label={translate('scale_videooptimizer.library_description')}>
                    <Input id="vo-library-description" value={this.formDescription} onChange={this.handleDescriptionChange} disabled={!canSave} />
                </FormField>

                {!mediaManaged ? (
                    <div className="vo-hint" style={{padding: '16px 0 0'}}>
                        {translate('scale_videooptimizer.delivery_only_hint')}
                    </div>
                ) : (
                    <React.Fragment>
                        <span className="vo-label" id="vo-library-codecs">{translate('scale_videooptimizer.codecs')}</span>
                        {this.renderLadderGroup(
                            'codecs',
                            library ? library.available_codecs : null,
                            this.selectedCodecs,
                            this.toggleCodec
                        )}

                        <span className="vo-label" id="vo-library-resolutions">{translate('scale_videooptimizer.resolutions')}</span>
                        {this.renderLadderGroup(
                            'resolutions',
                            library ? library.available_resolutions : null,
                            this.selectedResolutions,
                            this.toggleResolution
                        )}

                        <FormField
                            id="vo-library-quality"
                            label={translate('scale_videooptimizer.encoding_quality')}
                            help={translate('scale_videooptimizer.encoding_quality_help') + (isNew ? '' : ' ' + translate('scale_videooptimizer.encoding_quality_apply_note'))}
                            group
                        >
                            <SingleSelect value={this.formQuality} onChange={this.handleQualityChange} disabled={!canSave}>
                                {['performance', 'quality'].map((value) => (
                                    <SingleSelect.Option key={value} value={value}>
                                        {translate('scale_videooptimizer.encoding_quality_' + value)}
                                    </SingleSelect.Option>
                                ))}
                            </SingleSelect>
                        </FormField>

                        {!isNew && (this.qualityChanged() || this.forceReprocessSuggestedFor === this.activeId) && (
                            <div className="vo-hint" style={{padding: '12px 0 0'}}>
                                {translate('scale_videooptimizer.quality_reprocess_hint')}
                            </div>
                        )}

                        {!isNew && this.ladderChanged() && (
                            <div className="vo-hint" style={{padding: '12px 0 0'}}>
                                {translate(this.ladderEmpty()
                                    ? 'scale_videooptimizer.ladder_empty_hint'
                                    : 'scale_videooptimizer.ladder_reprocess_hint')}
                            </div>
                        )}
                    </React.Fragment>
                )}

            </div>
        );
    }

    render() {
        if (this.loading) {
            return <div className="vo-page vo-page--wide"><Loader /></div>;
        }

        if (this.loadFailed) {
            return (
                <div className="vo-page vo-page--wide">
                    <ApiNotice message={this.error} onRetry={this.load} onOpenSettings={this.openSettings} />
                </div>
            );
        }

        return (
            <div className="vo-page vo-page--wide">
                <Feedback error={this.error} success={this.success} onClose={this.clearFeedback} />

                {this.activeId ? (
                    this.renderCockpit()
                ) : (
                    <React.Fragment>
                        <div className="vo-list-header">
                            <h1>{translate('scale_videooptimizer.libraries_nav')}</h1>
                        </div>

                        <SavingsSummary />

                        {this.libraries.length === 0 ? (
                            <div className="vo-empty">
                                <Hint icon="su-folder" title={translate('scale_videooptimizer.no_libraries')} />
                            </div>
                        ) : (
                            <div className="vo-rail">{this.renderRail()}</div>
                        )}
                    </React.Fragment>
                )}

                <Dialog
                    open={!!this.deleteId}
                    title={translate('scale_videooptimizer.delete')}
                    confirmText={translate('scale_videooptimizer.delete')}
                    cancelText={translate('sulu_admin.cancel')}
                    onConfirm={this.confirmDelete}
                    onCancel={this.cancelDelete}
                    confirmLoading={this.deleting}
                >
                    {translate('scale_videooptimizer.confirm_delete_library')}
                </Dialog>

                <Dialog
                    open={!!this.removal}
                    title={translate('scale_videooptimizer.ladder_removal_title')}
                    confirmText={translate('scale_videooptimizer.ladder_removal_confirm')}
                    cancelText={translate('sulu_admin.cancel')}
                    onConfirm={this.confirmRemoval}
                    onCancel={this.cancelRemoval}
                >
                    {this.removal
                        ? translate('scale_videooptimizer.ladder_removal_text', {options: this.removal.options})
                        : null}
                    {this.removal && this.removal.narrowsAll
                        ? ' ' + translate('scale_videooptimizer.ladder_removal_all_note')
                        : null}
                </Dialog>

                <Dialog
                    open={!!this.reprocessId}
                    title={translate('scale_videooptimizer.reprocess')}
                    confirmText={translate('scale_videooptimizer.reprocess')}
                    cancelText={translate('sulu_admin.cancel')}
                    onConfirm={this.confirmReprocess}
                    onCancel={this.cancelReprocess}
                    confirmLoading={this.reprocessing}
                >
                    {translate('scale_videooptimizer.confirm_reprocess')}
                    <div className="vo-dialog-check">
                        <Checkbox checked={this.forceReprocess} onChange={this.setForceReprocess}>
                            {translate('scale_videooptimizer.reprocess_force')}
                        </Checkbox>
                    </div>
                </Dialog>
            </div>
        );
    }
}

// Sulu toolbar: "Add library" in the list; Back, Save, Delete and Reprocess in a library, like a core form view.
export default withToolbar(Libraries, function() {
    const config = {items: []};
    if (this.loading || this.loadFailed) {
        return config;
    }

    if (!this.activeId) {
        if (can('libraries', 'add')) {
            config.items.push({
                type: 'button',
                label: translate('scale_videooptimizer.new_library'),
                icon: 'su-plus-circle',
                primary: true,
                onClick: this.startCreate,
            });
        }

        return config;
    }

    const isNew = this.activeId === CREATE_ID;
    config.backButton = {onClick: this.closeCockpit};
    if (can('libraries', isNew ? 'add' : 'edit')) {
        config.items.push({
            type: 'button',
            label: isNew ? translate('scale_videooptimizer.create') : translate('scale_videooptimizer.save'),
            icon: 'su-save',
            primary: true,
            loading: this.saving,
            disabled: !this.formName.trim() || (!isNew && this.ladderEmpty()),
            onClick: this.save,
        });
    }
    if (!isNew && this.mediaManaged && can('libraries', 'edit')) {
        config.items.push({
            type: 'button',
            label: translate('scale_videooptimizer.reprocess'),
            icon: 'su-sync',
            onClick: this.askReprocess,
        });
    }
    if (!isNew && can('libraries', 'delete')) {
        config.items.push({
            type: 'button',
            label: translate('scale_videooptimizer.delete'),
            icon: 'su-trash-alt',
            onClick: this.askDelete,
        });
    }

    return config;
});
