// @flow
import React from 'react';
import {observer} from 'mobx-react';
import {observable, action, computed} from 'mobx';
import {Button, Loader, Dialog} from 'sulu-admin-bundle/components';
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
import {formatBytes} from '../services/format';
import {userLocale} from '../services/locale';
import SavingsSummary from '../components/SavingsSummary';
import Feedback from '../components/Feedback';

const CREATE_ID = '__new__';

// Splits a stored comma-separated ladder ("h264,h265") into a trimmed key array.
function splitKeys(value: ?string): Array<string> {
    if (!value) {
        return [];
    }

    return value.split(',').map((key) => key.trim()).filter(Boolean);
}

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

    // null = nothing selected; a library id = its cockpit; CREATE_ID = the "new library" form.
    @observable activeId = null;

    // Shared cockpit form state (create and edit).
    @observable formName = '';
    @observable formDescription = '';
    @observable selectedCodecs = [];
    @observable selectedResolutions = [];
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

    componentDidMount() {
        this.load();
    }

    @action load = () => {
        this.loading = true;
        this.loadFailed = false;
        this.error = null;
        getLibraries()
            .then(action((libraries) => {
                this.libraries = libraries;
                this.loading = false;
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
            .then(action((encodings) => { this.encodings = encodings; }))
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

    @action selectLibrary = (id: string | number) => {
        if (id === CREATE_ID) {
            this.startCreate();

            return;
        }
        const library = this.libraries.find((l) => l.id === id);
        if (!library) {
            return;
        }
        this.activeId = library.id;
        this.formName = library.name || '';
        this.formDescription = library.description || '';
        this.selectedCodecs = splitKeys(library.codec);
        this.selectedResolutions = splitKeys(library.resolutions);
        this.formQuality = library.encoding_quality || 'performance';
        this.success = null;
        this.error = null;
    };

    @action startCreate = () => {
        this.activeId = CREATE_ID;
        this.formName = '';
        this.formDescription = '';
        this.selectedCodecs = [];
        this.selectedResolutions = [];
        this.formQuality = 'performance';
        this.success = null;
        this.error = null;
    };

    @action handleNameChange = (event: SyntheticInputEvent<HTMLInputElement>) => {
        this.formName = event.target.value;
    };

    @action handleDescriptionChange = (event: SyntheticInputEvent<HTMLInputElement>) => {
        this.formDescription = event.target.value;
    };

    @action handleQualityChange = (event: SyntheticInputEvent<HTMLSelectElement>) => {
        this.formQuality = event.target.value;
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

    // Joins the selected keys in the canonical option order (so the ladder stays meaningful
    // regardless of click order); unknown stored keys are appended in their original order.
    ladderValue(group: string, selected: Array<string>): string {
        const order = (this.encodings[group] || []).map((option) => option.key);
        const inOrder = order.filter((key) => selected.includes(key));
        const extras = selected.filter((key) => !order.includes(key));

        return [...inOrder, ...extras].join(',');
    }

    // True when the in-form ladder differs from the saved library — a reprocess is then needed.
    ladderChanged(): boolean {
        const library = this.activeLibrary;
        if (!library) {
            return false;
        }

        return this.ladderValue('codecs', this.selectedCodecs) !== (library.codec || '')
            || this.ladderValue('resolutions', this.selectedResolutions) !== (library.resolutions || '');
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
                if (selectId && libraries.some((l) => l.id === selectId)) {
                    this.selectLibrary(selectId);
                } else {
                    this.activeId = null;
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

        // Edit: always send name/description (empty clears). The ladder is only writable on a
        // media-managed library; on a delivery-only one we leave it untouched.
        const payload = {name, description: this.formDescription.trim()};
        if (this.mediaManaged) {
            payload.codec = this.ladderValue('codecs', this.selectedCodecs);
            payload.resolutions = this.ladderValue('resolutions', this.selectedResolutions);
        }
        const id = this.activeId;
        const qualityChanged = this.mediaManaged && this.qualityChanged();
        // Only send the quality when the user changed it, never the displayed fallback value.
        if (qualityChanged) {
            payload.encoding_quality = this.formQuality;
        }
        updateLibrary(id, payload)
            .then(action(() => {
                this.saving = false;
                if (qualityChanged) {
                    this.forceReprocessSuggestedFor = id;
                }
                this.reload(id, translate('scale_videooptimizer.library_saved'));
            }))
            .catch(action((e) => { this.saving = false; this.error = e.message || String(e); }));
    };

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
    @action toggleForceReprocess = () => { this.forceReprocess = !this.forceReprocess; };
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
                info={
                    (library.id === this.activeId ? '✓ ' : '')
                    + translate('scale_videooptimizer.library_videos_count', {count: library.video_count || 0})
                }
            />
        ));

        if (can('libraries', 'add') && !this.loadFailed) {
            folders.push(
                <FolderList.Folder
                    key={CREATE_ID}
                    id={CREATE_ID}
                    title={'＋ ' + translate('scale_videooptimizer.new_library')}
                    info=""
                />
            );
        }

        return <FolderList onFolderClick={this.selectLibrary}>{folders}</FolderList>;
    }

    renderLadderGroup(group: string, availableKeys: ?Array<string>, selected: Array<string>, onToggle: (key: string) => void) {
        const options = this.encodings[group] || [];
        const known = new Set(options.map((option) => option.key));
        const allowed = (Array.isArray(availableKeys) && availableKeys.length) ? availableKeys : null;
        const readOnly = !this.mediaManaged;
        // In edit mode the library's available_* list decides what's selectable; without it (or on
        // create) fall back to the org-wide "available" flag.
        const isSelectable = (option) => (allowed ? allowed.includes(option.key) : !!option.available);

        // Preserve stored keys the encodings endpoint doesn't know about, so a save never drops them.
        const unknown = selected.filter((key) => !known.has(key));

        return (
            <div className="vo-chips" role="group" aria-labelledby={'vo-library-' + group}>
                {options.map((option) => {
                    const active = selected.includes(option.key);
                    const selectable = isSelectable(option);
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
                        className="vo-chip vo-chip--active"
                        aria-pressed="true"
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
                    {!isNew && can('libraries', 'delete') && (
                        <Button skin="link" onClick={this.askDelete}>
                            {translate('scale_videooptimizer.delete')}
                        </Button>
                    )}
                </div>

                {library && (
                    <div className="vo-meta">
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
                        {!mediaManaged && (
                            <span className="vo-badge vo-badge--muted">
                                {translate('scale_videooptimizer.delivery_only')}
                            </span>
                        )}
                    </div>
                )}

                <fieldset className="vo-fieldset" disabled={!canSave}>
                <label className="vo-label" htmlFor="vo-library-name">{translate('scale_videooptimizer.library_name')}</label>
                <input id="vo-library-name" type="text" className="vo-input" value={this.formName} onChange={this.handleNameChange} />

                <label className="vo-label" htmlFor="vo-library-description">{translate('scale_videooptimizer.library_description')}</label>
                <input id="vo-library-description" type="text" className="vo-input" value={this.formDescription} onChange={this.handleDescriptionChange} />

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

                        <label className="vo-label" htmlFor="vo-library-quality">{translate('scale_videooptimizer.encoding_quality')}</label>
                        <select id="vo-library-quality" className="vo-input" value={this.formQuality} onChange={this.handleQualityChange}>
                            {['performance', 'quality'].map((value) => (
                                <option key={value} value={value}>
                                    {translate('scale_videooptimizer.encoding_quality_' + value)}
                                </option>
                            ))}
                        </select>
                        <div className="vo-hint" style={{padding: '4px 0 0'}}>
                            {translate('scale_videooptimizer.encoding_quality_help')}
                        </div>

                        {!isNew && (
                            <div className="vo-hint" style={{padding: '4px 0 0'}}>
                                {translate('scale_videooptimizer.encoding_quality_apply_note')}
                            </div>
                        )}

                        {!isNew && (this.qualityChanged() || this.forceReprocessSuggestedFor === this.activeId) && (
                            <div className="vo-hint" style={{padding: '12px 0 0'}}>
                                {translate('scale_videooptimizer.quality_reprocess_hint')}
                            </div>
                        )}

                        {!isNew && this.ladderChanged() && (
                            <div className="vo-hint" style={{padding: '12px 0 0'}}>
                                {translate('scale_videooptimizer.ladder_reprocess_hint')}
                            </div>
                        )}
                    </React.Fragment>
                )}

                </fieldset>

                <div className="vo-actions">
                    {canSave && <Button skin="primary" onClick={this.save} loading={this.saving} disabled={!this.formName.trim()}>
                        {isNew ? translate('scale_videooptimizer.create') : translate('scale_videooptimizer.save')}
                    </Button>}
                    {!isNew && mediaManaged && can('libraries', 'edit') && (
                        <Button skin="secondary" onClick={this.askReprocess}>
                            {translate('scale_videooptimizer.reprocess')}
                        </Button>
                    )}
                </div>

            </div>
        );
    }

    render() {
        if (this.loading) {
            return <div className="vo-page vo-page--wide"><Loader /></div>;
        }

        return (
            <div className="vo-page vo-page--wide">
                <Feedback error={this.error} success={this.success} onClose={this.clearFeedback} />
                <div className="vo-list-header">
                    <h1>{translate('scale_videooptimizer.libraries_nav')}</h1>
                </div>

                <SavingsSummary />

                <div className="vo-rail">{this.renderRail()}</div>

                <hr className="vo-divider" />

                {this.activeId ? (
                    this.renderCockpit()
                ) : this.loadFailed ? (
                    <div className="vo-empty">
                        {translate('scale_videooptimizer.load_failed')}
                        <div className="vo-actions"><Button skin="secondary" onClick={this.load}>{translate('scale_videooptimizer.retry')}</Button></div>
                    </div>
                ) : (
                    <div className="vo-empty">{translate('scale_videooptimizer.select_or_create_hint')}</div>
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
                    open={!!this.reprocessId}
                    title={translate('scale_videooptimizer.reprocess')}
                    confirmText={translate('scale_videooptimizer.reprocess')}
                    cancelText={translate('sulu_admin.cancel')}
                    onConfirm={this.confirmReprocess}
                    onCancel={this.cancelReprocess}
                    confirmLoading={this.reprocessing}
                >
                    {translate('scale_videooptimizer.confirm_reprocess')}
                    <label className="vo-check" style={{display: 'block', marginTop: '16px'}}>
                        <input type="checkbox" checked={this.forceReprocess} onChange={this.toggleForceReprocess} />
                        {translate('scale_videooptimizer.reprocess_force')}
                    </label>
                </Dialog>
            </div>
        );
    }
}

export default Libraries;
