"use strict";

require("core-js/modules/es.object.define-property.js");
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.replaceRoute = replaceRoute;
require("core-js/modules/es.object.to-string.js");
require("core-js/modules/es.promise.js");
// Runs a route change as a history *replace*: used when the URL named something that does not exist (any more) and is
// corrected, so the browser's back button does not return to the invalid address (and bounce again).
function replaceRoute(router, change) {
  if (router) {
    router.redirectFlag = true;
  }
  change();
  // A change that did not alter the URL leaves the flag set: do not let it turn the next real navigation into a replace.
  if (router) {
    Promise.resolve().then(function () {
      router.redirectFlag = false;
    });
  }
}