import {describe, expect, it} from 'vitest';
import {joinKeys, mergeKeys, planLadder, sameKeys, storedKeys} from '../../src/Resources/js/services/ladder';

const catalog = {
    codecs: [{key: 'h264', label: 'H.264'}, {key: 'h265', label: 'H.265'}],
    resolutions: ['360p', '480p', '720p', '1080p'].map((key) => ({key, label: key})),
};

describe('stored keys', () => {
    it('treats a library without stored resolutions as all of the catalog', () => {
        expect(storedKeys({codec: 'h264', resolutions: null}, 'resolutions', catalog)).toEqual(['360p', '480p', '720p', '1080p']);
        expect(storedKeys({resolutions: ''}, 'resolutions', catalog)).toHaveLength(4);
        expect(storedKeys({resolutions: ' 480p, 720p '}, 'resolutions', catalog)).toEqual(['480p', '720p']);
        expect(storedKeys({codec: ''}, 'codecs', catalog)).toEqual([]);
    });

    it('joins in catalog order, keeps unknown keys and ignores the order when comparing', () => {
        expect(joinKeys(catalog.resolutions, ['4k', '720p', '360p'])).toBe('360p,720p,4k');
        expect(sameKeys(['h265', 'h264'], ['h264', 'h265'])).toBe(true);
        expect(sameKeys(['h264'], ['h264', 'h265'])).toBe(false);
    });

    it('merges: additions and removals of others stay, the changes of the user win', () => {
        expect(mergeKeys(['480p', '720p'], ['480p', '720p', '1080p'], ['720p'])).toEqual(['720p', '1080p']);
        expect(mergeKeys(['480p', '720p'], ['720p'], ['480p', '720p', '360p'])).toEqual(['720p', '360p']);
    });
});

describe('plan of a ladder change', () => {
    const loaded = {codecs: ['h264'], resolutions: ['480p', '720p']};

    it('sends only the changed field and names what gets removed', () => {
        const plan = planLadder({loaded, selected: {codecs: ['h264'], resolutions: ['720p']}, fresh: {codec: 'h264,h265', resolutions: '480p,720p'}, catalog});
        expect(plan.payload).toEqual({resolutions: '720p'});
        expect(plan.removed).toEqual(['480p']);
        expect(plan.keys.codecs).toEqual(['h264', 'h265']);
    });

    it('never plans an empty list, also after merging', () => {
        expect(planLadder({loaded, selected: {codecs: [], resolutions: loaded.resolutions}, fresh: {codec: 'h264', resolutions: '480p,720p'}, catalog}).error).toBe('empty');
        expect(planLadder({loaded, selected: {codecs: ['h264'], resolutions: ['480p']}, fresh: {codec: 'h264', resolutions: '720p'}, catalog}).error).toBe('empty');
    });

    it('keeps stored options the catalog does not know', () => {
        const plan = planLadder({
            loaded: {codecs: ['h264', 'vp9'], resolutions: ['720p']},
            selected: {codecs: ['h264', 'vp9', 'h265'], resolutions: ['720p']},
            fresh: {codec: 'h264,vp9', resolutions: '720p'},
            catalog,
        });
        expect(plan.payload).toEqual({codec: 'h264,h265,vp9'});
        expect(plan.removed).toEqual([]);
    });

    it('cannot compare "all resolutions" without the catalog', () => {
        const plan = planLadder({loaded, selected: {codecs: ['h264'], resolutions: ['720p']}, fresh: {codec: 'h264', resolutions: null}, catalog: {codecs: [], resolutions: []}});
        expect(plan.error).toBe('unreadable');
    });

    it('refuses locked resolutions only for a library without a stored list', () => {
        const input = {loaded, selected: {codecs: ['h264'], resolutions: ['720p']}, catalog};
        const all = {codec: 'h264', resolutions: null, available_resolutions: ['480p']};
        expect(planLadder({...input, loaded: {codecs: ['h264'], resolutions: ['480p', '720p', '1080p', '360p']}, fresh: all}).error).toBe('locked');
        expect(planLadder({...input, fresh: {codec: 'h264', resolutions: '480p,720p', available_resolutions: ['480p']}}).error).toBeUndefined();
    });
});
