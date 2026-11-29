"use strict";

require("core-js/modules/es.object.define-property.js");
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports["default"] = ApiNotice;
var _react = _interopRequireDefault(require("react"));
var _components = require("sulu-admin-bundle/components");
var _Hint = _interopRequireDefault(require("sulu-admin-bundle/components/Hint"));
var _utils = require("sulu-admin-bundle/utils");
var _permissions = require("../services/permissions");
function _interopRequireDefault(e) { return e && e.__esModule ? e : { "default": e }; }
// The single error state of a view that cannot talk to the API: the reason, a link to the settings (where the token
// lives) and a retry. Views show it instead of "no videos yet" or "new library" so the page never contradicts itself.
function ApiNotice(_ref) {
  var message = _ref.message,
    onRetry = _ref.onRetry,
    onOpenSettings = _ref.onOpenSettings;
  return /*#__PURE__*/_react["default"].createElement("div", {
    className: "vo-empty vo-api-notice",
    role: "group",
    "aria-label": (0, _utils.translate)('scale_videooptimizer.load_failed')
  }, /*#__PURE__*/_react["default"].createElement(_Hint["default"], {
    icon: "su-exclamation-triangle",
    title: (0, _utils.translate)('scale_videooptimizer.load_failed')
  }), message && /*#__PURE__*/_react["default"].createElement("p", null, message), /*#__PURE__*/_react["default"].createElement("div", {
    className: "vo-actions vo-actions--center"
  }, onOpenSettings && (0, _permissions.can)('settings', 'view') && /*#__PURE__*/_react["default"].createElement(_components.Button, {
    skin: "primary",
    onClick: onOpenSettings
  }, (0, _utils.translate)('scale_videooptimizer.open_settings')), /*#__PURE__*/_react["default"].createElement(_components.Button, {
    skin: "secondary",
    onClick: onRetry
  }, (0, _utils.translate)('scale_videooptimizer.retry'))));
}