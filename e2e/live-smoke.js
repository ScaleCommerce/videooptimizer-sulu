#!/usr/bin/env node
// Live smoke against the real VideoOptimizer API (read: https://api.videooptimizer.eu/): creates a temporary
// "Plugin QA <date> sulu e2e" library, uploads a tiny video through the presigned multipart flow, waits until it is
// ready and deletes the library again (also when something fails). Needs VO_E2E_TOKEN (an API token with library
// and video permissions); without it the script exits without doing anything.
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const TOKEN = process.env.VO_E2E_TOKEN;
const BASE = (process.env.VO_E2E_API || 'https://api.videooptimizer.eu/api/v1').replace(/\/$/, '');

async function api(method, route, body) {
    const response = await fetch(BASE + route, {
        method,
        headers: {Authorization: 'Bearer ' + TOKEN, Accept: 'application/json', ...(body ? {'Content-Type': 'application/json'} : {})},
        body: body ? JSON.stringify(body) : undefined,
    });
    const text = await response.text();
    if (!response.ok) {
        throw new Error(method + ' ' + route + ' -> ' + response.status + ' ' + text.slice(0, 300));
    }

    return text ? JSON.parse(text) : {};
}

async function main() {
    if (!TOKEN) {
        console.log('VO_E2E_TOKEN is not set: skipped.');
        return;
    }
    const file = fs.readFileSync(path.join(__dirname, 'fake-api', 'media', 'live-360p.mp4'));
    // Leftovers of runs that were killed before their cleanup: "Plugin QA … sulu e2e" libraries older than an hour.
    const leftovers = (await api('GET', '/libraries?limit=100')).data || [];
    for (const old of leftovers) {
        if (/^Plugin QA .* sulu e2e$/.test(old.name || '') && Date.now() - Date.parse(old.created_at || 0) > 60 * 60 * 1000) {
            await api('DELETE', '/libraries/' + old.id).then(() => console.log('Deleted leftover', old.name), (e) => console.error('Leftover cleanup failed:', e.message));
        }
    }
    // The source is 360p and the API never upscales: the library must offer a rung at or below it, so use the lowest one.
    const encodings = await api('GET', '/encodings');
    const lowest = ((encodings.resolutions || []).find((r) => r.available !== false) || {}).key || '360p';
    const name = 'Plugin QA ' + new Date().toISOString().slice(0, 10) + ' sulu e2e';
    const library = (await api('POST', '/libraries', {name, codec: 'h264', resolutions: lowest})).data;
    console.log('Library', library.id, name);
    try {
        const upload = (await api('POST', '/videos/upload/initiate', {libraryId: library.id, filename: 'e2e.mp4', contentType: 'video/mp4', fileSize: file.length})).data;
        const parts = [];
        for (const part of upload.parts) {
            const start = (part.partNumber - 1) * upload.partSize;
            const response = await fetch(part.url, {method: 'PUT', body: file.subarray(start, start + upload.partSize)});
            if (!response.ok) { throw new Error('part ' + part.partNumber + ' -> ' + response.status); }
            parts.push({partNumber: part.partNumber, etag: response.headers.get('etag')});
        }
        await api('POST', '/videos/upload/complete', {libraryId: library.id, uuid: upload.uuid, key: upload.key, uploadId: upload.uploadId, title: 'e2e.mp4', parts});
        const deadline = Date.now() + 10 * 60 * 1000;
        for (;;) {
            const video = (await api('GET', '/videos/' + upload.uuid)).data;
            if (video.status === 'ready') { console.log('Video ready', upload.uuid); break; }
            if (video.status === 'failed' || Date.now() > deadline) { throw new Error('Video ' + video.status + ' / timeout'); }
            await new Promise((resolve) => setTimeout(resolve, 5000));
        }
        const embed = (await api('GET', '/embed/' + upload.uuid)).data;
        if (!embed.sources || embed.sources.length === 0) { throw new Error('No playable sources'); }
    } finally {
        await api('DELETE', '/libraries/' + library.id).then(() => console.log('Library deleted'), (e) => console.error('Cleanup failed:', e.message));
    }
}

main().catch((e) => { console.error(e); process.exit(1); });
