// @flow
import React from 'react';
import Snackbar from 'sulu-admin-bundle/components/Snackbar';

type Props = {
    error: ?string,
    success: ?string,
    // Neutral explanation (not a failure); shown when there is no error.
    info?: ?string,
    // Called when the message is closed or (success only) dismissed after a few seconds.
    onClose: () => void,
};

const SUCCESS_VISIBLE_MS = 6000;

// Success/error feedback at the top of a view (sticky, so it is never below the fold of a long page) in Sulu's
// own Snackbar. Two live regions stay mounted and empty (alert for errors, status for the rest) and the message
// is inserted into them afterwards, so screen readers announce it. The messages are plain strings: a re-render
// with the same text does not restart the dismiss timer.
export default class Feedback extends React.Component<Props> {
    timer: ?TimeoutID = null;

    componentDidMount() {
        this.schedule();
    }

    componentDidUpdate(prevProps: Props) {
        if (prevProps.error !== this.props.error || prevProps.success !== this.props.success || prevProps.info !== this.props.info) {
            this.schedule();
        }
    }

    componentWillUnmount() {
        this.clearTimer();
    }

    schedule() {
        this.clearTimer();
        if (!this.props.error && !this.props.info && this.props.success) {
            this.timer = setTimeout(this.props.onClose, SUCCESS_VISIBLE_MS);
        }
    }

    clearTimer() {
        if (this.timer) {
            clearTimeout(this.timer);
            this.timer = null;
        }
    }

    render() {
        const {error, success, info, onClose} = this.props;

        return (
            <div className="vo-feedback">
                <div role="alert">{error && <Snackbar message={error} type="error" onCloseClick={onClose} />}</div>
                <div role="status">
                    {!error && info && <Snackbar message={info} type="info" onCloseClick={onClose} />}
                    {!error && !info && success && <Snackbar message={success} type="success" onCloseClick={onClose} />}
                </div>
            </div>
        );
    }
}
