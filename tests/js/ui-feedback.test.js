import React from 'react';
import ReactDOM from 'react-dom';
import {act} from 'react-dom/test-utils';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {readdirSync, readFileSync, statSync} from 'node:fs';
import {join} from 'node:path';
import {errorText, ingestFeedback, isVideoPlatformUrl} from '../../src/Resources/js/services/api';
import {canChangePoster, setPermissions} from '../../src/Resources/js/services/permissions';
import FrameThumb from '../../src/Resources/js/components/FrameThumb';
import Feedback from '../../src/Resources/js/components/Feedback';
import PlatformLinkHint from '../../src/Resources/js/components/PlatformLinkHint';

describe('isVideoPlatformUrl', () => {
    it.each([
        'https://youtube.com/watch?v=x',
        'https://www.youtube.com/watch?v=x',
        'https://m.youtube.com/watch?v=x',
        'https://youtu.be/x',
        'https://www.youtube-nocookie.com/embed/x',
        'HTTPS://WWW.YOUTUBE.COM/x',
        '  https://youtu.be/x  ',
        'https://www.youtube.com./watch?v=x',
    ])('%s is a platform link', (url) => {
        expect(isVideoPlatformUrl(url)).toBe(true);
    });

    it.each([
        'https://example.com/a.mp4',
        'https://notyoutube.com/a.mp4',
        'https://youtube.com.evil.example/a.mp4',
        'not a url',
        '',
        null,
        undefined,
    ])('%s is not', (url) => {
        expect(isVideoPlatformUrl(url)).toBe(false);
    });
});

describe('ingestFeedback', () => {
    it('shows the platform refusal as info', () => {
        const feedback = ingestFeedback({code: 'source_url_video_platform', message: 'refused'});

        expect(feedback).toEqual({text: 'scale_videooptimizer.ingest_platform_link', info: true});
    });

    it('keeps every other import error an error', () => {
        expect(ingestFeedback({code: 'source_url_unreachable', message: 'Nope'})).toEqual({text: 'Nope', info: false});
        expect(ingestFeedback(new Error('boom'))).toEqual({text: errorText(new Error('boom')), info: false});
    });
});

describe('canChangePoster', () => {
    afterEach(() => setPermissions(null));

    it('is offered for ready videos when editing is allowed', () => {
        setPermissions({videos: {edit: true}});

        expect(canChangePoster({status: 'ready'})).toBe(true);
    });

    it('is not offered for videos that are not ready', () => {
        expect(canChangePoster({status: 'processing'})).toBe(false);
        expect(canChangePoster({status: 'failed'})).toBe(false);
        expect(canChangePoster(null)).toBe(false);
    });

    it('is not offered without the edit permission', () => {
        setPermissions({videos: {view: true, edit: false}});

        expect(canChangePoster({status: 'ready'})).toBe(false);
    });
});

describe('components', () => {
    let container;
    const render = (component, props) => ReactDOM.render(React.createElement(component, props), container);

    beforeEach(() => {
        container = document.createElement('div');
        document.body.appendChild(container);
    });

    afterEach(() => {
        ReactDOM.unmountComponentAtNode(container);
        container.remove();
    });

    it('shows the info hint only for platform links', () => {
        act(() => render(PlatformLinkHint, {url: "https://example.com/a.mp4"}));
        expect(container.textContent).toBe('');

        act(() => render(PlatformLinkHint, {url: "https://youtu.be/abc"}));
        expect(container.textContent).toBe('scale_videooptimizer.ingest_platform_link');
        expect(container.querySelector('.vo-info')).not.toBeNull();
    });

    it('shows info in the status region, lets an error win and does not auto-dismiss info', () => {
        vi.useFakeTimers();
        const onClose = vi.fn();
        const feedback = (props) => render(Feedback, {error: null, success: null, info: null, onClose, ...props});

        act(() => feedback({info: 'Explained'}));
        expect(container.querySelector('[role="status"] .snackbar').dataset.type).toBe('info');
        act(() => { vi.advanceTimersByTime(20000); });
        expect(onClose).not.toHaveBeenCalled();

        act(() => feedback({info: 'Explained', success: 'Saved'}));
        expect(container.querySelectorAll('.snackbar').length).toBe(1);
        expect(container.querySelector('.snackbar').textContent).toBe('Explained');

        act(() => feedback({info: 'Explained', error: 'Broke'}));
        expect(container.querySelector('[role="alert"] .snackbar').dataset.type).toBe('error');
        expect(container.querySelector('[role="status"] .snackbar')).toBeNull();

        act(() => feedback({success: 'Saved'}));
        act(() => { vi.advanceTimersByTime(7000); });
        expect(onClose).toHaveBeenCalledTimes(1);
        vi.useRealTimers();
    });

    it('shows a frame as loading until its image loaded', () => {
        const onPick = vi.fn();
        act(() => render(FrameThumb, {url: "/t.jpg", number: 3, disabled: false, onPick}));
        const button = container.querySelector('button.vo-thumb');

        expect(button.getAttribute('aria-busy')).toBe('true');
        expect(button.textContent).toContain('scale_videooptimizer.frame_loading');

        act(() => { container.querySelector('img').dispatchEvent(new Event('load')); });

        expect(button.hasAttribute('aria-busy')).toBe(false);
        expect(button.textContent).toBe('');
        expect(button.className).toBe('vo-thumb');

        act(() => button.click());
        expect(onPick).toHaveBeenCalledTimes(1);
    });

    it('shows a frame as failed when its image errored, and starts loading again for a new url', () => {
        act(() => render(FrameThumb, {url: "/t.jpg", number: 1, disabled: false, onPick: () => {}}));
        act(() => { container.querySelector('img').dispatchEvent(new Event('error')); });
        const button = container.querySelector('button.vo-thumb');

        expect(button.hasAttribute('aria-busy')).toBe(false);
        expect(button.textContent).toBe('scale_videooptimizer.frame_failed');

        act(() => render(FrameThumb, {url: "/t2.jpg", number: 1, disabled: false, onPick: () => {}}));
        expect(button.getAttribute('aria-busy')).toBe('true');
    });

    it('keeps a busy frame button disabled', () => {
        act(() => render(FrameThumb, {url: "/t.jpg", number: 1, disabled: true, onPick: () => {}}));

        expect(container.querySelector('button').disabled).toBe(true);
    });
});

describe('translations', () => {
    const root = join(process.cwd(), '..');
    const en = JSON.parse(readFileSync(join(root, 'translations/admin.en.json'), 'utf8'));
    const de = JSON.parse(readFileSync(join(root, 'translations/admin.de.json'), 'utf8'));

    function sources(dir) {
        return readdirSync(dir).flatMap((name) => {
            const path = join(dir, name);
            if (['node_modules', 'dist'].includes(name)) {
                return [];
            }

            return statSync(path).isDirectory() ? sources(path) : (name.endsWith('.js') ? [path] : []);
        });
    }

    it('has every key used in the admin sources in both languages', () => {
        const used = new Set();
        sources(join(root, 'js')).forEach((file) => {
            for (const match of readFileSync(file, 'utf8').matchAll(/'(scale_videooptimizer\.[a-z0-9_]+)'/g)) {
                used.add(match[1]);
            }
        });

        // Key prefixes of dynamic keys ('status_' + status) and route names are no translation keys.
        ['scale_videooptimizer.settings'].concat([...used].filter((key) => key.endsWith('_'))).forEach((key) => used.delete(key));

        expect(used.size).toBeGreaterThan(50);
        expect([...used].filter((key) => !(key in en))).toEqual([]);
        expect([...used].filter((key) => !(key in de))).toEqual([]);
    });

    it('has the same keys in both languages', () => {
        expect(Object.keys(de).sort()).toEqual(Object.keys(en).sort());
    });
});
