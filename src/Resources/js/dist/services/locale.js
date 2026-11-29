"use strict";

require("core-js/modules/es.object.define-property.js");
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.userLocale = userLocale;
var _stores = require("sulu-admin-bundle/stores");
// The Sulu user's interface language (e.g. "de") for number and date formatting; undefined = the browser's.
function userLocale() {
  var user = _stores.userStore.user;
  return user && typeof user.locale === 'string' && user.locale ? user.locale : undefined;
}