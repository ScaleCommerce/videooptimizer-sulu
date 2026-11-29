"use strict";

function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
require("core-js/modules/es.symbol.js");
require("core-js/modules/es.symbol.description.js");
require("core-js/modules/es.symbol.iterator.js");
require("core-js/modules/es.symbol.to-primitive.js");
require("core-js/modules/es.array.for-each.js");
require("core-js/modules/es.array.from.js");
require("core-js/modules/es.array.is-array.js");
require("core-js/modules/es.array.iterator.js");
require("core-js/modules/es.array.reduce.js");
require("core-js/modules/es.array.reverse.js");
require("core-js/modules/es.date.to-primitive.js");
require("core-js/modules/es.function.bind.js");
require("core-js/modules/es.number.constructor.js");
require("core-js/modules/es.object.create.js");
require("core-js/modules/es.object.define-properties.js");
require("core-js/modules/es.object.define-property.js");
require("core-js/modules/es.object.get-own-property-descriptor.js");
require("core-js/modules/es.object.get-own-property-descriptors.js");
require("core-js/modules/es.object.get-prototype-of.js");
require("core-js/modules/es.object.keys.js");
require("core-js/modules/es.object.set-prototype-of.js");
require("core-js/modules/es.reflect.construct.js");
require("core-js/modules/es.regexp.exec.js");
require("core-js/modules/es.regexp.test.js");
require("core-js/modules/es.regexp.to-string.js");
require("core-js/modules/es.string.iterator.js");
require("core-js/modules/esnext.iterator.for-each.js");
require("core-js/modules/esnext.iterator.reduce.js");
require("core-js/modules/web.dom-collections.for-each.js");
require("core-js/modules/web.dom-collections.iterator.js");
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports["default"] = void 0;
require("core-js/modules/es.array.concat.js");
require("core-js/modules/es.array.filter.js");
require("core-js/modules/es.array.join.js");
require("core-js/modules/es.array.map.js");
require("core-js/modules/es.array.slice.js");
require("core-js/modules/es.array.some.js");
require("core-js/modules/es.date.to-string.js");
require("core-js/modules/es.function.name.js");
require("core-js/modules/es.number.is-nan.js");
require("core-js/modules/es.object.to-string.js");
require("core-js/modules/es.parse-int.js");
require("core-js/modules/es.promise.js");
require("core-js/modules/es.string.pad-start.js");
require("core-js/modules/es.string.trim.js");
require("core-js/modules/esnext.iterator.constructor.js");
require("core-js/modules/esnext.iterator.filter.js");
require("core-js/modules/esnext.iterator.map.js");
require("core-js/modules/esnext.iterator.some.js");
var _react = _interopRequireDefault(require("react"));
var _mobxReact = require("mobx-react");
var _mobx = require("mobx");
var _components = require("sulu-admin-bundle/components");
var _utils = require("sulu-admin-bundle/utils");
var _stores = require("sulu-admin-bundle/stores");
var _VideoSubtitles = _interopRequireDefault(require("./VideoSubtitles"));
var _Feedback = _interopRequireDefault(require("./Feedback"));
var _FormField = _interopRequireDefault(require("./FormField"));
var _SingleMediaSelectionOverlay = _interopRequireDefault(require("sulu-media-bundle/containers/SingleMediaSelectionOverlay"));
var _api = require("../services/api");
var _permissions = require("../services/permissions");
var _locale = require("../services/locale");
var _videoMeta = require("../services/videoMeta");
var _class, _class2, _descriptor, _descriptor2, _descriptor3, _descriptor4, _descriptor5, _descriptor6, _descriptor7, _descriptor8, _descriptor9, _descriptor0, _descriptor1, _descriptor10, _descriptor11, _descriptor12, _descriptor13, _descriptor14, _descriptor15, _descriptor16, _descriptor17, _descriptor18, _descriptor19, _descriptor20, _descriptor21, _descriptor22, _descriptor23, _descriptor24, _descriptor25, _descriptor26, _descriptor27, _descriptor28, _descriptor29, _descriptor30, _descriptor31, _descriptor32, _descriptor33, _descriptor34, _descriptor35, _descriptor36;
function _interopRequireDefault(e) { return e && e.__esModule ? e : { "default": e }; }
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), !0).forEach(function (r) { _defineProperty(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: !0, configurable: !0, writable: !0 }) : e[r] = t, e; }
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t["return"] && (u = t["return"](), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }
function _initializerDefineProperty(e, i, r, l) { r && Object.defineProperty(e, i, { enumerable: r.enumerable, configurable: r.configurable, writable: r.writable, value: r.initializer ? r.initializer.call(l) : void 0 }); }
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
function _applyDecoratedDescriptor(i, e, r, n, l) { var a = {}; return Object.keys(n).forEach(function (i) { a[i] = n[i]; }), a.enumerable = !!a.enumerable, a.configurable = !!a.configurable, ("value" in a || a.initializer) && (a.writable = !0), a = r.slice().reverse().reduce(function (r, n) { return n(i, e, r) || r; }, a), l && void 0 !== a.initializer && (a.value = a.initializer ? a.initializer.call(l) : void 0, a.initializer = void 0), void 0 === a.initializer ? (Object.defineProperty(i, e, a), null) : a; }
function _initializerWarningHelper(r, e) { throw Error("Decorating class property failed. Please ensure that transform-class-properties is enabled and runs after the decorators transform."); }
// Poster processing takes seconds; stop polling after ~3 minutes.
var POSTER_POLL_ATTEMPTS = 60;

// Formats a duration in seconds as m:ss (e.g. 83 -> "1:23").
function formatDuration(seconds) {
  var total = Math.max(0, Math.round(seconds));
  return Math.floor(total / 60) + ':' + String(total % 60).padStart(2, '0');
}

// Formats an ISO timestamp as a localized date, or '' when unparseable.
function formatDate(iso) {
  var date = new Date(iso);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString((0, _locale.userLocale)());
}
var VideoDetail = (0, _mobxReact.observer)(_class = (_class2 = /*#__PURE__*/function (_React$Component) {
  function VideoDetail() {
    var _this;
    _classCallCheck(this, VideoDetail);
    for (var _len = arguments.length, args = new Array(_len), _key = 0; _key < _len; _key++) {
      args[_key] = arguments[_key];
    }
    _this = _callSuper(this, VideoDetail, [].concat(args));
    _initializerDefineProperty(_this, "video", _descriptor, _this);
    _initializerDefineProperty(_this, "thumbnails", _descriptor2, _this);
    _initializerDefineProperty(_this, "title", _descriptor3, _this);
    _initializerDefineProperty(_this, "options", _descriptor4, _this);
    _initializerDefineProperty(_this, "tagsText", _descriptor5, _this);
    _initializerDefineProperty(_this, "knownTags", _descriptor6, _this);
    _initializerDefineProperty(_this, "metadata", _descriptor7, _this);
    _initializerDefineProperty(_this, "busy", _descriptor8, _this);
    // null | 'save' | 'thumb' | 'poster' | 'delete'
    _initializerDefineProperty(_this, "status", _descriptor9, _this);
    _initializerDefineProperty(_this, "error", _descriptor0, _this);
    _initializerDefineProperty(_this, "success", _descriptor1, _this);
    _initializerDefineProperty(_this, "confirmDelete", _descriptor10, _this);
    _initializerDefineProperty(_this, "mediaOverlayOpen", _descriptor11, _this);
    _initializerDefineProperty(_this, "playing", _descriptor12, _this);
    _initializerDefineProperty(_this, "tab", _descriptor13, _this);
    // Locale for Sulu's media selection overlay: use the form's locale when embedded in a field,
    // otherwise fall back to the user's current content locale (standalone videos view).
    _this.mediaLocale = _this.props.locale || _mobx.observable.box(_stores.userStore.contentLocale);
    // Plain (non-observable) flag — guards async continuations after unmount, no @action needed.
    _this._unmounted = false;
    _this.disposeMessages = null;
    _initializerDefineProperty(_this, "play", _descriptor14, _this);
    // Messages of the subtitle section: shown in the same top feedback region as everything else.
    _initializerDefineProperty(_this, "handleSubtitleMessage", _descriptor15, _this);
    _initializerDefineProperty(_this, "clearFeedback", _descriptor16, _this);
    _initializerDefineProperty(_this, "refresh", _descriptor17, _this);
    _initializerDefineProperty(_this, "handleTitleChange", _descriptor18, _this);
    _initializerDefineProperty(_this, "setTab", _descriptor19, _this);
    // Adds a known tag to the tag field (a suggestion button).
    _initializerDefineProperty(_this, "addTag", _descriptor20, _this);
    _initializerDefineProperty(_this, "setOption", _descriptor21, _this);
    _initializerDefineProperty(_this, "handleTagsChange", _descriptor22, _this);
    _initializerDefineProperty(_this, "handleMetadataChange", _descriptor23, _this);
    _initializerDefineProperty(_this, "addMetadataRow", _descriptor24, _this);
    _initializerDefineProperty(_this, "removeMetadataRow", _descriptor25, _this);
    _initializerDefineProperty(_this, "save", _descriptor26, _this);
    _initializerDefineProperty(_this, "pickThumbnail", _descriptor27, _this);
    // Re-activates the already-uploaded custom poster (source='custom') so the editor can switch
    // back to it after picking a generated thumbnail — without re-uploading.
    _initializerDefineProperty(_this, "pickCustomPoster", _descriptor28, _this);
    _this.handlePosterFile = function (file) {
      if (!file) {
        return;
      }
      var type = (0, _api.posterContentType)(file.type, {
        name: file.name
      });
      if (!type) {
        (0, _mobx.action)(function () {
          _this.error = (0, _utils.translate)('scale_videooptimizer.poster_unsupported_type');
        })();
        return;
      }
      _this.uploadPosterBlob(type === file.type ? file : new Blob([file], {
        type: type
      }));
    };
    _initializerDefineProperty(_this, "openMediaOverlay", _descriptor29, _this);
    _initializerDefineProperty(_this, "closeMediaOverlay", _descriptor30, _this);
    // Picks an image from the Sulu media library and uploads it as the custom poster: the browser
    // fetches the (same-origin) media file and feeds it through the presigned poster pipeline.
    _initializerDefineProperty(_this, "handleMediaSelect", _descriptor31, _this);
    // Runs the presigned custom-poster pipeline for any File/Blob; the API activates it once processed.
    _initializerDefineProperty(_this, "uploadPosterBlob", _descriptor32, _this);
    _initializerDefineProperty(_this, "removeCustomPoster", _descriptor33, _this);
    _initializerDefineProperty(_this, "askDelete", _descriptor34, _this);
    _initializerDefineProperty(_this, "cancelDelete", _descriptor35, _this);
    _initializerDefineProperty(_this, "doDelete", _descriptor36, _this);
    return _this;
  }
  _inherits(VideoDetail, _React$Component);
  return _createClass(VideoDetail, [{
    key: "componentDidMount",
    value: function componentDidMount() {
      var _this2 = this;
      // Inside a view with its own feedback bar (Videos) the messages go there: one bar per view.
      if (this.props.onMessage) {
        this.disposeMessages = (0, _mobx.reaction)(function () {
          return [_this2.error, _this2.success];
        }, function (_ref) {
          var _ref2 = _slicedToArray(_ref, 2),
            error = _ref2[0],
            success = _ref2[1];
          var message = error ? {
            type: 'error',
            text: error
          } : success ? {
            type: 'success',
            text: success
          } : null;
          if (_this2.props.onMessage) {
            _this2.props.onMessage(message);
          }
        });
      }
      this.loadThumbnails();
      // Existing tags are only suggestions: a failed lookup must not get in the editor's way.
      (0, _api.getTags)().then((0, _mobx.action)(function (tags) {
        if (!_this2._unmounted) {
          _this2.knownTags = tags;
        }
      }))["catch"](function () {});
    }
  }, {
    key: "componentWillUnmount",
    value: function componentWillUnmount() {
      this._unmounted = true;
      if (this.disposeMessages) {
        this.disposeMessages();
      }
    }
  }, {
    key: "loadThumbnails",
    value: function loadThumbnails() {
      var _this3 = this;
      (0, _api.getThumbnails)(this.video.uuid).then((0, _mobx.action)(function (thumbnails) {
        if (_this3._unmounted) {
          return;
        }
        _this3.thumbnails = thumbnails;
      }))["catch"]((0, _mobx.action)(function (e) {
        if (_this3._unmounted) {
          return;
        }
        _this3.error = e.message || String(e);
      }));
    }
  }, {
    key: "hasProblems",
    get:
    // The tags or metadata are not valid (the toolbar's Save waits until they are).
    function get() {
      return !!((0, _videoMeta.validateTags)((0, _videoMeta.parseTags)(this.tagsText)) || (0, _videoMeta.validateMetadata)(this.metadata));
    }
  }, {
    key: "renderPlayer",
    value:
    // Shows the video's current poster with a play button; clicking embeds the actual VideoOptimizer
    // player. The poster is our own cache-busted <img>, so switching a thumbnail/poster is reflected
    // here immediately — unlike the embed iframe, which keeps the CDN-cached poster until played.
    // Sized to the video's own aspect ratio (so portrait reels are not letterboxed).
    function renderPlayer() {
      var parts = (typeof this.video.resolution === 'string' ? this.video.resolution : '').split('x');
      var width = parseInt(parts[0], 10);
      var height = parseInt(parts[1], 10);
      var ratio = width > 0 && height > 0 ? [width, height] : [16, 9];
      var maxWidth = Math.min(640, Math.round(400 * ratio[0] / ratio[1]));
      var poster = (0, _api.posterFor)(this.video);
      return /*#__PURE__*/_react["default"].createElement("div", {
        className: "vo-detail__player",
        style: {
          aspectRatio: ratio[0] + ' / ' + ratio[1],
          maxWidth: maxWidth + 'px'
        }
      }, this.playing ? /*#__PURE__*/_react["default"].createElement("iframe", {
        src: (this.video.embed_url || 'https://player.videooptimizer.eu/embed/' + this.video.uuid) + '?autoplay=1',
        title: this.video.title || 'Video',
        allow: "autoplay; fullscreen; picture-in-picture",
        allowFullScreen: true
      }) : /*#__PURE__*/_react["default"].createElement("button", {
        type: "button",
        className: "vo-detail__play",
        onClick: this.play,
        "aria-label": (0, _utils.translate)('scale_videooptimizer.play_video')
      }, poster ? /*#__PURE__*/_react["default"].createElement("img", {
        src: (0, _api.bustCache)(poster),
        alt: ""
      }) : /*#__PURE__*/_react["default"].createElement("span", {
        className: "vo-video-ph"
      }, "\u25B6"), /*#__PURE__*/_react["default"].createElement("span", {
        className: "vo-detail__play-icon",
        "aria-hidden": "true"
      }, "\u25B6")));
    }

    // Read-only facts about the video (dimensions, duration, status, views, created date).
  }, {
    key: "renderMeta",
    value: function renderMeta() {
      var v = this.video;
      var rows = [];
      if (v.resolution) {
        rows.push([(0, _utils.translate)('scale_videooptimizer.dimensions'), v.resolution]);
      }
      if (typeof v.duration === 'number') {
        rows.push([(0, _utils.translate)('scale_videooptimizer.duration'), formatDuration(v.duration)]);
      }
      if (v.status) {
        rows.push([(0, _utils.translate)('scale_videooptimizer.status'), (0, _utils.translate)('scale_videooptimizer.status_' + v.status)]);
      }
      if (v.status === 'failed' && typeof v.error === 'string' && v.error.trim()) {
        rows.push([(0, _utils.translate)('scale_videooptimizer.failure_reason'), v.error.trim()]);
      }
      if (typeof v.views === 'number') {
        rows.push([(0, _utils.translate)('scale_videooptimizer.views'), new Intl.NumberFormat((0, _locale.userLocale)()).format(v.views)]);
      }
      if (v.created_at) {
        rows.push([(0, _utils.translate)('scale_videooptimizer.created'), formatDate(v.created_at)]);
      }
      if (rows.length === 0) {
        return null;
      }
      return /*#__PURE__*/_react["default"].createElement("dl", {
        className: "vo-meta"
      }, rows.map(function (_ref3) {
        var _ref4 = _slicedToArray(_ref3, 2),
          label = _ref4[0],
          value = _ref4[1];
        return /*#__PURE__*/_react["default"].createElement("div", {
          key: label,
          className: "vo-meta__row"
        }, /*#__PURE__*/_react["default"].createElement("dt", null, label), /*#__PURE__*/_react["default"].createElement("dd", null, value));
      }));
    }
  }, {
    key: "renderPosterTab",
    value: function renderPosterTab(canEdit) {
      var _this4 = this;
      var source = this.video.poster && this.video.poster.source;
      var customStatus = this.video.poster && this.video.poster.custom_status;
      var customUrl = this.video.poster && this.video.poster.custom_url;
      var hasCustomPoster = customStatus === 'ready' && !!customUrl;
      return /*#__PURE__*/_react["default"].createElement("div", {
        className: "vo-tabpanel"
      }, /*#__PURE__*/_react["default"].createElement("span", {
        className: "vo-label",
        id: "vo-thumbnails-label"
      }, (0, _utils.translate)('scale_videooptimizer.thumbnails')), /*#__PURE__*/_react["default"].createElement("div", {
        className: "vo-thumbs",
        role: "group",
        "aria-labelledby": "vo-thumbnails-label"
      }, hasCustomPoster && /*#__PURE__*/_react["default"].createElement("button", {
        type: "button",
        className: 'vo-thumb vo-thumb--custom' + (source === 'custom' ? ' vo-thumb--active' : ''),
        disabled: this.busy === 'thumb' || !canEdit,
        "aria-pressed": source === 'custom',
        title: (0, _utils.translate)('scale_videooptimizer.poster_source_custom'),
        onClick: this.pickCustomPoster
      }, /*#__PURE__*/_react["default"].createElement("img", {
        src: (0, _api.bustCache)(customUrl),
        alt: (0, _utils.translate)('scale_videooptimizer.poster_source_custom')
      }), /*#__PURE__*/_react["default"].createElement("span", {
        className: "vo-thumb-badge"
      }, (0, _utils.translate)('scale_videooptimizer.poster_source_custom'))), this.thumbnails.map(function (t) {
        return /*#__PURE__*/_react["default"].createElement("button", {
          key: t.index,
          type: "button",
          className: "vo-thumb",
          disabled: _this4.busy === 'thumb' || !canEdit,
          onClick: function onClick() {
            return _this4.pickThumbnail(t.index);
          }
        }, /*#__PURE__*/_react["default"].createElement("img", {
          src: (0, _api.bustCache)(t.url),
          alt: (0, _utils.translate)('scale_videooptimizer.thumbnail_n', {
            number: t.index + 1
          })
        }));
      })), canEdit && /*#__PURE__*/_react["default"].createElement(_react["default"].Fragment, null, /*#__PURE__*/_react["default"].createElement("span", {
        className: "vo-label",
        id: "vo-poster-label"
      }, (0, _utils.translate)('scale_videooptimizer.custom_poster')), /*#__PURE__*/_react["default"].createElement("div", {
        className: "vo-actions vo-actions--row",
        role: "group",
        "aria-labelledby": "vo-poster-label"
      }, /*#__PURE__*/_react["default"].createElement(_components.FileUploadButton, {
        accept: "image/*",
        disabled: this.busy === 'poster',
        onUpload: this.handlePosterFile,
        icon: "su-upload"
      }, (0, _utils.translate)('scale_videooptimizer.upload_poster')), /*#__PURE__*/_react["default"].createElement(_components.Button, {
        skin: "secondary",
        onClick: this.openMediaOverlay,
        disabled: this.busy === 'poster'
      }, (0, _utils.translate)('scale_videooptimizer.choose_from_media')), hasCustomPoster && /*#__PURE__*/_react["default"].createElement(_components.Button, {
        skin: "link",
        onClick: this.removeCustomPoster
      }, (0, _utils.translate)('scale_videooptimizer.remove_custom_poster')))), this.status && /*#__PURE__*/_react["default"].createElement("div", {
        className: "vo-upload-status",
        role: "status"
      }, this.status));
    }
  }, {
    key: "renderDetailsTab",
    value: function renderDetailsTab(canEdit) {
      var _this5 = this;
      var OPTION_KEYS = ['responsive', 'autoplay', 'preload', 'loop', 'muted'];
      var problems = (0, _videoMeta.metadataRowProblems)(this.metadata);
      var tags = (0, _videoMeta.parseTags)(this.tagsText);
      var tagProblem = (0, _videoMeta.validateTags)(tags);
      var suggestions = this.knownTags.filter(function (tag) {
        return !tags.some(function (t) {
          return t.toLowerCase() === tag.name.toLowerCase();
        });
      });
      return /*#__PURE__*/_react["default"].createElement("div", {
        className: "vo-tabpanel"
      }, this.renderPlayer(), this.renderMeta(), /*#__PURE__*/_react["default"].createElement(_FormField["default"], {
        id: "vo-video-title",
        label: (0, _utils.translate)('sulu_admin.title')
      }, /*#__PURE__*/_react["default"].createElement(_components.Input, {
        id: "vo-video-title",
        value: this.title,
        onChange: this.handleTitleChange,
        disabled: !canEdit
      })), /*#__PURE__*/_react["default"].createElement(_FormField["default"], {
        id: "vo-video-tags",
        label: (0, _utils.translate)('scale_videooptimizer.tags'),
        help: (0, _utils.translate)('scale_videooptimizer.tags_help'),
        error: tagProblem ? (0, _utils.translate)(tagProblem) : null
      }, /*#__PURE__*/_react["default"].createElement(_components.Input, {
        id: "vo-video-tags",
        value: this.tagsText,
        placeholder: (0, _utils.translate)('scale_videooptimizer.tags_placeholder'),
        onChange: this.handleTagsChange,
        valid: !tagProblem,
        disabled: !canEdit
      }), canEdit && suggestions.length > 0 && /*#__PURE__*/_react["default"].createElement("div", {
        className: "vo-tag-suggestions",
        role: "group",
        "aria-label": (0, _utils.translate)('scale_videooptimizer.tags_known')
      }, suggestions.slice(0, 12).map(function (tag) {
        return /*#__PURE__*/_react["default"].createElement("button", {
          key: tag.name,
          type: "button",
          className: "vo-chip",
          onClick: function onClick() {
            return _this5.addTag(tag.name);
          }
        }, tag.name);
      }))), /*#__PURE__*/_react["default"].createElement("span", {
        className: "vo-label",
        id: "vo-options-label"
      }, (0, _utils.translate)('scale_videooptimizer.player_options')), /*#__PURE__*/_react["default"].createElement("div", {
        className: "vo-option-checks",
        role: "group",
        "aria-labelledby": "vo-options-label"
      }, OPTION_KEYS.map(function (key) {
        return /*#__PURE__*/_react["default"].createElement(_components.Checkbox, {
          key: key,
          checked: !!_this5.options[key],
          disabled: !canEdit,
          onChange: function onChange(checked) {
            return _this5.setOption(key, checked);
          }
        }, (0, _utils.translate)('scale_videooptimizer.option_' + key));
      })), /*#__PURE__*/_react["default"].createElement("span", {
        className: "vo-label",
        id: "vo-metadata-label"
      }, (0, _utils.translate)('scale_videooptimizer.metadata')), /*#__PURE__*/_react["default"].createElement("div", {
        className: "vo-metadata",
        role: "group",
        "aria-labelledby": "vo-metadata-label"
      }, this.metadata.map(function (row, index) {
        return /*#__PURE__*/_react["default"].createElement("div", {
          key: index,
          className: "vo-metadata__row"
        }, /*#__PURE__*/_react["default"].createElement(_components.Input, {
          id: 'vo-metadata-key-' + index,
          value: row.key,
          placeholder: (0, _utils.translate)('scale_videooptimizer.metadata_key'),
          valid: !problems[index],
          disabled: !canEdit,
          onChange: function onChange(value) {
            return _this5.handleMetadataChange(index, 'key', value || '');
          }
        }), /*#__PURE__*/_react["default"].createElement(_components.Input, {
          id: 'vo-metadata-value-' + index,
          value: row.value,
          placeholder: (0, _utils.translate)('scale_videooptimizer.metadata_value'),
          valid: !problems[index],
          disabled: !canEdit,
          onChange: function onChange(value) {
            return _this5.handleMetadataChange(index, 'value', value || '');
          }
        }), canEdit && /*#__PURE__*/_react["default"].createElement(_components.Button, {
          skin: "link",
          onClick: function onClick() {
            return _this5.removeMetadataRow(index);
          }
        }, (0, _utils.translate)('scale_videooptimizer.remove_video')), problems[index] && /*#__PURE__*/_react["default"].createElement("div", {
          id: 'vo-metadata-problem-' + index,
          className: "vo-field-error"
        }, (0, _utils.translate)(problems[index])));
      }), canEdit && /*#__PURE__*/_react["default"].createElement(_components.Button, {
        skin: "secondary",
        onClick: this.addMetadataRow,
        disabled: this.metadata.length >= _videoMeta.MAX_METADATA
      }, (0, _utils.translate)('scale_videooptimizer.metadata_add'))), /*#__PURE__*/_react["default"].createElement("div", {
        className: "vo-hint vo-hint--field"
      }, (0, _utils.translate)('scale_videooptimizer.metadata_help')));
    }
  }, {
    key: "render",
    value: function render() {
      var _this6 = this;
      var canEdit = (0, _permissions.can)('videos', 'edit');
      var canDelete = (0, _permissions.can)('videos', 'delete');
      var showActions = !this.props.hideActions;
      return /*#__PURE__*/_react["default"].createElement("div", {
        className: "vo-detail"
      }, !this.props.onMessage && /*#__PURE__*/_react["default"].createElement(_Feedback["default"], {
        error: this.error,
        success: this.success,
        onClose: this.clearFeedback
      }), /*#__PURE__*/_react["default"].createElement(_components.Tabs, {
        selectedIndex: this.tab,
        onSelect: this.setTab,
        type: "inline"
      }, /*#__PURE__*/_react["default"].createElement(_components.Tabs.Tab, null, (0, _utils.translate)('scale_videooptimizer.tab_details')), /*#__PURE__*/_react["default"].createElement(_components.Tabs.Tab, null, (0, _utils.translate)('scale_videooptimizer.tab_poster')), /*#__PURE__*/_react["default"].createElement(_components.Tabs.Tab, null, (0, _utils.translate)('scale_videooptimizer.subtitles'))), this.tab === 0 && this.renderDetailsTab(canEdit), this.tab === 1 && this.renderPosterTab(canEdit), this.tab === 2 && /*#__PURE__*/_react["default"].createElement("div", {
        className: "vo-tabpanel"
      }, /*#__PURE__*/_react["default"].createElement(_VideoSubtitles["default"], {
        uuid: this.video.uuid,
        readOnly: !canEdit,
        onMessage: this.handleSubtitleMessage
      })), /*#__PURE__*/_react["default"].createElement(_SingleMediaSelectionOverlay["default"], {
        open: this.mediaOverlayOpen,
        locale: this.mediaLocale,
        types: ['image'],
        onClose: this.closeMediaOverlay,
        onConfirm: this.handleMediaSelect
      }), (showActions || this.props.onUse) && /*#__PURE__*/_react["default"].createElement("div", {
        className: "vo-actions"
      }, showActions && canEdit && /*#__PURE__*/_react["default"].createElement(_components.Button, {
        skin: "primary",
        onClick: this.save,
        loading: this.busy === 'save',
        disabled: this.hasProblems
      }, (0, _utils.translate)('sulu_admin.save')), this.props.onUse && /*#__PURE__*/_react["default"].createElement(_components.Button, {
        skin: "primary",
        onClick: function onClick() {
          return _this6.props.onUse(_this6.video);
        }
      }, (0, _utils.translate)('scale_videooptimizer.use_video')), showActions && canDelete && /*#__PURE__*/_react["default"].createElement(_components.Button, {
        skin: "link",
        onClick: this.askDelete
      }, (0, _utils.translate)('scale_videooptimizer.delete'))), /*#__PURE__*/_react["default"].createElement(_components.Dialog, {
        open: this.confirmDelete,
        title: (0, _utils.translate)('scale_videooptimizer.delete'),
        confirmText: (0, _utils.translate)('scale_videooptimizer.delete'),
        cancelText: (0, _utils.translate)('sulu_admin.cancel'),
        onConfirm: this.doDelete,
        onCancel: this.cancelDelete,
        confirmLoading: this.busy === 'delete'
      }, (0, _utils.translate)('scale_videooptimizer.confirm_delete_video')));
    }
  }]);
}(_react["default"].Component), _descriptor = _applyDecoratedDescriptor(_class2.prototype, "video", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return this.props.video;
  }
}), _descriptor2 = _applyDecoratedDescriptor(_class2.prototype, "thumbnails", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return [];
  }
}), _descriptor3 = _applyDecoratedDescriptor(_class2.prototype, "title", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return this.props.video.title || '';
  }
}), _descriptor4 = _applyDecoratedDescriptor(_class2.prototype, "options", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return _objectSpread({}, this.props.video.options || {});
  }
}), _descriptor5 = _applyDecoratedDescriptor(_class2.prototype, "tagsText", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return (this.props.video.tags || []).join(', ');
  }
}), _descriptor6 = _applyDecoratedDescriptor(_class2.prototype, "knownTags", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return [];
  }
}), _descriptor7 = _applyDecoratedDescriptor(_class2.prototype, "metadata", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return (0, _videoMeta.metadataRows)(this.props.video.metadata);
  }
}), _descriptor8 = _applyDecoratedDescriptor(_class2.prototype, "busy", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return null;
  }
}), _descriptor9 = _applyDecoratedDescriptor(_class2.prototype, "status", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return null;
  }
}), _descriptor0 = _applyDecoratedDescriptor(_class2.prototype, "error", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return null;
  }
}), _descriptor1 = _applyDecoratedDescriptor(_class2.prototype, "success", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return null;
  }
}), _descriptor10 = _applyDecoratedDescriptor(_class2.prototype, "confirmDelete", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return false;
  }
}), _descriptor11 = _applyDecoratedDescriptor(_class2.prototype, "mediaOverlayOpen", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return false;
  }
}), _descriptor12 = _applyDecoratedDescriptor(_class2.prototype, "playing", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return false;
  }
}), _descriptor13 = _applyDecoratedDescriptor(_class2.prototype, "tab", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return 0;
  }
}), _descriptor14 = _applyDecoratedDescriptor(_class2.prototype, "play", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this7 = this;
    return function () {
      _this7.playing = true;
    };
  }
}), _descriptor15 = _applyDecoratedDescriptor(_class2.prototype, "handleSubtitleMessage", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this8 = this;
    return function (message) {
      _this8.error = message && 'error' === message.type ? message.text : null;
      _this8.success = message && 'error' !== message.type ? message.text : null;
    };
  }
}), _descriptor16 = _applyDecoratedDescriptor(_class2.prototype, "clearFeedback", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this9 = this;
    return function () {
      _this9.error = null;
      _this9.success = null;
    };
  }
}), _descriptor17 = _applyDecoratedDescriptor(_class2.prototype, "refresh", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this0 = this;
    return function (video) {
      // The stable poster/thumbnail CDN URLs are cached; bump the cache-buster so the preview
      // reflects the just-changed image instead of the browser's stale copy.
      (0, _api.bumpCacheBust)();
      // Drop back to the (updated) poster so a just-changed thumbnail is visible immediately.
      _this0.playing = false;
      _this0.video = video;
      if (_this0.props.onChanged) {
        _this0.props.onChanged(video);
      }
    };
  }
}), _descriptor18 = _applyDecoratedDescriptor(_class2.prototype, "handleTitleChange", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this1 = this;
    return function (value) {
      _this1.title = value || '';
    };
  }
}), _descriptor19 = _applyDecoratedDescriptor(_class2.prototype, "setTab", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this10 = this;
    return function (index) {
      _this10.tab = index;
    };
  }
}), _descriptor20 = _applyDecoratedDescriptor(_class2.prototype, "addTag", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this11 = this;
    return function (name) {
      var tags = (0, _videoMeta.parseTags)(_this11.tagsText);
      if (!tags.some(function (tag) {
        return tag.toLowerCase() === name.toLowerCase();
      })) {
        _this11.tagsText = tags.concat([name]).join(', ');
      }
    };
  }
}), _descriptor21 = _applyDecoratedDescriptor(_class2.prototype, "setOption", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this12 = this;
    return function (key, checked) {
      _this12.options = _objectSpread(_objectSpread({}, _this12.options), {}, _defineProperty({}, key, !!checked));
    };
  }
}), _descriptor22 = _applyDecoratedDescriptor(_class2.prototype, "handleTagsChange", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this13 = this;
    return function (value) {
      _this13.tagsText = value || '';
    };
  }
}), _descriptor23 = _applyDecoratedDescriptor(_class2.prototype, "handleMetadataChange", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this14 = this;
    return function (index, field, value) {
      _this14.metadata = _this14.metadata.map(function (row, i) {
        return i === index ? _objectSpread(_objectSpread({}, row), {}, _defineProperty({}, field, value)) : row;
      });
    };
  }
}), _descriptor24 = _applyDecoratedDescriptor(_class2.prototype, "addMetadataRow", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this15 = this;
    return function () {
      _this15.metadata = _this15.metadata.concat([{
        key: '',
        value: ''
      }]);
    };
  }
}), _descriptor25 = _applyDecoratedDescriptor(_class2.prototype, "removeMetadataRow", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this16 = this;
    return function (index) {
      _this16.metadata = _this16.metadata.filter(function (row, i) {
        return i !== index;
      });
    };
  }
}), _descriptor26 = _applyDecoratedDescriptor(_class2.prototype, "save", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this17 = this;
    return function () {
      var tags = (0, _videoMeta.parseTags)(_this17.tagsText);
      var problem = (0, _videoMeta.validateTags)(tags) || (0, _videoMeta.validateMetadata)(_this17.metadata);
      if (problem) {
        _this17.error = (0, _utils.translate)(problem);
        return;
      }
      // Tags replace the whole set and metadata is merged by the API: send only what changed.
      var payload = {
        title: _this17.title,
        option: _this17.options
      };
      if (!(0, _videoMeta.sameTags)(tags, _this17.video.tags || [])) {
        payload.tags = tags;
      }
      var patch = (0, _videoMeta.metadataPatch)(_this17.video.metadata, _this17.metadata);
      if (patch) {
        payload.metadata = patch;
      }
      _this17.busy = 'save';
      _this17.error = null;
      _this17.success = null;
      (0, _api.updateVideo)(_this17.video.uuid, payload).then((0, _mobx.action)(function (video) {
        if (_this17._unmounted) {
          return;
        }
        _this17.busy = null;
        _this17.tagsText = (video.tags || []).join(', ');
        _this17.metadata = (0, _videoMeta.metadataRows)(video.metadata);
        _this17.refresh(video);
        _this17.success = (0, _utils.translate)('scale_videooptimizer.video_saved');
      }))["catch"]((0, _mobx.action)(function (e) {
        if (_this17._unmounted) {
          return;
        }
        _this17.busy = null;
        _this17.error = e.message || String(e);
      }));
    };
  }
}), _descriptor27 = _applyDecoratedDescriptor(_class2.prototype, "pickThumbnail", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this18 = this;
    return function (index) {
      _this18.busy = 'thumb';
      _this18.error = null;
      (0, _api.selectThumbnail)(_this18.video.uuid, index).then(function () {
        return (0, _api.pollVideo)(_this18.video.uuid, function (v) {
          return (v.poster && v.poster.source) === 'thumbnail';
        }, {
          maxAttempts: POSTER_POLL_ATTEMPTS
        });
      }).then((0, _mobx.action)(function (video) {
        if (_this18._unmounted) {
          return;
        }
        _this18.busy = null;
        _this18.refresh(video);
      }))["catch"]((0, _mobx.action)(function (e) {
        if (_this18._unmounted) {
          return;
        }
        _this18.busy = null;
        _this18.error = e.message || String(e);
      }));
    };
  }
}), _descriptor28 = _applyDecoratedDescriptor(_class2.prototype, "pickCustomPoster", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this19 = this;
    return function () {
      _this19.busy = 'thumb';
      _this19.error = null;
      (0, _api.selectPoster)(_this19.video.uuid, {
        source: 'custom'
      }).then(function () {
        return (0, _api.pollVideo)(_this19.video.uuid, function (v) {
          return (v.poster && v.poster.source) === 'custom';
        }, {
          maxAttempts: POSTER_POLL_ATTEMPTS
        });
      }).then((0, _mobx.action)(function (video) {
        if (_this19._unmounted) {
          return;
        }
        _this19.busy = null;
        _this19.refresh(video);
      }))["catch"]((0, _mobx.action)(function (e) {
        if (_this19._unmounted) {
          return;
        }
        _this19.busy = null;
        _this19.error = e.message || String(e);
      }));
    };
  }
}), _descriptor29 = _applyDecoratedDescriptor(_class2.prototype, "openMediaOverlay", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this20 = this;
    return function () {
      _this20.mediaOverlayOpen = true;
    };
  }
}), _descriptor30 = _applyDecoratedDescriptor(_class2.prototype, "closeMediaOverlay", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this21 = this;
    return function () {
      _this21.mediaOverlayOpen = false;
    };
  }
}), _descriptor31 = _applyDecoratedDescriptor(_class2.prototype, "handleMediaSelect", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this22 = this;
    return function (media) {
      _this22.mediaOverlayOpen = false;
      if (!media || !media.url) {
        return;
      }
      _this22.busy = 'poster';
      _this22.error = null;
      _this22.status = (0, _utils.translate)('scale_videooptimizer.uploading');
      fetch(media.url, {
        credentials: 'same-origin'
      }).then(function (response) {
        if (!response.ok) {
          throw new Error('Could not load media (' + response.status + ')');
        }
        return response.blob();
      }).then(function (blob) {
        var type = (0, _api.posterContentType)(blob.type, media);
        if (!type) {
          throw new Error((0, _utils.translate)('scale_videooptimizer.poster_unsupported_type'));
        }
        return _this22.uploadPosterBlob(type === blob.type ? blob : new Blob([blob], {
          type: type
        }));
      })["catch"]((0, _mobx.action)(function (e) {
        if (_this22._unmounted) {
          return;
        }
        _this22.busy = null;
        _this22.status = null;
        _this22.error = e.message || String(e);
      }));
    };
  }
}), _descriptor32 = _applyDecoratedDescriptor(_class2.prototype, "uploadPosterBlob", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this23 = this;
    return function (blob) {
      _this23.busy = 'poster';
      _this23.error = null;
      _this23.status = (0, _utils.translate)('scale_videooptimizer.uploading');
      (0, _api.initiatePosterUpload)(_this23.video.uuid, {
        contentType: blob.type,
        fileSize: blob.size
      }).then(function (data) {
        return (0, _api.uploadPoster)(data.uploadUrl, blob).then(function () {
          return (0, _api.completePosterUpload)(_this23.video.uuid, data.key);
        });
      }).then((0, _mobx.action)(function () {
        if (_this23._unmounted) {
          return;
        }
        _this23.status = (0, _utils.translate)('scale_videooptimizer.processing');
      })).then(function () {
        return (0, _api.pollVideo)(_this23.video.uuid, function (v) {
          var status = v.poster && v.poster.custom_status;
          return status === 'ready' || status === 'failed';
        }, {
          maxAttempts: POSTER_POLL_ATTEMPTS
        });
      }).then(function (video) {
        if (video.poster && video.poster.custom_status === 'failed') {
          throw new Error((0, _utils.translate)('scale_videooptimizer.poster_failed'));
        }
        // A processed custom poster normally becomes the active one on its own. Only if it did
        // not, activate it once explicitly.
        if ((video.poster && video.poster.source) === 'custom') {
          return video;
        }
        return (0, _api.selectPoster)(_this23.video.uuid, {
          source: 'custom'
        }).then(function () {
          return (0, _api.pollVideo)(_this23.video.uuid, function (v) {
            return (v.poster && v.poster.source) === 'custom';
          }, {
            maxAttempts: POSTER_POLL_ATTEMPTS
          });
        });
      }).then((0, _mobx.action)(function (video) {
        if (_this23._unmounted) {
          return;
        }
        _this23.busy = null;
        _this23.status = null;
        _this23.refresh(video);
      }))["catch"]((0, _mobx.action)(function (e) {
        if (_this23._unmounted) {
          return;
        }
        _this23.busy = null;
        _this23.status = null;
        _this23.error = e.message || String(e);
      }));
    };
  }
}), _descriptor33 = _applyDecoratedDescriptor(_class2.prototype, "removeCustomPoster", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this24 = this;
    return function () {
      _this24.busy = 'poster';
      _this24.error = null;
      (0, _api.deletePoster)(_this24.video.uuid).then(function () {
        return (0, _api.pollVideo)(_this24.video.uuid, function (v) {
          return (v.poster && v.poster.source) !== 'custom';
        }, {
          maxAttempts: POSTER_POLL_ATTEMPTS
        });
      }).then((0, _mobx.action)(function (video) {
        if (_this24._unmounted) {
          return;
        }
        _this24.busy = null;
        _this24.refresh(video);
      }))["catch"]((0, _mobx.action)(function (e) {
        if (_this24._unmounted) {
          return;
        }
        _this24.busy = null;
        _this24.error = e.message || String(e);
      }));
    };
  }
}), _descriptor34 = _applyDecoratedDescriptor(_class2.prototype, "askDelete", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this25 = this;
    return function () {
      _this25.confirmDelete = true;
    };
  }
}), _descriptor35 = _applyDecoratedDescriptor(_class2.prototype, "cancelDelete", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this26 = this;
    return function () {
      _this26.confirmDelete = false;
    };
  }
}), _descriptor36 = _applyDecoratedDescriptor(_class2.prototype, "doDelete", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this27 = this;
    return function () {
      _this27.busy = 'delete';
      (0, _api.deleteVideo)(_this27.video.uuid).then((0, _mobx.action)(function () {
        if (_this27._unmounted) {
          return;
        }
        _this27.busy = null;
        _this27.confirmDelete = false;
        if (_this27.props.onDeleted) {
          _this27.props.onDeleted();
        }
      }))["catch"]((0, _mobx.action)(function (e) {
        if (_this27._unmounted) {
          return;
        }
        _this27.busy = null;
        _this27.confirmDelete = false;
        _this27.error = e.message || String(e);
      }));
    };
  }
}), _class2)) || _class;
var _default = exports["default"] = VideoDetail;