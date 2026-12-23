import React from 'react';
import {render, unmountComponentAtNode} from 'react-dom';
import {act} from 'react-dom/test-utils';
import {observable} from 'mobx';
import {afterEach, beforeEach, describe, expect, it} from 'vitest';
import {Requester} from 'sulu-admin-bundle/services';
import Libraries from '../../src/Resources/js/views/Libraries';

const ID = 'lib-1';
const catalog = {
    codecs: [{key: 'h264', label: 'H.264', access: 'included', available: true}, {key: 'h265', label: 'H.265', access: 'addon', available: false}],
    resolutions: ['360p', '480p', '720p', '1080p'].map((key) => ({key, label: key, access: 'included', available: true})),
};

let stored;
let container;
let view;

const flush = () => act(() => new Promise((resolve) => setTimeout(resolve, 0)));

async function mount(overrides = {}) {
    stored = [Object.assign({id: ID, name: 'Demo', description: '', codec: 'h264', resolutions: '480p,720p', media_managed: true}, overrides)];
    const router = {bind: (name, box) => box.set(ID)};
    await act(async () => {
        render(React.createElement(Libraries, {ref: (instance) => { view = instance; }, router}), container);
    });
    await flush();
}

const chip = (label) => Array.from(container.querySelectorAll('.vo-chip')).find((button) => button.textContent.startsWith(label));
const click = (element) => act(async () => { element.click(); });
const save = async () => {
    await act(async () => { view.save(); });
    await flush();
};
const dialog = () => container.querySelector('[role="dialog"]');
const patched = () => Requester.patch.mock.calls.map((call) => call[1]);

beforeEach(() => {
    Object.values(Requester).forEach((spy) => spy.mockReset());
    Requester.get.mockImplementation((url) => {
        if (url.endsWith('/libraries')) {
            return Promise.resolve({_embedded: {libraries: JSON.parse(JSON.stringify(stored))}});
        }
        if (url.endsWith('/encodings')) {
            return Promise.resolve(catalog);
        }

        return new Promise(() => {});
    });
    Requester.patch.mockResolvedValue({});
    container = document.createElement('div');
    document.body.appendChild(container);
});

afterEach(() => {
    unmountComponentAtNode(container);
    container.remove();
});

describe('library form', () => {
    it('a rename sends neither codec nor resolutions', async () => {
        await mount();
        view.handleNameChange('Renamed');
        await save();
        expect(patched()).toEqual([{name: 'Renamed', description: ''}]);
    });

    it('shows every resolution selected for a library without stored ones, and a rename keeps it so', async () => {
        await mount({resolutions: null});
        ['360p', '480p', '720p', '1080p'].forEach((key) => expect(chip(key).getAttribute('aria-pressed')).toBe('true'));
        await save();
        expect(patched()).toEqual([{name: 'Demo', description: ''}]);
    });

    it('sends only the changed field, keeping what somebody else added', async () => {
        await mount();
        await click(chip('360p'));
        stored[0].resolutions = '480p,720p,1080p';
        await save();
        expect(dialog()).toBeNull();
        expect(patched()).toEqual([{name: 'Demo', description: '', resolutions: '360p,480p,720p,1080p'}]);
    });

    it('asks before removing, cancel keeps the form, confirm sends', async () => {
        await mount();
        await click(chip('480p'));
        await save();
        expect(dialog().textContent).toContain('ladder_removal_text {"options":"480p"}');
        expect(patched()).toEqual([]);

        await click(dialog().querySelector('[data-dialog="cancel"]'));
        expect(dialog()).toBeNull();
        expect(chip('480p').getAttribute('aria-pressed')).toBe('false');
        expect(patched()).toEqual([]);

        await save();
        await click(dialog().querySelector('[data-dialog="confirm"]'));
        expect(patched()).toEqual([{name: 'Demo', description: '', resolutions: '720p'}]);
    });

    it('does not save when the library is gone or cannot be read', async () => {
        await mount();
        await click(chip('480p'));
        stored = [];
        await save();
        expect(patched()).toEqual([]);
        expect(view.error).toBe('scale_videooptimizer.error_not_found');

        Requester.get.mockImplementation(() => Promise.reject(new Error('down')));
        await save();
        expect(patched()).toEqual([]);
        expect(view.error).toContain('scale_videooptimizer.ladder_unreadable');
    });

    it('blocks saving an empty selection and explains it', async () => {
        await mount();
        await click(chip('480p'));
        await click(chip('720p'));
        expect(container.textContent).toContain('scale_videooptimizer.ladder_empty_hint');
        expect(view.ladderEmpty()).toBe(true);
        await save();
        expect(patched()).toEqual([]);
    });

    it('keeps a stored option unknown to the catalog, also after ticking it off and on', async () => {
        await mount({codec: 'h264,vp9'});
        await click(chip('vp9'));
        await click(chip('vp9'));
        await click(chip('360p'));
        await save();
        expect(patched()).toEqual([{name: 'Demo', description: '', resolutions: '360p,480p,720p'}]);
    });

    const confirm = async () => {
        await click(dialog().querySelector('[data-dialog="confirm"]'));
        await flush();
    };

    it('keeps an option somebody added while the dialog was open', async () => {
        await mount();
        await click(chip('480p'));
        await save();
        stored[0].resolutions = '480p,720p,1080p';
        await confirm();
        expect(patched()).toEqual([{name: 'Demo', description: '', resolutions: '720p,1080p'}]);
    });

    it('asks again when what would be removed changed while the dialog was open', async () => {
        await mount();
        await click(chip('360p'));
        await click(chip('480p'));
        await click(chip('720p'));
        await save();
        expect(dialog().textContent).toContain('{"options":"480p, 720p"}');

        stored[0].resolutions = '480p';
        await confirm();
        expect(patched()).toEqual([]);
        expect(dialog().textContent).toContain('{"options":"480p"}');

        await confirm();
        expect(patched()).toEqual([{name: 'Demo', description: '', resolutions: '360p'}]);
    });

    it('saves nothing when the library is gone or unreadable on confirm', async () => {
        await mount();
        await click(chip('480p'));
        await save();
        stored = [];
        await confirm();
        expect(patched()).toEqual([]);
        expect(view.error).toBe('scale_videooptimizer.error_not_found');

        stored = [{id: ID, name: 'Demo', description: '', codec: 'h264', resolutions: '480p,720p', media_managed: true}];
        await save();
        Requester.get.mockImplementation(() => Promise.reject(new Error('down')));
        await confirm();
        expect(patched()).toEqual([]);
        expect(view.error).toContain('scale_videooptimizer.ladder_unreadable');
    });

    it('warns that narrowing "all resolutions" also deletes the ones no longer offered', async () => {
        await mount({resolutions: null});
        await click(chip('360p'));
        await save();
        expect(dialog().textContent).toContain('scale_videooptimizer.ladder_removal_all_note');
        await confirm();
        expect(patched()).toEqual([{name: 'Demo', description: '', resolutions: '480p,720p,1080p'}]);
    });

    it('has no such sentence for a stored list', async () => {
        await mount();
        await click(chip('480p'));
        await save();
        expect(dialog().textContent).not.toContain('ladder_removal_all_note');
    });

    it('names the locked resolutions of an "all resolutions" library instead of sending them', async () => {
        await mount({resolutions: null, available_resolutions: ['360p', '480p', '720p']});
        await click(chip('360p'));
        await save();
        expect(dialog()).toBeNull();
        expect(patched()).toEqual([]);
        expect(view.error).toBe('scale_videooptimizer.ladder_locked {"options":"1080p"}');

        await click(chip('1080p'));
        await save();
        await confirm();
        expect(patched()).toEqual([{name: 'Demo', description: '', resolutions: '480p,720p'}]);
    });

    it('ticks all resolutions when the library lost its list meanwhile, so the locked ones can be unticked', async () => {
        await mount({available_resolutions: ['360p', '480p', '720p']});
        await click(chip('480p'));
        stored[0].resolutions = null;
        await save();
        expect(patched()).toEqual([]);
        expect(view.error).toBe('scale_videooptimizer.ladder_locked {"options":"1080p"}');
        expect(chip('1080p').getAttribute('aria-pressed')).toBe('true');
    });
});
