// @flow
import React from 'react';
import {translate} from 'sulu-admin-bundle/utils';

type Props = {
    url: string,
    number: number,
    disabled: boolean,
    onPick: () => void,
};

type State = {
    status: 'loading' | 'loaded' | 'failed',
};

// One selectable video frame of the poster tab. Shows a placeholder until the image fired load and a
// message when it fired error; picking stays possible either way.
export default class FrameThumb extends React.Component<Props, State> {
    state = {status: 'loading'};

    componentDidUpdate(prevProps: Props) {
        if (prevProps.url !== this.props.url) {
            this.setState({status: 'loading'});
        }
    }

    handleLoad = () => this.setState({status: 'loaded'});

    handleError = () => this.setState({status: 'failed'});

    render() {
        const {url, number, disabled, onPick} = this.props;
        const {status} = this.state;

        return (
            <button
                type="button"
                className={'vo-thumb' + ('loaded' === status ? '' : ' vo-thumb--' + status)}
                disabled={disabled}
                aria-busy={'loading' === status ? 'true' : undefined}
                onClick={onPick}
            >
                <img
                    src={url}
                    alt={translate('scale_videooptimizer.thumbnail_n', {number})}
                    onLoad={this.handleLoad}
                    onError={this.handleError}
                />
                {'loading' === status && (
                    <span className="vo-thumb-state">
                        <span className="vo-thumb-spinner" aria-hidden="true" />
                        <span className="vo-sr-only">{translate('scale_videooptimizer.frame_loading')}</span>
                    </span>
                )}
                {'failed' === status && (
                    <span className="vo-thumb-state vo-thumb-state--failed">{translate('scale_videooptimizer.frame_failed')}</span>
                )}
            </button>
        );
    }
}
