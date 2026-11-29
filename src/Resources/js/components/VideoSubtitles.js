// @flow
import React from 'react';
import {observer} from 'mobx-react';
import {observable, action} from 'mobx';
import {Button, Checkbox, FileUploadButton, SingleSelect} from 'sulu-admin-bundle/components';
import FormField from './FormField';
import {translate} from 'sulu-admin-bundle/utils';
import {
    getSubtitles, getSubtitleLanguages, uploadSubtitle, deleteSubtitle, subtitleDownloadUrl, errorText,
} from '../services/api';

// Subtitles of one video: list with download/delete and an upload form (.srt or .vtt per language).
@observer
class VideoSubtitles extends React.Component<*> {
    @observable subtitles = [];
    @observable languages = [];
    @observable loading = true;
    @observable busy = false;
    @observable language = '';
    @observable kind = 'subtitles';
    @observable isDefault = false;
    @observable file = null;

    _unmounted = false;

    // Messages go to the top feedback region of the view, never to the bottom of the form.
    report(message: ?Object) {
        if (this.props.onMessage) {
            this.props.onMessage(message);
        }
    }

    componentDidMount() {
        Promise.all([getSubtitles(this.props.uuid), getSubtitleLanguages()])
            .then(action(([subtitles, languages]) => {
                if (this._unmounted) { return; }
                this.subtitles = subtitles;
                this.languages = languages;
                this.selectLanguage(languages.length > 0 ? languages[0].code : '');
                this.loading = false;
            }))
            .catch(action((e) => {
                if (this._unmounted) { return; }
                this.loading = false;
                this.report({type: 'error', text: errorText(e)});
            }));
    }

    componentWillUnmount() {
        this._unmounted = true;
    }

    // Picking a language that already has a track pre-fills its kind and default flag, so replacing the file
    // does not silently change them.
    @action selectLanguage = (code) => {
        this.language = code;
        const existing = this.subtitles.find((subtitle) => subtitle.language === code);
        this.kind = existing && existing.kind ? existing.kind : 'subtitles';
        this.isDefault = !!(existing && existing.is_default);
    };

    @action handleKind = (value) => { this.kind = value; };
    @action handleDefault = (checked) => { this.isDefault = !!checked; };
    @action handleFile = (file) => {
        if (file && !/\.(srt|vtt)$/i.test(file.name)) {
            this.report({type: 'error', text: translate('scale_videooptimizer.subtitle_file_type')});

            return;
        }
        this.report(null);
        this.file = file || null;
    };

    @action upload = () => {
        if (!this.file || !this.language) {
            return;
        }
        this.busy = true;
        this.report(null);
        uploadSubtitle(this.props.uuid, {file: this.file, language: this.language, kind: this.kind, isDefault: this.isDefault})
            .then((result) => getSubtitles(this.props.uuid).then((subtitles) => ({result, subtitles})))
            .then(action(({result, subtitles}) => {
                if (this._unmounted) { return; }
                this.busy = false;
                this.subtitles = subtitles;
                this.file = null;
                this.selectLanguage(this.language);
                const skipped = result && result.skipped_cues;
                this.report({type: 'success', text: skipped ? translate('scale_videooptimizer.subtitle_saved_skipped', {count: skipped}) : translate('scale_videooptimizer.subtitle_saved')});
            }))
            .catch(action((e) => {
                if (this._unmounted) { return; }
                this.busy = false;
                this.report({type: 'error', text: errorText(e)});
            }));
    };

    @action remove = (language) => {
        this.busy = true;
        this.report(null);
        deleteSubtitle(this.props.uuid, language)
            .then(action(() => {
                if (this._unmounted) { return; }
                this.busy = false;
                this.subtitles = this.subtitles.filter((subtitle) => subtitle.language !== language);
            }))
            .catch(action((e) => {
                if (this._unmounted) { return; }
                this.busy = false;
                this.report({type: 'error', text: errorText(e)});
            }));
    };

    renderList() {
        if (this.subtitles.length === 0) {
            return <div className="vo-hint">{translate('scale_videooptimizer.no_subtitles')}</div>;
        }

        return (
            <ul className="vo-subtitles">
                {this.subtitles.map((subtitle) => (
                    <li key={subtitle.language} className="vo-subtitles__item">
                        <span className="vo-subtitles__name">
                            {subtitle.label || subtitle.language} <code>{subtitle.language}</code>
                        </span>
                        <span className="vo-subtitles__meta">
                            {translate('scale_videooptimizer.subtitle_kind_' + (subtitle.kind || 'subtitles'))}
                            {subtitle.is_default ? ' · ' + translate('scale_videooptimizer.subtitle_default') : ''}
                            {typeof subtitle.cue_count === 'number' ? ' · ' + translate('scale_videooptimizer.subtitle_cues', {count: subtitle.cue_count}) : ''}
                        </span>
                        <a className="vo-subtitles__link" href={subtitleDownloadUrl(this.props.uuid, subtitle.language)} download>
                            {translate('scale_videooptimizer.subtitle_download')}
                        </a>
                        {!this.props.readOnly && (
                            <Button skin="link" disabled={this.busy} onClick={() => this.remove(subtitle.language)}>
                                {translate('scale_videooptimizer.delete')}
                            </Button>
                        )}
                    </li>
                ))}
            </ul>
        );
    }

    renderForm() {
        if (this.props.readOnly) {
            return null;
        }
        if (this.languages.length === 0) {
            return <div className="vo-hint">{translate('scale_videooptimizer.subtitle_languages_missing')}</div>;
        }

        return (
            <div className="vo-subtitle-form">
                <FormField id="vo-subtitle-language" label={translate('scale_videooptimizer.subtitle_language')} group>
                    <SingleSelect value={this.language} onChange={this.selectLanguage} disabled={this.busy}>
                        {this.languages.map((language) => (
                            <SingleSelect.Option key={language.code} value={language.code}>{(language.label || language.code) + ' (' + language.code + ')'}</SingleSelect.Option>
                        ))}
                    </SingleSelect>
                </FormField>
                <FormField id="vo-subtitle-kind" label={translate('scale_videooptimizer.subtitle_kind')} group>
                    <SingleSelect value={this.kind} onChange={this.handleKind} disabled={this.busy}>
                        <SingleSelect.Option value="subtitles">{translate('scale_videooptimizer.subtitle_kind_subtitles')}</SingleSelect.Option>
                        <SingleSelect.Option value="captions">{translate('scale_videooptimizer.subtitle_kind_captions')}</SingleSelect.Option>
                    </SingleSelect>
                </FormField>
                <Checkbox checked={this.isDefault} onChange={this.handleDefault} disabled={this.busy}>
                    {translate('scale_videooptimizer.subtitle_default')}
                </Checkbox>
                <div className="vo-actions vo-actions--row">
                    <FileUploadButton disabled={this.busy} onUpload={this.handleFile} icon="su-upload">
                        {translate('scale_videooptimizer.subtitle_choose_file')}
                    </FileUploadButton>
                    {this.file && <span className="vo-file-name">{this.file.name}</span>}
                    <Button skin="primary" onClick={this.upload} loading={this.busy} disabled={!this.file}>
                        {translate('scale_videooptimizer.subtitle_upload')}
                    </Button>
                </div>
            </div>
        );
    }

    render() {
        return (
            <div className="vo-subtitles-section" role="group" aria-labelledby="vo-subtitles-label">
                <span className="vo-label" id="vo-subtitles-label">{translate('scale_videooptimizer.subtitles')}</span>
                {this.loading ? null : (
                    <React.Fragment>
                        {this.renderList()}
                        {this.renderForm()}
                        <div className="vo-hint" style={{padding: '4px 0 0'}}>{translate('scale_videooptimizer.subtitle_help')}</div>
                    </React.Fragment>
                )}
            </div>
        );
    }
}

export default VideoSubtitles;
