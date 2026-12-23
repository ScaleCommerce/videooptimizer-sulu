#!/usr/bin/env node
// Fake VideoOptimizer API for the E2E tests: OpenAPI-shaped fixtures for the endpoints the bundle uses, a stub for the
// storage the browser uploads to (answers with an ETag), a tiny local HLS + MP4 and the hosted embed page.
// No dependencies. State is in memory: POST /__e2e/reset restores the fixtures, POST /__e2e/mode switches the API
// to "reject" (every API call answers 401, like a rejected token) or back to "ok".
//
//   PORT=4010 PUBLIC_BASE=http://localhost:4010 node e2e/fake-api/server.js
//
// PUBLIC_BASE is what the browser reaches (media, poster, storage and embed URLs in the answers); the PHP side may use
// another host name for the API itself (e.g. http://fakeapi:4010 inside Docker).
'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const PORT = Number(process.env.PORT || 4010);
const PUBLIC_BASE = (process.env.PUBLIC_BASE || 'http://localhost:' + PORT).replace(/\/$/, '');
const MEDIA = path.join(__dirname, 'media');

const IDS = {
    library: 'e2e00000-0000-4000-8000-0000000000a1',
    deliveryLibrary: 'e2e00000-0000-4000-8000-0000000000a2',
    video: 'e2e00000-0000-4000-8000-0000000000b1',
    video2: 'e2e00000-0000-4000-8000-0000000000b2',
};

const state = {mode: 'ok', libraries: [], videos: [], uploads: {}, subtitleLanguages: [], requests: [], libraryPatches: []};

function reset() {
    state.mode = 'ok';
    state.uploads = {};
    state.requests = [];
    state.libraryPatches = [];
    state.subtitleLanguages = [];
    state.libraries = [
        library(IDS.library, 'E2E Library', true),
        library(IDS.deliveryLibrary, 'E2E Delivery only', false),
    ];
    state.videos = [
        video(IDS.video, 'E2E demo video', IDS.library, ['e2e', 'demo'], {cms_id: '42'}),
        video(IDS.video2, 'E2E second video', IDS.library, ['e2e'], {}),
    ];
}

function library(id, name, managed) {
    return {
        id, name, description: '', media_managed: managed, codec: 'h264', resolutions: '480p,720p', encoding_quality: 'performance',
        available_codecs: ['h264'], available_resolutions: ['360p', '480p', '720p', '1080p'],
        video_count: 0, storage_usage: 4864000, created_at: '2026-11-01T10:00:00.000Z',
    };
}

function video(uuid, title, libraryId, tags, metadata) {
    return {
        uuid, title, status: 'ready', library_id: libraryId, resolution: '320x180', duration: 4, views: 7,
        created_at: '2026-11-02T10:00:00.000Z', tags, metadata,
        options: {responsive: true, autoplay: false, preload: false, loop: false, muted: false},
        poster_url: PUBLIC_BASE + '/media/poster.jpg', thumbnail_url: PUBLIC_BASE + '/media/thumb_00.jpg',
        hls_url: PUBLIC_BASE + '/media/hls/master.m3u8', embed_url: PUBLIC_BASE + '/embed/' + uuid,
        poster: {source: 'thumbnail', custom_status: 'none', custom_url: null},
    };
}

function embedData(v) {
    return {
        theme: {accentColor: '#8347EA', controls: true, bigPlayButton: true, fullscreenButton: true, controlBarBg: 'rgba(0,0,0,0.7)', preload: 'auto'},
        sources: [
            {src: PUBLIC_BASE + '/media/hls/master.m3u8', type: 'application/vnd.apple.mpegurl', label: 'auto', codec: 'hls', size: null, bitrate: null},
            {src: PUBLIC_BASE + '/media/video.mp4', type: 'video/mp4', label: '180p', codec: 'h264', size: 48656, bitrate: null},
        ],
        poster: PUBLIC_BASE + '/media/poster.jpg',
        posterSrcset: [{width: 480, height: 270, url: PUBLIC_BASE + '/media/poster_480.jpg'}],
        tracks: [],
        title: v.title, duration: v.duration, resolution: v.resolution, views: v.views, uploadDate: v.created_at,
    };
}

function send(res, status, body, headers = {}) {
    const json = body !== undefined && typeof body !== 'string' && !Buffer.isBuffer(body);
    res.writeHead(status, {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': '*',
        'Access-Control-Allow-Methods': 'GET, PUT, POST, PATCH, DELETE, OPTIONS',
        'Access-Control-Expose-Headers': 'ETag',
        ...(json ? {'Content-Type': 'application/json'} : {}),
        ...headers,
    });
    res.end(json ? JSON.stringify(body) : body);
}

function readBody(req) {
    return new Promise((resolve) => {
        const chunks = [];
        req.on('data', (c) => chunks.push(c));
        req.on('end', () => resolve(Buffer.concat(chunks)));
    });
}

function list(items, query) {
    const limit = Math.min(Number(query.get('limit') || 100), 100);
    const offset = Number(query.get('cursor') || 0);
    const page = items.slice(offset, offset + limit);
    const more = offset + limit < items.length;

    return {data: page, pagination: {has_more: more, next_cursor: more ? String(offset + limit) : null}};
}

function withCounts(l) {
    return {...l, video_count: state.videos.filter((v) => v.library_id === l.id).length};
}

const MIME = {'.mp4': 'video/mp4', '.m3u8': 'application/vnd.apple.mpegurl', '.ts': 'video/mp2t', '.jpg': 'image/jpeg'};

function serveMedia(req, res, file) {
    const full = path.join(MEDIA, /^thumb_\d+\.jpg$/.test(file) ? 'poster.jpg' : file);
    if (!full.startsWith(MEDIA) || !fs.existsSync(full) || !fs.statSync(full).isFile()) {
        return send(res, 404, {message: 'not found'});
    }
    const data = fs.readFileSync(full);
    const range = /bytes=(\d+)-(\d*)/.exec(req.headers.range || '');
    const type = MIME[path.extname(full)] || 'application/octet-stream';
    if (range) {
        const start = Number(range[1]);
        const end = range[2] ? Number(range[2]) : data.length - 1;

        return send(res, 206, data.subarray(start, end + 1), {'Content-Type': type, 'Accept-Ranges': 'bytes', 'Content-Range': `bytes ${start}-${end}/${data.length}`});
    }

    return send(res, 200, data, {'Content-Type': type, 'Accept-Ranges': 'bytes'});
}

function embedPage(uuid) {
    return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Embed ${uuid}</title></head>
<body style="margin:0;background:#000"><video controls playsinline preload="none" poster="${PUBLIC_BASE}/media/poster.jpg" style="width:100%;height:100%" src="${PUBLIC_BASE}/media/video.mp4"></video></body></html>`;
}

async function handle(req, res) {
    const url = new URL(req.url, PUBLIC_BASE);
    const p = url.pathname;
    if (req.method === 'OPTIONS') {
        return send(res, 204, '');
    }

    if (p === '/__e2e/reset') { reset(); return send(res, 200, {ok: true}); }
    if (p === '/__e2e/mode') {
        const body = JSON.parse((await readBody(req)).toString() || '{}');
        state.mode = body.mode === 'reject' ? 'reject' : 'ok';
        return send(res, 200, {mode: state.mode});
    }
    if (p === '/__e2e/state') { return send(res, 200, {...state, ids: IDS}); }
    if (p === '/health') { return send(res, 200, {ok: true}); }

    if (p.startsWith('/media/')) { return serveMedia(req, res, p.slice(7)); }
    let m = /^\/embed\/([^/]+)$/.exec(p);
    if (m) { return send(res, 200, embedPage(m[1]), {'Content-Type': 'text/html; charset=utf-8'}); }

    // Storage stub: the part PUTs of a presigned upload.
    m = /^\/storage\/([^/]+)\/(\d+)$/.exec(p);
    if (m && req.method === 'PUT') {
        const body = await readBody(req);
        (state.uploads[m[1]] ||= {parts: 0, bytes: 0});
        state.uploads[m[1]].parts += 1;
        state.uploads[m[1]].bytes += body.length;
        // Slow enough that the progress is visible in the UI.
        await new Promise((r) => setTimeout(r, Number(process.env.PART_DELAY_MS || 250)));
        return send(res, 200, '', {ETag: '"' + crypto.createHash('md5').update(body).digest('hex') + '"'});
    }
    if (p.startsWith('/storage/') && req.method === 'PUT') { return send(res, 200, '', {ETag: '"poster"'}); }

    if (!p.startsWith('/api/v1/')) { return send(res, 404, {message: 'not found'}); }
    state.requests.push(req.method + ' ' + p);

    if (state.mode === 'reject' && !p.startsWith('/api/v1/embed/')) {
        return send(res, 401, {message: 'Invalid API token.'});
    }
    const api = p.slice('/api/v1'.length);
    const body = ['POST', 'PATCH', 'PUT'].includes(req.method) ? JSON.parse((await readBody(req)).toString() || '{}') : {};
    const q = url.searchParams;

    if (api === '/libraries' && req.method === 'GET') { return send(res, 200, list(state.libraries.map(withCounts), q)); }
    if (api === '/libraries' && req.method === 'POST') {
        const l = library(crypto.randomUUID(), body.name || 'Library', true);
        Object.assign(l, body);
        state.libraries.push(l);
        return send(res, 201, {data: withCounts(l)});
    }
    m = /^\/libraries\/([^/]+)$/.exec(api);
    if (m) {
        const l = state.libraries.find((x) => x.id === m[1]);
        if (!l) { return send(res, 404, {message: 'Library not found'}); }
        if (req.method === 'PATCH') { state.libraryPatches.push(body); Object.assign(l, body); return send(res, 200, {data: withCounts(l)}); }
        if (req.method === 'DELETE') {
            state.libraries = state.libraries.filter((x) => x !== l);
            state.videos = state.videos.filter((v) => v.library_id !== l.id);
            return send(res, 204, '');
        }
    }
    m = /^\/libraries\/([^/]+)\/reprocess$/.exec(api);
    if (m) { return send(res, 200, {data: {queued: 2}}); }
    if (api === '/encodings') {
        return send(res, 200, {
            codecs: [{key: 'h264', label: 'H.264', access: 'included', available: true}, {key: 'h265', label: 'H.265/HEVC', access: 'addon', available: false}],
            resolutions: ['360p', '480p', '720p', '1080p'].map((k) => ({key: k, label: k, access: 'included', available: true})),
        });
    }
    if (api === '/videos' && req.method === 'GET') {
        let items = state.videos.slice().reverse();
        if (q.get('library_id')) { items = items.filter((v) => v.library_id === q.get('library_id')); }
        if (q.get('tags')) { const want = q.get('tags').split(','); items = items.filter((v) => want.every((t) => v.tags.includes(t))); }
        return send(res, 200, list(items, q));
    }
    if (api === '/videos' && req.method === 'POST') {
        const v = video(crypto.randomUUID(), body.title || 'Imported', body.library_id, [], {});
        v.status = 'processing'; v._polls = 0;
        state.videos.push(v);
        return send(res, 202, {data: {uuid: v.uuid, status: 'processing'}});
    }
    if (api === '/videos/upload/initiate') {
        const uuid = crypto.randomUUID();
        const partSize = 16 * 1024;
        const count = Math.max(1, Math.ceil(Number(body.fileSize || body.file_size || 1) / partSize));
        const id = crypto.randomUUID();
        return send(res, 200, {data: {
            uuid, key: 'uploads/' + uuid, uploadId: id, partSize,
            parts: Array.from({length: count}, (_, i) => ({partNumber: i + 1, url: PUBLIC_BASE + '/storage/' + id + '/' + (i + 1)})),
        }});
    }
    if (api === '/videos/upload/complete') {
        const v = video(body.uuid || crypto.randomUUID(), body.title || 'Uploaded', body.libraryId || body.library_id, [], {});
        v.status = 'processing'; v._polls = 0;
        state.videos.push(v);
        return send(res, 200, {data: {uuid: v.uuid, status: 'processing'}});
    }
    m = /^\/videos\/([^/]+)(?:\/([a-z-]+)(?:\/([^/]+))?)?$/.exec(api);
    if (m) {
        const v = state.videos.find((x) => x.uuid === m[1]);
        if (!v) { return send(res, 404, {message: 'Video not found'}); }
        const sub = m[2];
        if (!sub) {
            if (req.method === 'GET') {
                // Processing videos become ready on their second poll.
                if (v.status === 'processing' && ++v._polls >= 2) { v.status = 'ready'; }
                const {_polls, ...out} = v;
                return send(res, 200, {data: out});
            }
            if (req.method === 'PATCH') {
                if (body.title !== undefined) { v.title = body.title; }
                if (body.tags) { v.tags = body.tags; }
                if (body.option) { v.options = {...v.options, ...body.option}; }
                if (body.metadata) { for (const [k, val] of Object.entries(body.metadata)) { if (val === null) { delete v.metadata[k]; } else { v.metadata[k] = val; } } }
                const {_polls, ...out} = v;
                return send(res, 200, {data: out});
            }
            if (req.method === 'DELETE') { state.videos = state.videos.filter((x) => x !== v); return send(res, 204, ''); }
        }
        if (sub === 'thumbnails' && m[3]) { return serveMedia(req, res, 'poster.jpg'); }
        if (sub === 'thumbnails') { return send(res, 200, {data: {thumbnails: [0, 1, 2].map((i) => ({index: i, url: PUBLIC_BASE + '/media/poster.jpg'}))}}); }
        if (sub === 'subtitles') { return send(res, 200, {data: []}); }
        if (sub === 'thumbnail') { v.poster.source = 'thumbnail'; return send(res, 200, {data: {ok: true}}); }
    }
    m = /^\/embed\/([^/]+)$/.exec(api);
    if (m) {
        const v = state.videos.find((x) => x.uuid === m[1]);
        return v ? send(res, 200, {data: embedData(v)}) : send(res, 404, {message: 'Video not found'});
    }
    if (api === '/tags') {
        const counts = {};
        state.videos.forEach((v) => v.tags.forEach((t) => { counts[t] = (counts[t] || 0) + 1; }));
        return send(res, 200, {data: Object.entries(counts).map(([name, video_count]) => ({name, video_count}))});
    }
    if (api === '/savings') {
        return send(res, 200, {data: {traffic_available: true, compression: {optimized_videos: state.videos.length, saved_percent: 66.6, saved_bytes: 7000000, total_bytes: 2300000},
            range: {bandwidth_saved: 10400000}, all_time: {bandwidth_saved: 39400000}}});
    }
    if (api === '/subtitle-languages') {
        if (req.method === 'POST') { state.subtitleLanguages.push({code: body.code, label: body.label || body.code, video_count: 0}); return send(res, 201, {data: state.subtitleLanguages.at(-1)}); }
        return send(res, 200, {data: state.subtitleLanguages});
    }

    return send(res, 404, {message: 'Unknown fake API route ' + req.method + ' ' + p});
}

reset();
http.createServer((req, res) => {
    handle(req, res).catch((e) => send(res, 500, {message: String(e && e.stack || e)}));
}).listen(PORT, '0.0.0.0', () => {
    console.log('Fake VideoOptimizer API on :' + PORT + ' (public base ' + PUBLIC_BASE + ')');
});
