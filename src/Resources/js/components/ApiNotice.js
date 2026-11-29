// @flow
import React from 'react';
import {Button} from 'sulu-admin-bundle/components';
import Hint from 'sulu-admin-bundle/components/Hint';
import {translate} from 'sulu-admin-bundle/utils';
import {can} from '../services/permissions';

type Props = {
    // Why the API could not be used (token missing or rejected, API down): shown once, in place of the empty states.
    message: ?string,
    onRetry: () => void,
    // Opens the settings view; omitted where it cannot be reached.
    onOpenSettings?: () => void,
};

// The single error state of a view that cannot talk to the API: the reason, a link to the settings (where the token
// lives) and a retry. Views show it instead of "no videos yet" or "new library" so the page never contradicts itself.
export default function ApiNotice({message, onRetry, onOpenSettings}: Props) {
    return (
        <div className="vo-empty vo-api-notice" role="group" aria-label={translate('scale_videooptimizer.load_failed')}>
            <Hint icon="su-exclamation-triangle" title={translate('scale_videooptimizer.load_failed')} />
            {message && <p>{message}</p>}
            <div className="vo-actions vo-actions--center">
                {onOpenSettings && can('settings', 'view') && (
                    <Button skin="primary" onClick={onOpenSettings}>{translate('scale_videooptimizer.open_settings')}</Button>
                )}
                <Button skin="secondary" onClick={onRetry}>{translate('scale_videooptimizer.retry')}</Button>
            </div>
        </div>
    );
}
