"use strict";

function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
require("core-js/modules/es.symbol.js");
require("core-js/modules/es.symbol.description.js");
require("core-js/modules/es.symbol.iterator.js");
require("core-js/modules/es.symbol.to-primitive.js");
require("core-js/modules/es.array.iterator.js");
require("core-js/modules/es.date.to-primitive.js");
require("core-js/modules/es.number.constructor.js");
require("core-js/modules/es.object.create.js");
require("core-js/modules/es.object.define-property.js");
require("core-js/modules/es.object.get-prototype-of.js");
require("core-js/modules/es.object.to-string.js");
require("core-js/modules/es.reflect.construct.js");
require("core-js/modules/es.string.iterator.js");
require("core-js/modules/web.dom-collections.iterator.js");
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports["default"] = void 0;
require("core-js/modules/es.array.concat.js");
require("core-js/modules/es.function.bind.js");
require("core-js/modules/es.object.set-prototype-of.js");
require("core-js/modules/web.timers.js");
var _react = _interopRequireDefault(require("react"));
var _Snackbar = _interopRequireDefault(require("sulu-admin-bundle/components/Snackbar"));
function _interopRequireDefault(e) { return e && e.__esModule ? e : { "default": e }; }
function _classCallCheck(a, n) { if (!(a instanceof n)) throw new TypeError("Cannot call a class as a function"); }
function _defineProperties(e, r) { for (var t = 0; t < r.length; t++) { var o = r[t]; o.enumerable = o.enumerable || !1, o.configurable = !0, "value" in o && (o.writable = !0), Object.defineProperty(e, _toPropertyKey(o.key), o); } }
function _createClass(e, r, t) { return r && _defineProperties(e.prototype, r), t && _defineProperties(e, t), Object.defineProperty(e, "prototype", { writable: !1 }), e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == _typeof(i) ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != _typeof(t) || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r || "default"); if ("object" != _typeof(i)) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
function _callSuper(t, o, e) { return o = _getPrototypeOf(o), _possibleConstructorReturn(t, _isNativeReflectConstruct() ? Reflect.construct(o, e || [], _getPrototypeOf(t).constructor) : o.apply(t, e)); }
function _possibleConstructorReturn(t, e) { if (e && ("object" == _typeof(e) || "function" == typeof e)) return e; if (void 0 !== e) throw new TypeError("Derived constructors may only return object or undefined"); return _assertThisInitialized(t); }
function _assertThisInitialized(e) { if (void 0 === e) throw new ReferenceError("this hasn't been initialised - super() hasn't been called"); return e; }
function _isNativeReflectConstruct() { try { var t = !Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function () {})); } catch (t) {} return (_isNativeReflectConstruct = function _isNativeReflectConstruct() { return !!t; })(); }
function _getPrototypeOf(t) { return _getPrototypeOf = Object.setPrototypeOf ? Object.getPrototypeOf.bind() : function (t) { return t.__proto__ || Object.getPrototypeOf(t); }, _getPrototypeOf(t); }
function _inherits(t, e) { if ("function" != typeof e && null !== e) throw new TypeError("Super expression must either be null or a function"); t.prototype = Object.create(e && e.prototype, { constructor: { value: t, writable: !0, configurable: !0 } }), Object.defineProperty(t, "prototype", { writable: !1 }), e && _setPrototypeOf(t, e); }
function _setPrototypeOf(t, e) { return _setPrototypeOf = Object.setPrototypeOf ? Object.setPrototypeOf.bind() : function (t, e) { return t.__proto__ = e, t; }, _setPrototypeOf(t, e); }
var SUCCESS_VISIBLE_MS = 6000;

// Success/error feedback at the top of a view (sticky, so it is never below the fold of a long page) in Sulu's
// own Snackbar. Two live regions stay mounted and empty (alert for errors, status for the rest) and the message
// is inserted into them afterwards, so screen readers announce it. The messages are plain strings: a re-render
// with the same text does not restart the dismiss timer.
var Feedback = exports["default"] = /*#__PURE__*/function (_React$Component) {
  function Feedback() {
    var _this;
    _classCallCheck(this, Feedback);
    for (var _len = arguments.length, args = new Array(_len), _key = 0; _key < _len; _key++) {
      args[_key] = arguments[_key];
    }
    _this = _callSuper(this, Feedback, [].concat(args));
    _this.timer = null;
    return _this;
  }
  _inherits(Feedback, _React$Component);
  return _createClass(Feedback, [{
    key: "componentDidMount",
    value: function componentDidMount() {
      this.schedule();
    }
  }, {
    key: "componentDidUpdate",
    value: function componentDidUpdate(prevProps) {
      if (prevProps.error !== this.props.error || prevProps.success !== this.props.success || prevProps.info !== this.props.info) {
        this.schedule();
      }
    }
  }, {
    key: "componentWillUnmount",
    value: function componentWillUnmount() {
      this.clearTimer();
    }
  }, {
    key: "schedule",
    value: function schedule() {
      this.clearTimer();
      if (!this.props.error && !this.props.info && this.props.success) {
        this.timer = setTimeout(this.props.onClose, SUCCESS_VISIBLE_MS);
      }
    }
  }, {
    key: "clearTimer",
    value: function clearTimer() {
      if (this.timer) {
        clearTimeout(this.timer);
        this.timer = null;
      }
    }
  }, {
    key: "render",
    value: function render() {
      var _this$props = this.props,
        error = _this$props.error,
        success = _this$props.success,
        info = _this$props.info,
        onClose = _this$props.onClose;
      return /*#__PURE__*/_react["default"].createElement("div", {
        className: "vo-feedback"
      }, /*#__PURE__*/_react["default"].createElement("div", {
        role: "alert"
      }, error && /*#__PURE__*/_react["default"].createElement(_Snackbar["default"], {
        message: error,
        type: "error",
        onCloseClick: onClose
      })), /*#__PURE__*/_react["default"].createElement("div", {
        role: "status"
      }, !error && info && /*#__PURE__*/_react["default"].createElement(_Snackbar["default"], {
        message: info,
        type: "info",
        onCloseClick: onClose
      }), !error && !info && success && /*#__PURE__*/_react["default"].createElement(_Snackbar["default"], {
        message: success,
        type: "success",
        onCloseClick: onClose
      })));
    }
  }]);
}(_react["default"].Component);