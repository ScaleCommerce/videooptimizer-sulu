// @flow
import React from 'react';
import {observer} from 'mobx-react';
import {observable, action, reaction} from 'mobx';
import {Button, Input, Loader} from 'sulu-admin-bundle/components';
import Hint from 'sulu-admin-bundle/components/Hint';
import FolderList from 'sulu-admin-bundle/components/FolderList';
import {withToolbar} from 'sulu-admin-bundle/containers';
import {translate} from 'sulu-admin-bundle/utils';
import {
    getLibraries,
    getTags,
    getVideoPage,
    getVideo,
    initiateUpload,
    uploadParts,
    isAbortError,
    abortError,
    completeUpload,
    ingestVideoUrl,
    failureMessage,
    errorText,
    ingestFeedback,
    isVideoPlatformUrl,
    pollVideo,
    posterFor,
    bustCache,
    PROCESSING_SLOW_MS,
} from '../services/api';
import {can, canChangePoster} from '../services/permissions';
import {replaceRoute} from '../services/routing';
import VideoDetail from '../components/VideoDetail';
import VideoPager from '../services/VideoPager';
import UploadProgress from '../components/UploadProgress';
import TagFilter from '../components/TagFilter';
import Feedback from '../components/Feedback';
import ApiNotice from '../components/ApiNotice';
import FormField from '../components/FormField';
import PlatformLinkHint from '../components/PlatformLinkHint';

@observer
class Videos extends React.Component<*> {
    @observable loading = true;
    @observable loadingVideos = false;
    @observable loadingMore = false;
    @observable hasMore = false;
    @observable tags = [];
    @observable activeTag = '';
    @observable libraries = [];
    // The library and the open video live in the URL (?library=…&video=…, bound to the router) so links and the
    // browser's back button work: null = videos from every library / the list.
    libraryBox = observable.box(undefined);
    videoBox = observable.box(undefined);
    @observable videos = [];
    @observable selected = null;
    // The open detail component (its Save/Delete drive the toolbar).
    @observable.ref detail = null;
    @observable error = null;
    // Neutral explanation instead of an error (e.g. a YouTube link cannot be imported).
    @observable info = null;
    // Tab the open video starts on (1 = poster, from the tile action).
    @observable detailTab = 0;
    // The libraries or the list could not be loaded (e.g. token rejected): no empty states or actions next to the error.
    @observable loadFailed = false;
    @observable uploading = false;
    @observable uploadStatus = null;
    @observable uploadPercent = null;
    @observable uploadCancellable = false;
    @observable uploadSlow = false;
    @observable ingestSlow = false;
    @observable success = null;
    @observable ingestSourceUrl = '';
    @observable ingestTitle = '';
    @observable ingesting = false;
    @observable ingestStatus = null;

    // Hidden file input driven by the toolbar "upload" button (Sulu media pattern).
    fileInputRef = React.createRef();

    // Aborts a running browser upload when the view is left (it must not create a video afterwards).
    uploadController = null;

    disposers = [];

    get activeLibraryId(): ?string {
        return this.libraryBox.get();
    }

    componentWillUnmount() {
        this.disposers.forEach((dispose) => dispose());
        this.disposers = [];
        if (this.uploadController) {
            this.uploadController.abort();
            this.uploadController = null;
        }
    }

    @action setDetail = (detail: any) => {
        this.detail = detail;
    };

    // The URL changed (back button, link): follow it once the first load is done (that one reads the URL itself).
    handleLibraryRoute = () => {
        if (this.loading) {
            return;
        }
        this.resetListState();
        this.pager.load(this.filters());
    };

    @action resetListState() {
        this.error = null;
        this.info = null;
        this.success = null;
        this.loadFailed = false;
    }

    handleVideoRoute = () => {
        if (!this.loading) {
            this.syncSelected();
        }
    };

    // Shows the video named by the URL: the list's copy when it is the open one, otherwise it is fetched (deep link).
    syncSelected() {
        const uuid = this.videoBox.get();
        if (!uuid) {
            this.resetSelected();

            return;
        }
        if (this.selected && this.selected.uuid === uuid) {
            return;
        }
        getVideo(uuid)
            .then(action((video) => {
                if (this.videoBox.get() === uuid) {
                    this.selected = video;
                }
            }))
            .catch(action((e) => {
                if (this.videoBox.get() === uuid) {
                    replaceRoute(this.props.router, () => this.videoBox.set(undefined));
                    this.error = errorText(e);
                }
            }));
    }

    @action resetSelected() {
        this.selected = null;
        this.success = null;
        this.info = null;
        this.detailTab = 0;
    }

    // pollVideo callback that shows the "taking longer than usual" hint once processing exceeds PROCESSING_SLOW_MS.
    slowHintTicker(flag: 'uploadSlow' | 'ingestSlow') {
        const started = Date.now();

        return action(() => {
            if (!this[flag] && Date.now() - started > PROCESSING_SLOW_MS) {
                this[flag] = true;
            }
        });
    }

    // Pages the video list with the API cursor; the loaded pages survive edits, deletions and uploads.
    pager = new VideoPager(getVideoPage, action((state) => {
        this.videos = state.items;
        this.hasMore = state.hasMore;
        this.loadingVideos = state.loading;
        this.loadingMore = state.loadingMore;
        if (state.error) {
            this.loadFailed = 0 === state.items.length;
            this.error = 428 === state.error.status
                ? translate('scale_videooptimizer.not_configured')
                : (state.error.message || String(state.error));
        }
    }));

    componentDidMount() {
        const {router} = this.props;
        if (router) {
            router.bind('library', this.libraryBox, undefined);
            router.bind('video', this.videoBox, undefined);
        }
        this.disposers = [
            reaction(() => this.libraryBox.get(), this.handleLibraryRoute),
            reaction(() => this.videoBox.get(), this.handleVideoRoute),
        ];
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
                // A library of the URL that does not exist (any more) falls back to "all libraries".
                if (this.activeLibraryId && !libraries.some((l) => l.id === this.activeLibraryId)) {
                    replaceRoute(this.props.router, () => this.libraryBox.set(undefined));
                }
                this.pager.load(this.filters());
                this.syncSelected();
                // Tags only feed the filter: without them the list still works.
                getTags().then(action((tags) => { this.tags = tags; })).catch(() => {});
            }))
            .catch(action((e) => {
                this.loading = false;
                this.loadFailed = true;
                this.error = 428 === e.status
                    ? translate('scale_videooptimizer.not_configured')
                    : (e.message || String(e));
            }));
    }

    filters() {
        return {libraryId: this.activeLibraryId, tags: this.activeTag || null};
    }

    // Library folder click / "all videos": only the URL changes, the reaction loads the list.
    @action selectLibrary = (id) => {
        this.videoBox.set(undefined);
        this.libraryBox.set(id);
    };

    @action showAll = () => {
        this.videoBox.set(undefined);
        this.libraryBox.set(undefined);
    };

    @action selectTag = (tag) => {
        this.activeTag = tag;
        this.error = null;
        this.loadFailed = false;
        this.pager.load(this.filters());
    };

    @action loadMore = () => {
        this.pager.loadMore();
    };

    activeLibrary() {
        return this.libraries.find((l) => l.id === this.activeLibraryId) || null;
    }

    @action clearError = () => { this.error = null; this.success = null; this.info = null; };

    // Messages of the video detail (it has no feedback bar of its own inside this view).
    @action handleDetailMessage = (message) => {
        this.info = null;
        this.error = message && 'error' === message.type ? message.text : null;
        this.success = message && 'error' !== message.type ? message.text : null;
    };

    @action open = (video, tab = 0) => { this.info = null; this.detailTab = tab; this.selected = video; this.videoBox.set(video.uuid); };
    @action back = () => { this.error = null; this.success = null; this.info = null; this.detailTab = 0; this.videoBox.set(undefined); };
    @action onChanged = (video) => { this.selected = video; this.pager.replace(video); };
    @action onDeleted = () => { const id = this.selected.uuid; this.pager.remove(id); replaceRoute(this.props.router, () => this.videoBox.set(undefined)); };

    openSettings = () => {
        const {router} = this.props;
        if (router) {
            router.navigate('scale_videooptimizer.settings');
        }
    };

    // Opens the native file dialog from the toolbar button (a real user gesture, so allowed).
    triggerFileDialog = () => {
        if (this.fileInputRef.current) {
            this.fileInputRef.current.click();
        }
    };

    handleFileChange = (event: SyntheticInputEvent<HTMLInputElement>) => {
        const file = event.target.files && event.target.files[0];
        if (!file || !this.activeLibraryId) {
            return;
        }
        // Reset the input so re-picking the same file fires change again after an error/retry.
        event.target.value = '';
        this.startUpload(file);
    };

    // Presigned multipart upload: token stays server-side, parts go straight to storage, then we
    // poll until processing finishes. Mirrors the field-overlay upload flow.
    @action startUpload = (file: File) => {
        const libraryId = this.activeLibraryId;
        const controller = new AbortController();
        this.uploadController = controller;
        this.uploading = true;
        this.uploadSlow = false;
        this.error = null;
        this.uploadStatus = translate('scale_videooptimizer.uploading');
        this.uploadPercent = 0;
        this.uploadCancellable = true;

        initiateUpload({
            libraryId,
            filename: file.name,
            contentType: file.type || 'application/octet-stream',
            fileSize: file.size,
        })
            .then((upload) => uploadParts(file, upload.parts || [], upload.partSize, controller.signal, action((done, total) => {
                if (this.uploadController === controller) {
                    this.uploadPercent = Math.round(done / total * 100);
                }
            }))
                .then((parts) => {
                    if (controller.signal.aborted) {
                        throw abortError();
                    }
                    // Past this point the video is being created: Cancel would only leave a stray upload.
                    action(() => { this.uploadCancellable = false; })();

                    return completeUpload({
                        libraryId,
                        uuid: upload.uuid,
                        key: upload.key,
                        uploadId: upload.uploadId,
                        title: file.name,
                        parts,
                    });
                })
                .then(action(() => {
                    if (this.uploadController !== controller) {
                        throw abortError();
                    }
                    this.uploadStatus = translate('scale_videooptimizer.processing');
                    this.uploadPercent = null;
                    this.uploadCancellable = false;
                }))
                .then(() => pollVideo(upload.uuid, (v) => v.status === 'ready' || v.status === 'failed', {signal: controller.signal, onTick: this.slowHintTicker('uploadSlow')}))
                .then(action((video) => {
                    if (this.uploadController !== controller) {
                        return;
                    }
                    this.uploadController = null;
                    this.uploading = false;
                    this.uploadStatus = null;
                    this.uploadPercent = null;
                    this.uploadCancellable = false;
                    this.uploadSlow = false;
                    if (video.status === 'failed') {
                        this.error = failureMessage(video);
                        return;
                    }
                    this.pager.prepend(video);
                    this.open(video);
                })))
            .catch(action((e) => {
                if (this.uploadController !== controller || isAbortError(e)) {
                    return;
                }
                this.uploadController = null;
                this.uploading = false;
                this.uploadStatus = null;
                this.uploadPercent = null;
                this.uploadCancellable = false;
                this.uploadSlow = false;
                this.error = errorText(e);
            }));
    };

    // Cancel button: stops the running part upload. Nothing is created in VideoOptimizer, and storage
    // discards the incomplete multipart upload on its own (the API has no abort endpoint).
    @action cancelUpload = () => {
        if (!this.uploadController) {
            return;
        }
        this.uploadController.abort();
        this.uploadController = null;
        this.uploading = false;
        this.uploadStatus = null;
        this.uploadPercent = null;
        this.uploadCancellable = false;
        this.uploadSlow = false;
    };

    @action handleIngestUrlChange = (value: ?string) => {
        this.ingestSourceUrl = value || '';
    };

    @action handleIngestTitleChange = (value: ?string) => {
        this.ingestTitle = value || '';
    };

    @action startIngest = () => {
        if (!this.ingestSourceUrl.trim() || !this.activeLibraryId) {
            return;
        }
        if (isVideoPlatformUrl(this.ingestSourceUrl)) {
            // The button stays enabled (a disabled one is skipped by Tab): explain instead, in the status live region.
            this.error = null;
            this.info = translate('scale_videooptimizer.ingest_platform_link');

            return;
        }
        this.ingesting = true;
        this.ingestSlow = false;
        this.error = null;
        this.info = null;
        this.ingestStatus = translate('scale_videooptimizer.processing');

        ingestVideoUrl({
            library_id: this.activeLibraryId,
            source_url: this.ingestSourceUrl.trim(),
            title: this.ingestTitle.trim() || undefined,
        })
            .then((result) => pollVideo(result.uuid, (v) => v.status === 'ready' || v.status === 'failed', {onTick: this.slowHintTicker('ingestSlow')})
                .then(action((video) => {
                    this.ingesting = false;
                    this.ingestStatus = null;
                    this.ingestSlow = false;
                    if (video.status === 'failed') {
                        this.error = failureMessage(video);
                        return;
                    }
                    this.ingestSourceUrl = '';
                    this.ingestTitle = '';
                    this.pager.prepend(video);
                })))
            .catch(action((e) => {
                this.ingesting = false;
                this.ingestStatus = null;
                this.ingestSlow = false;
                const feedback = ingestFeedback(e);
                this.error = feedback.info ? null : feedback.text;
                this.info = feedback.info ? feedback.text : null;
            }));
    };

    renderFolders() {
        if (this.libraries.length === 0) {
            return null;
        }

        return (
            <FolderList onFolderClick={this.selectLibrary}>
                {this.libraries.map((library) => (
                    <FolderList.Folder
                        key={library.id}
                        id={library.id}
                        title={library.name}
                        info={translate('scale_videooptimizer.library_videos_count', {count: library.video_count || 0})}
                    />
                ))}
            </FolderList>
        );
    }

    renderVideoGrid() {
        const videos = this.videos;

        if (videos.length === 0) {
            return (
                <div className="vo-empty">
                    <Hint icon="su-video" title={translate('scale_videooptimizer.no_videos_anywhere')} />
                </div>
            );
        }

        return (
            <React.Fragment>
                <div className="vo-video-grid">
                    {videos.map((video) => (
                        <div key={video.uuid} className="vo-video-item">
                            <button type="button" className="vo-video" onClick={() => this.open(video)}>
                                {posterFor(video) ? <img src={bustCache(posterFor(video))} alt="" /> : <span className="vo-video-ph">▶</span>}
                                <span className="vo-video-title">{video.title || video.uuid}</span>
                            </button>
                            {canChangePoster(video) && (
                                <button
                                    type="button"
                                    className="vo-video-poster"
                                    aria-label={translate('scale_videooptimizer.change_poster') + ': ' + (video.title || video.uuid)}
                                    title={translate('scale_videooptimizer.change_poster')}
                                    onClick={() => this.open(video, 1)}
                                >
                                    {translate('scale_videooptimizer.change_poster')}
                                </button>
                            )}
                        </div>
                    ))}
                </div>
                {this.hasMore && (
                    <div className="vo-load-more">
                        <Button skin="secondary" onClick={this.loadMore} loading={this.loadingMore}>
                            {translate('scale_videooptimizer.load_more')}
                        </Button>
                    </div>
                )}
            </React.Fragment>
        );
    }

    renderIngestForm() {
        return (
            <div className="vo-ingest">
                <FormField id="vo-ingest-url" label={translate('scale_videooptimizer.ingest_from_url')} help={translate('scale_videooptimizer.ingest_url_help')}>
                    <div className="vo-actions vo-actions--row">
                        <Input
                            id="vo-ingest-url"
                            type="url"
                            placeholder={translate('scale_videooptimizer.source_url')}
                            value={this.ingestSourceUrl}
                            disabled={this.ingesting}
                            onChange={this.handleIngestUrlChange}
                        />
                        <Input
                            id="vo-ingest-title"
                            placeholder={translate('sulu_admin.title')}
                            value={this.ingestTitle}
                            disabled={this.ingesting}
                            onChange={this.handleIngestTitleChange}
                        />
                        <Button
                            skin="secondary"
                            onClick={this.startIngest}
                            loading={this.ingesting}
                            disabled={!this.ingestSourceUrl.trim()}
                        >
                            {translate('scale_videooptimizer.ingest')}
                        </Button>
                    </div>
                </FormField>
                <PlatformLinkHint url={this.ingestSourceUrl} />
                {this.ingestStatus && <div className="vo-upload-status" role="status">{this.ingestStatus}</div>}
                {this.ingesting && this.ingestSlow && <div className="vo-hint">{translate('scale_videooptimizer.processing_slow_hint')}</div>}
            </div>
        );
    }

    render() {
        if (this.loading) {
            return <div className="vo-page vo-page--wide"><Loader /></div>;
        }

        const activeLibrary = this.activeLibrary();

        return (
            <div className="vo-page vo-page--wide">
                {/* Hidden input driven by the toolbar upload button. */}
                <input
                    ref={this.fileInputRef}
                    type="file"
                    accept="video/*"
                    tabIndex={-1}
                    aria-hidden="true"
                    data-testid="vo-upload-input"
                    style={{display: 'none'}}
                    onChange={this.handleFileChange}
                />
                {this.loadFailed ? (
                    <ApiNotice message={this.error} onRetry={this.load} onOpenSettings={this.openSettings} />
                ) : (
                    <React.Fragment>
                        <Feedback error={this.error} info={this.info} success={this.success} onClose={this.clearError} />
                        {this.selected ? (
                            <VideoDetail
                                key={this.selected.uuid}
                                ref={this.setDetail}
                                video={this.selected}
                                initialTab={this.detailTab}
                                hideActions
                                onMessage={this.handleDetailMessage}
                                onChanged={this.onChanged}
                                onDeleted={this.onDeleted}
                            />
                        ) : (
                            <React.Fragment>
                                {this.renderFolders()}

                                <div className="vo-list-header">
                                    <h1>{activeLibrary ? activeLibrary.name : translate('scale_videooptimizer.videos_nav')}</h1>
                                </div>

                                <UploadProgress status={this.uploadStatus} percent={this.uploadPercent} onCancel={this.uploadCancellable ? this.cancelUpload : null} />
                                {this.uploading && this.uploadSlow && <div className="vo-hint">{translate('scale_videooptimizer.processing_slow_hint')}</div>}

                                {!activeLibrary && can('videos', 'add') && this.libraries.length > 0 && (
                                    <div className="vo-hint">{translate('scale_videooptimizer.select_library_hint')}</div>
                                )}
                                {activeLibrary && can('videos', 'add') && this.renderIngestForm()}

                                <TagFilter tags={this.tags} value={this.activeTag} onChange={this.selectTag} />

                                {this.loadingVideos ? <Loader /> : this.renderVideoGrid()}
                            </React.Fragment>
                        )}
                    </React.Fragment>
                )}
            </div>
        );
    }
}

// Sulu toolbar: upload (inside a library, as it needs a target) in the list; Back, Save and Delete in the video detail,
// like a core form view. A failed load (e.g. rejected token) leaves the toolbar empty.
export default withToolbar(Videos, function() {
    const config = {items: []};
    if (this.loading || this.loadFailed) {
        return config;
    }

    if (this.selected) {
        config.backButton = {onClick: this.back};
        const detail = this.detail;
        if (detail) {
            if (can('videos', 'edit')) {
                config.items.push({
                    type: 'button',
                    label: translate('sulu_admin.save'),
                    icon: 'su-save',
                    primary: true,
                    loading: detail.busy === 'save',
                    disabled: detail.hasProblems || !!detail.busy,
                    onClick: detail.save,
                });
            }
            if (can('videos', 'delete')) {
                config.items.push({
                    type: 'button',
                    label: translate('scale_videooptimizer.delete'),
                    icon: 'su-trash-alt',
                    disabled: !!detail.busy,
                    onClick: detail.askDelete,
                });
            }
        }

        return config;
    }

    if (this.activeLibraryId) {
        config.backButton = {onClick: this.showAll};
    }
    if (can('videos', 'add')) {
        config.items.push({
            type: 'button',
            label: translate('scale_videooptimizer.upload_file'),
            icon: 'su-upload',
            loading: this.uploading,
            disabled: !this.activeLibraryId,
            onClick: this.triggerFileDialog,
        });
    }

    return config;
});
