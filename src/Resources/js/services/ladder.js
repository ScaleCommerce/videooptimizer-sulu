// @flow
// Codec and resolution lists of a library. A PATCH replaces a list as a whole, and the API deletes the
// renditions of every option missing from it from all videos of the library at once.

export const GROUPS = {codecs: 'codec', resolutions: 'resolutions'};

export function splitKeys(value: ?string): Array<string> {
    return (value || '').split(',').map((key) => key.trim()).filter(Boolean);
}

// Joins in the catalog order; keys the catalog does not know are appended.
export function joinKeys(options: ?Array<Object>, keys: Array<string>): string {
    const order = (options || []).map((option) => option.key);

    return [...order.filter((key) => keys.includes(key)), ...keys.filter((key) => !order.includes(key))].join(',');
}

// The options a library has. Without stored resolutions the API encodes all of them.
export function storedKeys(library: Object, group: string, catalog: Object): Array<string> {
    const stored = splitKeys(library[GROUPS[group]]);
    if (group === 'resolutions' && stored.length === 0) {
        return (catalog.resolutions || []).map((option) => option.key);
    }

    return stored;
}

export function sameKeys(a: Array<string>, b: Array<string>): boolean {
    return a.every((key) => b.includes(key)) && b.every((key) => a.includes(key));
}

// What somebody else added or removed since the form was loaded stays, the user's own changes win.
export function mergeKeys(loaded: Array<string>, fresh: Array<string>, selected: Array<string>): Array<string> {
    return [
        ...fresh.filter((key) => !loaded.includes(key) || selected.includes(key)),
        ...selected.filter((key) => !loaded.includes(key) && !fresh.includes(key)),
    ];
}

function labelOf(catalog: Object, group: string, key: string): string {
    const option = (catalog[group] || []).find((o) => o.key === key);

    return (option && option.label) || key;
}

// The library's own list decides what the plan includes; without it the organization-wide flag.
function isIncluded(library: Object, catalog: Object, key: string): boolean {
    const allowed = library.available_resolutions;
    if (Array.isArray(allowed) && allowed.length) {
        return allowed.includes(key);
    }
    const option = (catalog.resolutions || []).find((o) => o.key === key);

    return !option || !!option.available;
}

// loaded/selected: {codecs, resolutions} as loaded into and as shown by the form; fresh: the library as stored now.
// Returns {error: 'empty' | 'unreadable'}, {error: 'locked', options, keys, stored} or
// {payload, removed, narrowsAll, keys, stored}.
export function planLadder({loaded, selected, fresh, catalog}: Object): Object {
    const plan = {payload: {}, removed: [], narrowsAll: false, keys: {}, stored: {}};
    const groups = Object.keys(GROUPS);
    for (let i = 0; i < groups.length; i++) {
        const group = groups[i];
        const stored = storedKeys(fresh, group, catalog);
        plan.stored[group] = stored;
        if (sameKeys(loaded[group], selected[group])) {
            plan.keys[group] = stored;
            continue;
        }
        // "All resolutions" cannot be compared without knowing which ones there are.
        if (group === 'resolutions' && stored.length === 0) {
            return {error: 'unreadable'};
        }
        const keys = mergeKeys(loaded[group], stored, selected[group]);
        if (keys.length === 0) {
            return {error: 'empty'};
        }
        plan.keys[group] = keys;
        if (!sameKeys(keys, stored)) {
            plan.payload[GROUPS[group]] = joinKeys(catalog[group], keys);
            plan.removed.push(...stored.filter((key) => !keys.includes(key)).map((key) => labelOf(catalog, group, key)));
        }
    }

    // Without a stored list nothing counts as stored: the API refuses every option the plan does not include,
    // and narrowing deletes whatever is not listed, also resolutions the catalog no longer offers.
    if (plan.payload.resolutions !== undefined && splitKeys(fresh.resolutions).length === 0) {
        const locked = plan.keys.resolutions.filter((key) => !isIncluded(fresh, catalog, key));
        if (locked.length) {
            return {
                error: 'locked',
                options: locked.map((key) => labelOf(catalog, 'resolutions', key)),
                keys: plan.keys,
                stored: plan.stored,
            };
        }
        plan.narrowsAll = true;
    }

    return plan;
}
