// @flow
import React from 'react';
import {translate} from 'sulu-admin-bundle/utils';
import {isVideoPlatformUrl} from '../services/api';

type Props = {
    url: string,
};

// Info hint below the URL import field while the URL is a video platform page (YouTube), which cannot be imported.
export default function PlatformLinkHint({url}: Props) {
    if (!isVideoPlatformUrl(url)) {
        return null;
    }

    return <div className="vo-info" role="note">{translate('scale_videooptimizer.ingest_platform_link')}</div>;
}
