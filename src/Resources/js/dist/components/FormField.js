"use strict";

require("core-js/modules/es.object.define-property.js");
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports["default"] = FormField;
require("core-js/modules/es.array.filter.js");
require("core-js/modules/es.array.join.js");
require("core-js/modules/es.object.to-string.js");
var _react = _interopRequireDefault(require("react"));
function _interopRequireDefault(e) { return e && e.__esModule ? e : { "default": e }; }
// A labelled form row for Sulu's input components: the label is associated with the control, the help text and the
// inline problem are linked with `aria-describedby` on the group (native inputs get it from the caller).
function FormField(_ref) {
  var id = _ref.id,
    label = _ref.label,
    help = _ref.help,
    error = _ref.error,
    group = _ref.group,
    children = _ref.children;
  var describedBy = [help ? id + '-help' : null, error ? id + '-error' : null].filter(Boolean).join(' ') || undefined;
  return /*#__PURE__*/_react["default"].createElement("div", {
    className: "vo-formfield"
  }, group ? /*#__PURE__*/_react["default"].createElement("span", {
    className: "vo-label",
    id: id + '-label'
  }, label) : /*#__PURE__*/_react["default"].createElement("label", {
    className: "vo-label",
    htmlFor: id
  }, label), group ? /*#__PURE__*/_react["default"].createElement("div", {
    role: "group",
    "aria-labelledby": id + '-label',
    "aria-describedby": describedBy
  }, children) : children, help && /*#__PURE__*/_react["default"].createElement("div", {
    className: "vo-hint vo-hint--field",
    id: id + '-help'
  }, help), error && /*#__PURE__*/_react["default"].createElement("div", {
    className: "vo-field-error",
    id: id + '-error'
  }, error));
}