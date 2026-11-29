// @flow
import React from 'react';
import type {Node} from 'react';

// Collapsed block preview of a `video_optimizer` property: the video's poster and title instead of the first select
// of the block ("Embed player directly").
export default class VideoBlockPreviewTransformer {
    transform(value: *): Node {
        if (!value || typeof value !== 'object' || !value.uuid) {
            return null;
        }

        return (
            <div className="vo-block-preview">
                {value.posterUrl ? <img src={value.posterUrl} alt="" /> : null}
                <span>{value.title || value.uuid}</span>
            </div>
        );
    }
}
