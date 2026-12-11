// @flow
import React from 'react';
import {observer} from 'mobx-react';
import {observable, action, reaction} from 'mobx';
import {Button, Checkbox, Dialog, FileUploadButton, Input, Tabs} from 'sulu-admin-bundle/components';
import {translate} from 'sulu-admin-bundle/utils';
import {userStore} from 'sulu-admin-bundle/stores';
import VideoSubtitles from './VideoSubtitles';
import Feedback from './Feedback';
import FormField from './FormField';
import FrameThumb from './FrameThumb';
import SingleMediaSelectionOverlay from 'sulu-media-bundle/containers/SingleMediaSelectionOverlay';
import {
    updateVideo, deleteVideo, getThumbnails, selectThumbnail,
    initiatePosterUpload, uploadPoster, completePosterUpload, selectPoster, deletePoster,
    pollVideo, posterContentType, posterFor, bustCache, bumpCacheBust, getTags,
} from '../services/api';
import {can} from '../services/permissions';
import {userLocale} from '../services/locale';
import {parseTags, validateTags, metadataRows, validateMetadata, metadataRowProblems, metadataPatch, sameTags, MAX_METADATA} from '../services/videoMeta';

// Poster processing takes seconds; stop polling after ~3 minutes.
const POSTER_POLL_ATTEMPTS = 60;

// Formats a duration in seconds as m:ss (e.g. 83 -> "1:23").
function formatDuration(seconds) {
    const total = Math.max(0, Math.round(seconds));

    return Math.floor(total / 60) + ':' + String(total % 60).padStart(2, '0');
}

// Formats an ISO timestamp as a localized date, or '' when unparseable.
function formatDate(iso) {
    const date = new Date(iso);

    return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString(userLocale());
}

@observer
class VideoDetail extends React.Component<*> {
    @observable video = this.props.video;
    @observable thumbnails = [];
    @observable title = this.props.video.title || '';
    @observable options = {...(this.props.video.options || {})};
    @observable tagsText = (this.props.video.tags || []).join(', ');
    @observable knownTags = [];
    @observable metadata = metadataRows(this.props.video.metadata);
    @observable busy = null; // null | 'save' | 'thumb' | 'poster' | 'delete'
    @observable status = null;
    @observable error = null;
    @observable success = null;
    @observable confirmDelete = false;
    @observable mediaOverlayOpen = false;
    @observable playing = false;
    // 0 = details, 1 = poster, 2 = subtitles; `initialTab` opens a tab directly (e.g. from a video tile).
    @observable tab = this.props.initialTab || 0;

    // Locale for Sulu's media selection overlay: use the form's locale when embedded in a field,
    // otherwise fall back to the user's current content locale (standalone videos view).
    mediaLocale = this.props.locale || observable.box(userStore.contentLocale);

    // Plain (non-observable) flag — guards async continuations after unmount, no @action needed.
    _unmounted = false;

    componentDidMount() {
        // Inside a view with its own feedback bar (Videos) the messages go there: one bar per view.
        if (this.props.onMessage) {
            this.disposeMessages = reaction(
                () => [this.error, this.success],
                ([error, success]) => {
                    const message = error ? {type: 'error', text: error} : (success ? {type: 'success', text: success} : null);
                    if (this.props.onMessage) {
                        this.props.onMessage(message);
                    }
                }
            );
        }
        this.loadThumbnails();
        // Existing tags are only suggestions: a failed lookup must not get in the editor's way.
        getTags()
            .then(action((tags) => { if (!this._unmounted) { this.knownTags = tags; } }))
            .catch(() => {});
    }

    disposeMessages = null;

    componentWillUnmount() {
        this._unmounted = true;
        if (this.disposeMessages) {
            this.disposeMessages();
        }
    }

    loadThumbnails() {
        getThumbnails(this.video.uuid)
            .then(action((thumbnails) => {
                if (this._unmounted) { return; }
                this.thumbnails = thumbnails;
            }))
            .catch(action((e) => {
                if (this._unmounted) { return; }
                this.error = e.message || String(e);
            }));
    }

    @action play = () => { this.playing = true; };

    // Messages of the subtitle section: shown in the same top feedback region as everything else.
    @action handleSubtitleMessage = (message) => {
        this.error = message && 'error' === message.type ? message.text : null;
        this.success = message && 'error' !== message.type ? message.text : null;
    };

    @action clearFeedback = () => {
        this.error = null;
        this.success = null;
    };

    @action refresh = (video) => {
        // The stable poster/thumbnail CDN URLs are cached; bump the cache-buster so the preview
        // reflects the just-changed image instead of the browser's stale copy.
        bumpCacheBust();
        // Drop back to the (updated) poster so a just-changed thumbnail is visible immediately.
        this.playing = false;
        this.video = video;
        if (this.props.onChanged) {
            this.props.onChanged(video);
        }
    };

    @action handleTitleChange = (value) => { this.title = value || ''; };

    @action setTab = (index) => { this.tab = index; };

    // The tags or metadata are not valid (the toolbar's Save waits until they are).
    get hasProblems() {
        return !!(validateTags(parseTags(this.tagsText)) || validateMetadata(this.metadata));
    }

    // Adds a known tag to the tag field (a suggestion button).
    @action addTag = (name) => {
        const tags = parseTags(this.tagsText);
        if (!tags.some((tag) => tag.toLowerCase() === name.toLowerCase())) {
            this.tagsText = tags.concat([name]).join(', ');
        }
    };

    @action setOption = (key, checked) => { this.options = {...this.options, [key]: !!checked}; };

    @action handleTagsChange = (value) => { this.tagsText = value || ''; };

    @action handleMetadataChange = (index, field, value) => {
        this.metadata = this.metadata.map((row, i) => (i === index ? {...row, [field]: value} : row));
    };

    @action addMetadataRow = () => { this.metadata = this.metadata.concat([{key: '', value: ''}]); };

    @action removeMetadataRow = (index) => { this.metadata = this.metadata.filter((row, i) => i !== index); };

    @action save = () => {
        const tags = parseTags(this.tagsText);
        const problem = validateTags(tags) || validateMetadata(this.metadata);
        if (problem) {
            this.error = translate(problem);

            return;
        }
        // Tags replace the whole set and metadata is merged by the API: send only what changed.
        const payload = {title: this.title, option: this.options};
        if (!sameTags(tags, this.video.tags || [])) {
            payload.tags = tags;
        }
        const patch = metadataPatch(this.video.metadata, this.metadata);
        if (patch) {
            payload.metadata = patch;
        }

        this.busy = 'save';
        this.error = null;
        this.success = null;
        updateVideo(this.video.uuid, payload)
            .then(action((video) => {
                if (this._unmounted) { return; }
                this.busy = null;
                this.tagsText = (video.tags || []).join(', ');
                this.metadata = metadataRows(video.metadata);
                this.refresh(video);
                this.success = translate('scale_videooptimizer.video_saved');
            }))
            .catch(action((e) => {
                if (this._unmounted) { return; }
                this.busy = null;
                this.error = e.message || String(e);
            }));
    };

    @action pickThumbnail = (index) => {
        this.busy = 'thumb';
        this.error = null;
        selectThumbnail(this.video.uuid, index)
            .then(() => pollVideo(this.video.uuid, (v) => (v.poster && v.poster.source) === 'thumbnail', {maxAttempts: POSTER_POLL_ATTEMPTS}))
            .then(action((video) => {
                if (this._unmounted) { return; }
                this.busy = null;
                this.refresh(video);
            }))
            .catch(action((e) => {
                if (this._unmounted) { return; }
                this.busy = null;
                this.error = e.message || String(e);
            }));
    };

    // Re-activates the already-uploaded custom poster (source='custom') so the editor can switch
    // back to it after picking a generated thumbnail — without re-uploading.
    @action pickCustomPoster = () => {
        this.busy = 'thumb';
        this.error = null;
        selectPoster(this.video.uuid, {source: 'custom'})
            .then(() => pollVideo(this.video.uuid, (v) => (v.poster && v.poster.source) === 'custom', {maxAttempts: POSTER_POLL_ATTEMPTS}))
            .then(action((video) => {
                if (this._unmounted) { return; }
                this.busy = null;
                this.refresh(video);
            }))
            .catch(action((e) => {
                if (this._unmounted) { return; }
                this.busy = null;
                this.error = e.message || String(e);
            }));
    };

    handlePosterFile = (file) => {
        if (!file) {
            return;
        }
        const type = posterContentType(file.type, {name: file.name});
        if (!type) {
            action(() => { this.error = translate('scale_videooptimizer.poster_unsupported_type'); })();

            return;
        }
        this.uploadPosterBlob(type === file.type ? file : new Blob([file], {type}));
    };

    @action openMediaOverlay = () => { this.mediaOverlayOpen = true; };
    @action closeMediaOverlay = () => { this.mediaOverlayOpen = false; };

    // Picks an image from the Sulu media library and uploads it as the custom poster: the browser
    // fetches the (same-origin) media file and feeds it through the presigned poster pipeline.
    @action handleMediaSelect = (media) => {
        this.mediaOverlayOpen = false;
        if (!media || !media.url) {
            return;
        }
        this.busy = 'poster';
        this.error = null;
        this.status = translate('scale_videooptimizer.uploading');
        fetch(media.url, {credentials: 'same-origin'})
            .then((response) => {
                if (!response.ok) {
                    throw new Error('Could not load media (' + response.status + ')');
                }
                return response.blob();
            })
            .then((blob) => {
                const type = posterContentType(blob.type, media);
                if (!type) {
                    throw new Error(translate('scale_videooptimizer.poster_unsupported_type'));
                }

                return this.uploadPosterBlob(type === blob.type ? blob : new Blob([blob], {type}));
            })
            .catch(action((e) => {
                if (this._unmounted) { return; }
                this.busy = null;
                this.status = null;
                this.error = e.message || String(e);
            }));
    };

    // Runs the presigned custom-poster pipeline for any File/Blob; the API activates it once processed.
    @action uploadPosterBlob = (blob) => {
        this.busy = 'poster';
        this.error = null;
        this.status = translate('scale_videooptimizer.uploading');
        initiatePosterUpload(this.video.uuid, {contentType: blob.type, fileSize: blob.size})
            .then((data) => uploadPoster(data.uploadUrl, blob).then(() => completePosterUpload(this.video.uuid, data.key)))
            .then(action(() => {
                if (this._unmounted) { return; }
                this.status = translate('scale_videooptimizer.processing');
            }))
            .then(() => pollVideo(this.video.uuid, (v) => {
                const status = v.poster && v.poster.custom_status;

                return status === 'ready' || status === 'failed';
            }, {maxAttempts: POSTER_POLL_ATTEMPTS}))
            .then((video) => {
                if (video.poster && video.poster.custom_status === 'failed') {
                    throw new Error(translate('scale_videooptimizer.poster_failed'));
                }
                // A processed custom poster normally becomes the active one on its own. Only if it did
                // not, activate it once explicitly.
                if ((video.poster && video.poster.source) === 'custom') {
                    return video;
                }

                return selectPoster(this.video.uuid, {source: 'custom'})
                    .then(() => pollVideo(this.video.uuid, (v) => (v.poster && v.poster.source) === 'custom', {maxAttempts: POSTER_POLL_ATTEMPTS}));
            })
            .then(action((video) => {
                if (this._unmounted) { return; }
                this.busy = null;
                this.status = null;
                this.refresh(video);
            }))
            .catch(action((e) => {
                if (this._unmounted) { return; }
                this.busy = null;
                this.status = null;
                this.error = e.message || String(e);
            }));
    };

    @action removeCustomPoster = () => {
        this.busy = 'poster';
        this.error = null;
        deletePoster(this.video.uuid)
            .then(() => pollVideo(this.video.uuid, (v) => (v.poster && v.poster.source) !== 'custom', {maxAttempts: POSTER_POLL_ATTEMPTS}))
            .then(action((video) => {
                if (this._unmounted) { return; }
                this.busy = null;
                this.refresh(video);
            }))
            .catch(action((e) => {
                if (this._unmounted) { return; }
                this.busy = null;
                this.error = e.message || String(e);
            }));
    };

    @action askDelete = () => { this.confirmDelete = true; };
    @action cancelDelete = () => { this.confirmDelete = false; };

    @action doDelete = () => {
        this.busy = 'delete';
        deleteVideo(this.video.uuid)
            .then(action(() => {
                if (this._unmounted) { return; }
                this.busy = null;
                this.confirmDelete = false;
                if (this.props.onDeleted) { this.props.onDeleted(); }
            }))
            .catch(action((e) => {
                if (this._unmounted) { return; }
                this.busy = null;
                this.confirmDelete = false;
                this.error = e.message || String(e);
            }));
    };

    // Shows the video's current poster with a play button; clicking embeds the actual VideoOptimizer
    // player. The poster is our own cache-busted <img>, so switching a thumbnail/poster is reflected
    // here immediately — unlike the embed iframe, which keeps the CDN-cached poster until played.
    // Sized to the video's own aspect ratio (so portrait reels are not letterboxed).
    renderPlayer() {
        const parts = (typeof this.video.resolution === 'string' ? this.video.resolution : '').split('x');
        const width = parseInt(parts[0], 10);
        const height = parseInt(parts[1], 10);
        const ratio = (width > 0 && height > 0) ? [width, height] : [16, 9];
        const maxWidth = Math.min(640, Math.round(400 * ratio[0] / ratio[1]));
        const poster = posterFor(this.video);

        return (
            <div className="vo-detail__player" style={{aspectRatio: ratio[0] + ' / ' + ratio[1], maxWidth: maxWidth + 'px'}}>
                {this.playing ? (
                    <iframe
                        src={(this.video.embed_url || ('https://player.videooptimizer.eu/embed/' + this.video.uuid)) + '?autoplay=1'}
                        title={this.video.title || 'Video'}
                        allow="autoplay; fullscreen; picture-in-picture"
                        allowFullScreen
                    />
                ) : (
                    <button type="button" className="vo-detail__play" onClick={this.play} aria-label={translate('scale_videooptimizer.play_video')}>
                        {poster ? <img src={bustCache(poster)} alt="" /> : <span className="vo-video-ph">▶</span>}
                        <span className="vo-detail__play-icon" aria-hidden="true">▶</span>
                    </button>
                )}
            </div>
        );
    }

    // Read-only facts about the video (dimensions, duration, status, views, created date).
    renderMeta() {
        const v = this.video;
        const rows = [];
        if (v.resolution) { rows.push([translate('scale_videooptimizer.dimensions'), v.resolution]); }
        if (typeof v.duration === 'number') { rows.push([translate('scale_videooptimizer.duration'), formatDuration(v.duration)]); }
        if (v.status) { rows.push([translate('scale_videooptimizer.status'), translate('scale_videooptimizer.status_' + v.status)]); }
        if (v.status === 'failed' && typeof v.error === 'string' && v.error.trim()) { rows.push([translate('scale_videooptimizer.failure_reason'), v.error.trim()]); }
        if (typeof v.views === 'number') { rows.push([translate('scale_videooptimizer.views'), new Intl.NumberFormat(userLocale()).format(v.views)]); }
        if (v.created_at) { rows.push([translate('scale_videooptimizer.created'), formatDate(v.created_at)]); }

        if (rows.length === 0) {
            return null;
        }

        return (
            <dl className="vo-meta">
                {rows.map(([label, value]) => (
                    <div key={label} className="vo-meta__row">
                        <dt>{label}</dt>
                        <dd>{value}</dd>
                    </div>
                ))}
            </dl>
        );
    }

    renderPosterTab(canEdit) {
        const source = this.video.poster && this.video.poster.source;
        const customStatus = this.video.poster && this.video.poster.custom_status;
        const customUrl = this.video.poster && this.video.poster.custom_url;
        const hasCustomPoster = customStatus === 'ready' && !!customUrl;

        return (
            <div className="vo-tabpanel">
                <span className="vo-label" id="vo-thumbnails-label">{translate('scale_videooptimizer.thumbnails')}</span>
                <div className="vo-thumbs" role="group" aria-labelledby="vo-thumbnails-label">
                    {hasCustomPoster && (
                        <button
                            type="button"
                            className={'vo-thumb vo-thumb--custom' + (source === 'custom' ? ' vo-thumb--active' : '')}
                            disabled={this.busy === 'thumb' || !canEdit}
                            aria-pressed={source === 'custom'}
                            title={translate('scale_videooptimizer.poster_source_custom')}
                            onClick={this.pickCustomPoster}
                        >
                            <img src={bustCache(customUrl)} alt={translate('scale_videooptimizer.poster_source_custom')} />
                            <span className="vo-thumb-badge">{translate('scale_videooptimizer.poster_source_custom')}</span>
                        </button>
                    )}
                    {this.thumbnails.map((t) => (
                        <FrameThumb
                            key={t.index}
                            url={bustCache(t.url)}
                            number={t.index + 1}
                            disabled={this.busy === 'thumb' || !canEdit}
                            onPick={() => this.pickThumbnail(t.index)}
                        />
                    ))}
                </div>

                {canEdit && (
                    <React.Fragment>
                        <span className="vo-label" id="vo-poster-label">{translate('scale_videooptimizer.custom_poster')}</span>
                        <div className="vo-actions vo-actions--row" role="group" aria-labelledby="vo-poster-label">
                            <FileUploadButton accept="image/*" disabled={this.busy === 'poster'} onUpload={this.handlePosterFile} icon="su-upload">
                                {translate('scale_videooptimizer.upload_poster')}
                            </FileUploadButton>
                            <Button skin="secondary" onClick={this.openMediaOverlay} disabled={this.busy === 'poster'}>
                                {translate('scale_videooptimizer.choose_from_media')}
                            </Button>
                            {hasCustomPoster && (
                                <Button skin="link" onClick={this.removeCustomPoster}>{translate('scale_videooptimizer.remove_custom_poster')}</Button>
                            )}
                        </div>
                    </React.Fragment>
                )}
                {this.status && <div className="vo-upload-status" role="status">{this.status}</div>}
            </div>
        );
    }

    renderDetailsTab(canEdit) {
        const OPTION_KEYS = ['responsive', 'autoplay', 'preload', 'loop', 'muted'];
        const problems = metadataRowProblems(this.metadata);
        const tags = parseTags(this.tagsText);
        const tagProblem = validateTags(tags);
        const suggestions = this.knownTags.filter((tag) => !tags.some((t) => t.toLowerCase() === tag.name.toLowerCase()));

        return (
            <div className="vo-tabpanel">
                {this.renderPlayer()}
                {this.renderMeta()}

                <FormField id="vo-video-title" label={translate('sulu_admin.title')}>
                    <Input id="vo-video-title" value={this.title} onChange={this.handleTitleChange} disabled={!canEdit} />
                </FormField>

                <FormField id="vo-video-tags" label={translate('scale_videooptimizer.tags')} help={translate('scale_videooptimizer.tags_help')} error={tagProblem ? translate(tagProblem) : null}>
                    <Input
                        id="vo-video-tags"
                        value={this.tagsText}
                        placeholder={translate('scale_videooptimizer.tags_placeholder')}
                        onChange={this.handleTagsChange}
                        valid={!tagProblem}
                        disabled={!canEdit}
                    />
                    {canEdit && suggestions.length > 0 && (
                        <div className="vo-tag-suggestions" role="group" aria-label={translate('scale_videooptimizer.tags_known')}>
                            {suggestions.slice(0, 12).map((tag) => (
                                <button key={tag.name} type="button" className="vo-chip" onClick={() => this.addTag(tag.name)}>{tag.name}</button>
                            ))}
                        </div>
                    )}
                </FormField>

                <span className="vo-label" id="vo-options-label">{translate('scale_videooptimizer.player_options')}</span>
                <div className="vo-option-checks" role="group" aria-labelledby="vo-options-label">
                    {OPTION_KEYS.map((key) => (
                        <Checkbox key={key} checked={!!this.options[key]} disabled={!canEdit} onChange={(checked) => this.setOption(key, checked)}>
                            {translate('scale_videooptimizer.option_' + key)}
                        </Checkbox>
                    ))}
                </div>

                <span className="vo-label" id="vo-metadata-label">{translate('scale_videooptimizer.metadata')}</span>
                <div className="vo-metadata" role="group" aria-labelledby="vo-metadata-label">
                    {this.metadata.map((row, index) => (
                        <div key={index} className="vo-metadata__row">
                            <Input
                                id={'vo-metadata-key-' + index}
                                value={row.key}
                                placeholder={translate('scale_videooptimizer.metadata_key')}
                                valid={!problems[index]}
                                disabled={!canEdit}
                                onChange={(value) => this.handleMetadataChange(index, 'key', value || '')}
                            />
                            <Input
                                id={'vo-metadata-value-' + index}
                                value={row.value}
                                placeholder={translate('scale_videooptimizer.metadata_value')}
                                valid={!problems[index]}
                                disabled={!canEdit}
                                onChange={(value) => this.handleMetadataChange(index, 'value', value || '')}
                            />
                            {canEdit && <Button skin="link" onClick={() => this.removeMetadataRow(index)}>{translate('scale_videooptimizer.remove_video')}</Button>}
                            {problems[index] && <div id={'vo-metadata-problem-' + index} className="vo-field-error">{translate(problems[index])}</div>}
                        </div>
                    ))}
                    {canEdit && (
                        <Button skin="secondary" onClick={this.addMetadataRow} disabled={this.metadata.length >= MAX_METADATA}>
                            {translate('scale_videooptimizer.metadata_add')}
                        </Button>
                    )}
                </div>
                <div className="vo-hint vo-hint--field">{translate('scale_videooptimizer.metadata_help')}</div>
            </div>
        );
    }

    render() {
        const canEdit = can('videos', 'edit');
        const canDelete = can('videos', 'delete');
        const showActions = !this.props.hideActions;

        return (
            <div className="vo-detail">
                {!this.props.onMessage && <Feedback error={this.error} success={this.success} onClose={this.clearFeedback} />}

                <Tabs selectedIndex={this.tab} onSelect={this.setTab} type="inline">
                    <Tabs.Tab>{translate('scale_videooptimizer.tab_details')}</Tabs.Tab>
                    <Tabs.Tab>{translate('scale_videooptimizer.tab_poster')}</Tabs.Tab>
                    <Tabs.Tab>{translate('scale_videooptimizer.subtitles')}</Tabs.Tab>
                </Tabs>

                {this.tab === 0 && this.renderDetailsTab(canEdit)}
                {this.tab === 1 && this.renderPosterTab(canEdit)}
                {this.tab === 2 && (
                    <div className="vo-tabpanel">
                        <VideoSubtitles uuid={this.video.uuid} readOnly={!canEdit} onMessage={this.handleSubtitleMessage} />
                    </div>
                )}

                <SingleMediaSelectionOverlay
                    open={this.mediaOverlayOpen}
                    locale={this.mediaLocale}
                    types={['image']}
                    onClose={this.closeMediaOverlay}
                    onConfirm={this.handleMediaSelect}
                />

                {(showActions || this.props.onUse) && (
                    <div className="vo-actions">
                        {showActions && canEdit && <Button skin="primary" onClick={this.save} loading={this.busy === 'save'} disabled={this.hasProblems}>{translate('sulu_admin.save')}</Button>}
                        {this.props.onUse && <Button skin="primary" onClick={() => this.props.onUse(this.video)}>{translate('scale_videooptimizer.use_video')}</Button>}
                        {showActions && canDelete && <Button skin="link" onClick={this.askDelete}>{translate('scale_videooptimizer.delete')}</Button>}
                    </div>
                )}

                <Dialog open={this.confirmDelete} title={translate('scale_videooptimizer.delete')}
                    confirmText={translate('scale_videooptimizer.delete')} cancelText={translate('sulu_admin.cancel')}
                    onConfirm={this.doDelete} onCancel={this.cancelDelete} confirmLoading={this.busy === 'delete'}>
                    {translate('scale_videooptimizer.confirm_delete_video')}
                </Dialog>
            </div>
        );
    }
}

export default VideoDetail;
