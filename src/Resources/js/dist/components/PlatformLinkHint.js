"use strict";

require("core-js/modules/es.object.define-property.js");
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports["default"] = PlatformLinkHint;
var _react = _interopRequireDefault(require("react"));
var _utils = require("sulu-admin-bundle/utils");
var _api = require("../services/api");
function _interopRequireDefault(e) { return e && e.__esModule ? e : { "default": e }; }
// Info hint below the URL import field while the URL is a video platform page (YouTube), which cannot be imported.
function PlatformLinkHint(_ref) {
  var url = _ref.url;
  if (!(0, _api.isVideoPlatformUrl)(url)) {
    return null;
  }
  return /*#__PURE__*/_react["default"].createElement("div", {
    className: "vo-info",
    role: "note"
  }, (0, _utils.translate)('scale_videooptimizer.ingest_platform_link'));
}