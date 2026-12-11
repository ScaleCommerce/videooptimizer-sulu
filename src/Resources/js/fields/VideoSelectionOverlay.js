// @flow
import React from 'react';
import {observer} from 'mobx-react';
import {observable, action} from 'mobx';
import {Button, Checkbox, FileUploadButton, Input, Loader, Overlay, Tabs} from 'sulu-admin-bundle/components';
import FolderList from 'sulu-admin-bundle/components/FolderList';
import {translate} from 'sulu-admin-bundle/utils';
import {getLibraries, getTags, getVideoPage, initiateUpload, uploadParts, completeUpload, isAbortError, abortError, ingestVideoUrl, pollVideo, posterFor, bustCache, failureMessage, errorText, ingestFeedback, isVideoPlatformUrl, PROCESSING_SLOW_MS} from '../services/api';
import {can} from '../services/permissions';
import VideoDetail from '../components/VideoDetail';
import VideoPager from '../services/VideoPager';
import UploadProgress from '../components/UploadProgress';
import TagFilter from '../components/TagFilter';
import FormField from '../components/FormField';
import Feedback from '../components/Feedback';
import PlatformLinkHint from '../components/PlatformLinkHint';

@observer
class VideoSelectionOverlay extends React.Component<*> {
    // 0 = pick a video, 1 = upload / import.
    @observable tab = 0;
    @observable loading = true;
    @observable libraries = [];
    // null = show videos from every library; a library id = filter to that library.
    @observable activeLibraryId = null;
    @observable videos = [];
    @observable hasMore = false;
    @observable tags = [];
    @observable activeTag = '';
    @observable loadingMore = false;
    @observable loadingVideos = false;
    @observable uploading = false;
    @observable uploadStatus = null;
    @observable uploadPercent = null;
    @observable uploadCancellable = false;
    @observable ingestSourceUrl = '';
    @observable ingestTitle = '';
    @observable ingesting = false;
    @observable ingestStatus = null;
    @observable uploadSlow = false;
    @observable ingestSlow = false;
    @observable error = null;
    // Neutral explanation instead of an error (e.g. a YouTube link cannot be imported).
    @observable info = null;
    @observable search = '';
    @observable readyOnly = false;
    @observable managing = null;

    // Pages the video list with the API cursor; loaded pages survive edits, deletions and uploads.
    pager = new VideoPager(getVideoPage, action((state) => {
        this.videos = state.items;
        this.hasMore = state.hasMore;
        this.loadingMore = state.loadingMore;
        this.loadingVideos = state.loading;
        if (state.error) {
            this.error = state.error.message || String(state.error);
        }
    }));

    componentDidMount() {
        this.load();
    }

    // Aborts a running browser upload (closing the overlay or unmounting must not create a video).
    uploadController = null;

    componentWillUnmount() {
        this.abortUpload();
    }

    @action abortUpload() {
        if (this.uploadController) {
            this.uploadController.abort();
            this.uploadController = null;
            this.uploadSlow = false;
            this.uploading = false;
            this.uploadStatus = null;
            this.uploadPercent = null;
            this.uploadCancellable = false;
        }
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

    // Cancel button of the upload tab (same effect as closing the overlay).
    @action cancelUpload = () => {
        this.abortUpload();
    };

    componentDidUpdate(prevProps: *) {
        if (!this.props.open && prevProps.open) {
            this.abortUpload();
        }
        if (this.props.open && !prevProps.open) {
            this.closeManage();
            this.load();
        }
    }

    load() {
        this.setLoading(true);
        getLibraries()
            .then(action((libraries) => {
                this.libraries = libraries;
                this.loading = false;
                const preferred = this.props.defaultLibraryId;
                // Preselect the preferred library folder when it exists; otherwise start on "all".
                this.activeLibraryId = (preferred && libraries.find((l) => l.id === preferred)) ? preferred : null;
                this.pager.load(this.filters());
                // Tags only feed the filter: without them the list still works.
                getTags().then(action((tags) => { this.tags = tags; })).catch(() => {});
            }))
            .catch(action((e) => {
                this.loading = false;
                this.error = e.message || String(e);
            }));
    }

    @action setLoading = (value) => {
        this.loading = value;
        this.error = null;
        this.info = null;
    };

    @action selectLibrary = (id) => {
        this.activeLibraryId = id;
        this.search = '';
        this.readyOnly = false;
        this.managing = null;
        this.error = null;
        this.info = null;
        this.pager.load(this.filters());
    };

    @action showAll = () => {
        this.activeLibraryId = null;
        this.managing = null;
        this.error = null;
        this.info = null;
        this.pager.load(this.filters());
    };

    @action selectTag = (tag) => {
        this.activeTag = tag;
        this.error = null;
        this.pager.load(this.filters());
    };

    filters() {
        return {libraryId: this.activeLibraryId, tags: this.activeTag || null};
    }

    @action loadMore = () => {
        this.pager.loadMore();
    };

    activeLibrary() {
        return this.libraries.find((l) => l.id === this.activeLibraryId) || null;
    }

    @action clearError = () => {
        this.error = null;
        this.info = null;
    };

    @action setTab = (tab) => {
        this.tab = tab;
    };

    @action handleSearch = (value) => {
        this.search = value || '';
    };

    @action setReadyOnly = (checked) => {
        this.readyOnly = !!checked;
    };

    filteredVideos() {
        const term = this.search.trim().toLowerCase();

        // The library is filtered by the API; "ready only" and the title search only see the loaded pages.
        return this.videos
            .filter((video) => !this.readyOnly || video.status === 'ready')
            .filter((video) => term === '' || (video.title || '').toLowerCase().indexOf(term) !== -1)
            // Show pickable (ready) videos first; the preceding filters already return a fresh array
            // and Array.sort is stable, so API order is preserved within each group.
            .sort((a, b) => (a.status === 'ready' ? 0 : 1) - (b.status === 'ready' ? 0 : 1));
    }

    chooseVideo = (video: Object) => {
        this.props.onSelect({
            uuid: video.uuid,
            libraryId: video.library_id || this.activeLibraryId,
            title: video.title || '',
            posterUrl: posterFor(video) || null,
        });
        this.props.onClose();
    };

    @action manage = (video) => {
        this.managing = video;
    };

    @action closeManage = () => {
        this.managing = null;
    };

    @action updateManaged = (video) => {
        this.managing = video;
        this.pager.replace(video);
    };

    @action afterDelete = () => {
        const id = this.managing.uuid;
        this.managing = null;
        this.pager.remove(id);
    };

    handleFileChange = (file: File) => {
        if (!file || !this.activeLibraryId) {
            return;
        }

        this.startUpload(file);
    };

    @action startUpload = (file) => {
        this.abortUpload();
        const controller = new AbortController();
        this.uploadController = controller;
        this.uploading = true;
        this.uploadSlow = false;
        this.error = null;
        this.uploadStatus = translate('scale_videooptimizer.uploading');
        this.uploadPercent = 0;
        this.uploadCancellable = true;

        initiateUpload({
            libraryId: this.activeLibraryId,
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
                        libraryId: this.activeLibraryId,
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
                    this.uploadSlow = false;
                    this.uploading = false;
                    this.uploadStatus = null;
                    this.uploadPercent = null;
                    this.uploadCancellable = false;
                    if (video.status === 'failed') {
                        this.error = failureMessage(video);
                        return;
                    }
                    this.chooseVideo(video);
                })))
            .catch(action((e) => {
                // Superseded, aborted or unmounted: a newer upload or the closed view owns the state.
                if (this.uploadController !== controller || isAbortError(e)) {
                    return;
                }
                this.uploadController = null;
                this.uploadSlow = false;
                this.uploading = false;
                this.uploadStatus = null;
                this.uploadPercent = null;
                this.uploadCancellable = false;
                this.error = errorText(e);
            }));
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
                    this.chooseVideo(video);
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
        const activeLibrary = this.activeLibrary();

        return (
            <React.Fragment>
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
                <div className="vo-list-header">
                    <h5>{activeLibrary ? activeLibrary.name : translate('scale_videooptimizer.all_videos')}</h5>
                    {activeLibrary && (
                        <Button skin="link" icon="su-angle-left" onClick={this.showAll}>
                            {translate('scale_videooptimizer.show_all')}
                        </Button>
                    )}
                </div>
            </React.Fragment>
        );
    }

    renderSelectTab() {
        if (this.managing) {
            return (
                <div className="vo-manage">
                    <Button skin="link" icon="su-angle-left" onClick={this.closeManage}>
                        {translate('scale_videooptimizer.back')}
                    </Button>
                    <VideoDetail
                        video={this.managing}
                        onChanged={this.updateManaged}
                        onDeleted={this.afterDelete}
                        onUse={this.chooseVideo}
                        locale={this.props.locale}
                    />
                </div>
            );
        }

        const videos = this.filteredVideos();

        return (
            <React.Fragment>
                <div className="vo-video-filter">
                    <Input
                        id="vo-overlay-search"
                        type="search"
                        icon="su-search"
                        placeholder={translate('scale_videooptimizer.search_videos')}
                        value={this.search}
                        onChange={this.handleSearch}
                    />
                    <TagFilter tags={this.tags} value={this.activeTag} onChange={this.selectTag} />
                    <Checkbox checked={this.readyOnly} onChange={this.setReadyOnly}>
                        {translate('scale_videooptimizer.ready_only')}
                    </Checkbox>
                </div>
                {(this.search.trim() !== '' || this.readyOnly) && this.hasMore && (
                    <div className="vo-hint vo-hint--field" role="status">{translate('scale_videooptimizer.search_loaded_only')}</div>
                )}
                {this.loadingVideos ? <Loader /> : videos.length === 0
                    ? <div className="vo-empty">{translate('scale_videooptimizer.no_matches')}</div>
                    : <div className="vo-video-grid">
                        {videos.map((video) => {
                            const poster = posterFor(video);
                            const ready = video.status === 'ready';
                            const failed = video.status === 'failed';

                            return (
                                <div key={video.uuid} className="vo-video-item">
                                    <button
                                        type="button"
                                        className="vo-video"
                                        disabled={!ready}
                                        onClick={ready ? () => this.chooseVideo(video) : undefined}
                                    >
                                        {poster
                                            ? <img src={bustCache(poster)} alt={video.title || ''} />
                                            : <span className="vo-video-ph">▶</span>}
                                        <span className="vo-video-title">{video.title || video.uuid}</span>
                                        <span
                                            className={'vo-video-status vo-video-status--' + (ready ? 'ready' : (failed ? 'failed' : 'processing'))}
                                            title={failed && video.error ? String(video.error) : undefined}
                                        >
                                            {ready ? '' : translate(failed ? 'scale_videooptimizer.status_failed' : 'scale_videooptimizer.processing')}
                                        </span>
                                    </button>
                                    <button
                                        type="button"
                                        className="vo-video-manage"
                                        title={translate('scale_videooptimizer.manage')}
                                        onClick={(event) => {
                                            event.stopPropagation();
                                            this.manage(video);
                                        }}
                                    >
                                        ⚙
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                }
                {this.hasMore && !this.loadingVideos && (
                    <div className="vo-load-more">
                        <Button skin="secondary" onClick={this.loadMore} loading={this.loadingMore}>
                            {translate('scale_videooptimizer.load_more')}
                        </Button>
                    </div>
                )}
            </React.Fragment>
        );
    }

    renderUploadTab() {
        // Upload and URL ingest need a target library — only available once a folder is selected.
        if (!this.activeLibraryId) {
            return <div className="vo-hint">{translate('scale_videooptimizer.select_library_hint')}</div>;
        }

        return (
            <div className="vo-uploader">
                <p className="vo-hint">{translate('scale_videooptimizer.upload_hint')}</p>
                <FileUploadButton accept="video/*" disabled={this.uploading} onUpload={this.handleFileChange} icon="su-upload">
                    {translate('scale_videooptimizer.upload_file')}
                </FileUploadButton>
                <UploadProgress status={this.uploadStatus} percent={this.uploadPercent} onCancel={this.uploadCancellable ? this.cancelUpload : null} />
                {this.uploading && this.uploadSlow && <div className="vo-hint">{translate('scale_videooptimizer.processing_slow_hint')}</div>}

                <FormField id="vo-overlay-ingest-url" label={translate('scale_videooptimizer.ingest_from_url')} help={translate('scale_videooptimizer.ingest_url_help')}>
                    <Input
                        id="vo-overlay-ingest-url"
                        type="url"
                        placeholder={translate('scale_videooptimizer.source_url')}
                        value={this.ingestSourceUrl}
                        disabled={this.ingesting}
                        onChange={this.handleIngestUrlChange}
                    />
                    <Input
                        id="vo-overlay-ingest-title"
                        placeholder={translate('sulu_admin.title')}
                        value={this.ingestTitle}
                        disabled={this.ingesting}
                        onChange={this.handleIngestTitleChange}
                    />
                </FormField>
                <PlatformLinkHint url={this.ingestSourceUrl} />
                <div className="vo-actions">
                    <Button
                        skin="secondary"
                        onClick={this.startIngest}
                        loading={this.ingesting}
                        disabled={!this.ingestSourceUrl.trim()}
                    >
                        {translate('scale_videooptimizer.ingest')}
                    </Button>
                </div>
                {this.ingestStatus && <div className="vo-upload-status" role="status">{this.ingestStatus}</div>}
                {this.ingesting && this.ingestSlow && <div className="vo-hint">{translate('scale_videooptimizer.processing_slow_hint')}</div>}
            </div>
        );
    }

    render() {
        const {open, onClose} = this.props;

        return (
            <Overlay
                open={open}
                onClose={onClose}
                title={translate('scale_videooptimizer.select_video')}
                actions={[{title: translate('sulu_admin.cancel'), onClick: onClose}]}
                size="large"
            >
                <div className="vo-overlay">
                    <Feedback error={this.error} info={this.info} success={null} onClose={this.clearError} />
                    {this.loading ? <Loader /> : (
                        <React.Fragment>
                            {can('videos', 'add') && (
                                <Tabs selectedIndex={this.tab} onSelect={this.setTab} type="inline">
                                    <Tabs.Tab>{translate('scale_videooptimizer.tab_select')}</Tabs.Tab>
                                    <Tabs.Tab>{translate('scale_videooptimizer.tab_upload')}</Tabs.Tab>
                                </Tabs>
                            )}

                            {this.libraries.length === 0
                                ? <div className="vo-empty">{translate('scale_videooptimizer.not_configured')}</div>
                                : (
                                    <React.Fragment>
                                        {this.renderFolders()}
                                        {this.tab === 0 || !can('videos', 'add') ? this.renderSelectTab() : this.renderUploadTab()}
                                    </React.Fragment>
                                )}

                        </React.Fragment>
                    )}
                </div>
            </Overlay>
        );
    }
}

export default VideoSelectionOverlay;
