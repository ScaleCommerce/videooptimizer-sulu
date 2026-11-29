// @flow
import React from 'react';
import {SingleSelect} from 'sulu-admin-bundle/components';
import {translate} from 'sulu-admin-bundle/utils';

type Props = {
    tags: Array<{name: string, video_count?: number}>,
    value: string,
    onChange: (value: string) => void,
};

// Filters a video list by one tag (the API returns only videos carrying it). Hidden while the organization has no tags.
export default function TagFilter({tags, value, onChange}: Props) {
    if (tags.length === 0) {
        return null;
    }

    return (
        <div className="vo-tag-filter" role="group" aria-label={translate('scale_videooptimizer.filter_by_tag')}>
            <SingleSelect value={value} onChange={onChange}>
                <SingleSelect.Option value="">{translate('scale_videooptimizer.all_tags')}</SingleSelect.Option>
                {tags.map((tag) => (
                    <SingleSelect.Option key={tag.name} value={tag.name}>{tag.name + ' (' + (tag.video_count || 0) + ')'}</SingleSelect.Option>
                ))}
            </SingleSelect>
        </div>
    );
}
