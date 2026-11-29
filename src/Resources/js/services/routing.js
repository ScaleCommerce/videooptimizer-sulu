// @flow
// Runs a route change as a history *replace*: used when the URL named something that does not exist (any more) and is
// corrected, so the browser's back button does not return to the invalid address (and bounce again).
export function replaceRoute(router: ?Object, change: () => void) {
    if (router) {
        router.redirectFlag = true;
    }
    change();
    // A change that did not alter the URL leaves the flag set: do not let it turn the next real navigation into a replace.
    if (router) {
        Promise.resolve().then(() => { router.redirectFlag = false; });
    }
}
