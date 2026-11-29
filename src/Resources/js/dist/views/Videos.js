"use strict";

function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
require("core-js/modules/es.symbol.js");
require("core-js/modules/es.symbol.description.js");
require("core-js/modules/es.symbol.iterator.js");
require("core-js/modules/es.symbol.to-primitive.js");
require("core-js/modules/es.array.for-each.js");
require("core-js/modules/es.array.iterator.js");
require("core-js/modules/es.array.reduce.js");
require("core-js/modules/es.array.reverse.js");
require("core-js/modules/es.array.slice.js");
require("core-js/modules/es.date.to-primitive.js");
require("core-js/modules/es.function.bind.js");
require("core-js/modules/es.number.constructor.js");
require("core-js/modules/es.object.create.js");
require("core-js/modules/es.object.define-property.js");
require("core-js/modules/es.object.get-prototype-of.js");
require("core-js/modules/es.object.keys.js");
require("core-js/modules/es.object.set-prototype-of.js");
require("core-js/modules/es.reflect.construct.js");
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
require("core-js/modules/es.array.find.js");
require("core-js/modules/es.array.map.js");
require("core-js/modules/es.date.now.js");
require("core-js/modules/es.function.name.js");
require("core-js/modules/es.object.to-string.js");
require("core-js/modules/es.regexp.exec.js");
require("core-js/modules/es.string.replace.js");
require("core-js/modules/es.string.trim.js");
require("core-js/modules/esnext.iterator.constructor.js");
require("core-js/modules/esnext.iterator.find.js");
require("core-js/modules/esnext.iterator.map.js");
var _react = _interopRequireDefault(require("react"));
var _mobxReact = require("mobx-react");
var _mobx = require("mobx");
var _components = require("sulu-admin-bundle/components");
var _FolderList = _interopRequireDefault(require("sulu-admin-bundle/components/FolderList"));
var _containers = require("sulu-admin-bundle/containers");
var _utils = require("sulu-admin-bundle/utils");
var _api = require("../services/api");
var _permissions = require("../services/permissions");
var _VideoDetail = _interopRequireDefault(require("../components/VideoDetail"));
var _VideoPager = _interopRequireDefault(require("../services/VideoPager"));
var _UploadProgress = _interopRequireDefault(require("../components/UploadProgress"));
var _TagFilter = _interopRequireDefault(require("../components/TagFilter"));
var _Feedback = _interopRequireDefault(require("../components/Feedback"));
var _class, _class2, _descriptor, _descriptor2, _descriptor3, _descriptor4, _descriptor5, _descriptor6, _descriptor7, _descriptor8, _descriptor9, _descriptor0, _descriptor1, _descriptor10, _descriptor11, _descriptor12, _descriptor13, _descriptor14, _descriptor15, _descriptor16, _descriptor17, _descriptor18, _descriptor19, _descriptor20, _descriptor21, _descriptor22, _descriptor23, _descriptor24, _descriptor25, _descriptor26, _descriptor27, _descriptor28, _descriptor29, _descriptor30, _descriptor31, _descriptor32, _descriptor33, _descriptor34, _descriptor35, _descriptor36, _descriptor37;
function _interopRequireDefault(e) { return e && e.__esModule ? e : { "default": e }; }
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
// After this long in "processing" the editor gets a hint (e.g. the library has no resolution at or below the source).
var PROCESSING_SLOW_MS = 3 * 60 * 1000;
var Videos = (0, _mobxReact.observer)(_class = (_class2 = /*#__PURE__*/function (_React$Component) {
  function Videos() {
    var _this;
    _classCallCheck(this, Videos);
    for (var _len = arguments.length, args = new Array(_len), _key = 0; _key < _len; _key++) {
      args[_key] = arguments[_key];
    }
    _this = _callSuper(this, Videos, [].concat(args));
    _initializerDefineProperty(_this, "loading", _descriptor, _this);
    _initializerDefineProperty(_this, "loadingVideos", _descriptor2, _this);
    _initializerDefineProperty(_this, "loadingMore", _descriptor3, _this);
    _initializerDefineProperty(_this, "hasMore", _descriptor4, _this);
    _initializerDefineProperty(_this, "tags", _descriptor5, _this);
    _initializerDefineProperty(_this, "activeTag", _descriptor6, _this);
    _initializerDefineProperty(_this, "libraries", _descriptor7, _this);
    // null = show videos from every library; a library id = filter to that library.
    _initializerDefineProperty(_this, "activeLibraryId", _descriptor8, _this);
    _initializerDefineProperty(_this, "videos", _descriptor9, _this);
    _initializerDefineProperty(_this, "selected", _descriptor0, _this);
    _initializerDefineProperty(_this, "error", _descriptor1, _this);
    // The libraries or the list could not be loaded (e.g. token rejected): no empty states or actions next to the error.
    _initializerDefineProperty(_this, "loadFailed", _descriptor10, _this);
    _initializerDefineProperty(_this, "uploading", _descriptor11, _this);
    _initializerDefineProperty(_this, "uploadStatus", _descriptor12, _this);
    _initializerDefineProperty(_this, "uploadPercent", _descriptor13, _this);
    _initializerDefineProperty(_this, "uploadCancellable", _descriptor14, _this);
    _initializerDefineProperty(_this, "uploadSlow", _descriptor15, _this);
    _initializerDefineProperty(_this, "ingestSlow", _descriptor16, _this);
    _initializerDefineProperty(_this, "success", _descriptor17, _this);
    _initializerDefineProperty(_this, "ingestSourceUrl", _descriptor18, _this);
    _initializerDefineProperty(_this, "ingestTitle", _descriptor19, _this);
    _initializerDefineProperty(_this, "ingesting", _descriptor20, _this);
    _initializerDefineProperty(_this, "ingestStatus", _descriptor21, _this);
    // Hidden file input driven by the toolbar "upload" button (Sulu media pattern).
    _this.fileInputRef = /*#__PURE__*/_react["default"].createRef();
    // Aborts a running browser upload when the view is left (it must not create a video afterwards).
    _this.uploadController = null;
    // Pages the video list with the API cursor; the loaded pages survive edits, deletions and uploads.
    _this.pager = new _VideoPager["default"](_api.getVideoPage, (0, _mobx.action)(function (state) {
      _this.videos = state.items;
      _this.hasMore = state.hasMore;
      _this.loadingVideos = state.loading;
      _this.loadingMore = state.loadingMore;
      if (state.error) {
        _this.loadFailed = 0 === state.items.length;
        _this.error = 428 === state.error.status ? (0, _utils.translate)('scale_videooptimizer.not_configured') : state.error.message || String(state.error);
      }
    }));
    _initializerDefineProperty(_this, "load", _descriptor22, _this);
    _initializerDefineProperty(_this, "selectLibrary", _descriptor23, _this);
    _initializerDefineProperty(_this, "showAll", _descriptor24, _this);
    _initializerDefineProperty(_this, "selectTag", _descriptor25, _this);
    _initializerDefineProperty(_this, "loadMore", _descriptor26, _this);
    _initializerDefineProperty(_this, "clearError", _descriptor27, _this);
    // Messages of the video detail (it has no feedback bar of its own inside this view).
    _initializerDefineProperty(_this, "handleDetailMessage", _descriptor28, _this);
    _initializerDefineProperty(_this, "open", _descriptor29, _this);
    _initializerDefineProperty(_this, "back", _descriptor30, _this);
    _initializerDefineProperty(_this, "onChanged", _descriptor31, _this);
    _initializerDefineProperty(_this, "onDeleted", _descriptor32, _this);
    // Opens the native file dialog from the toolbar button (a real user gesture, so allowed).
    _this.triggerFileDialog = function () {
      if (_this.fileInputRef.current) {
        _this.fileInputRef.current.click();
      }
    };
    _this.handleFileChange = function (event) {
      var file = event.target.files && event.target.files[0];
      if (!file || !_this.activeLibraryId) {
        return;
      }
      // Reset the input so re-picking the same file fires change again after an error/retry.
      event.target.value = '';
      _this.startUpload(file);
    };
    // Presigned multipart upload: token stays server-side, parts go straight to storage, then we
    // poll until processing finishes. Mirrors the field-overlay upload flow.
    _initializerDefineProperty(_this, "startUpload", _descriptor33, _this);
    // Cancel button: stops the running part upload. Nothing is created in VideoOptimizer, and storage
    // discards the incomplete multipart upload on its own (the API has no abort endpoint).
    _initializerDefineProperty(_this, "cancelUpload", _descriptor34, _this);
    _initializerDefineProperty(_this, "handleIngestUrlChange", _descriptor35, _this);
    _initializerDefineProperty(_this, "handleIngestTitleChange", _descriptor36, _this);
    _initializerDefineProperty(_this, "startIngest", _descriptor37, _this);
    return _this;
  }
  _inherits(Videos, _React$Component);
  return _createClass(Videos, [{
    key: "componentWillUnmount",
    value: function componentWillUnmount() {
      if (this.uploadController) {
        this.uploadController.abort();
        this.uploadController = null;
      }
    }

    // pollVideo callback that shows the "taking longer than usual" hint once processing exceeds PROCESSING_SLOW_MS.
  }, {
    key: "slowHintTicker",
    value: function slowHintTicker(flag) {
      var _this2 = this;
      var started = Date.now();
      return (0, _mobx.action)(function () {
        if (!_this2[flag] && Date.now() - started > PROCESSING_SLOW_MS) {
          _this2[flag] = true;
        }
      });
    }
  }, {
    key: "componentDidMount",
    value: function componentDidMount() {
      this.load();
    }
  }, {
    key: "filters",
    value: function filters() {
      return {
        libraryId: this.activeLibraryId,
        tags: this.activeTag || null
      };
    }
  }, {
    key: "activeLibrary",
    value: function activeLibrary() {
      var _this3 = this;
      return this.libraries.find(function (l) {
        return l.id === _this3.activeLibraryId;
      }) || null;
    }
  }, {
    key: "renderFolders",
    value: function renderFolders() {
      if (this.libraries.length === 0) {
        return null;
      }
      return /*#__PURE__*/_react["default"].createElement(_FolderList["default"], {
        onFolderClick: this.selectLibrary
      }, this.libraries.map(function (library) {
        return /*#__PURE__*/_react["default"].createElement(_FolderList["default"].Folder, {
          key: library.id,
          id: library.id,
          title: library.name,
          info: (0, _utils.translate)('scale_videooptimizer.library_videos_count', {
            count: library.video_count || 0
          })
        });
      }));
    }
  }, {
    key: "renderVideoGrid",
    value: function renderVideoGrid() {
      var _this4 = this;
      var videos = this.videos;
      if (videos.length === 0) {
        // A failed load is explained by the error above, not by "no videos yet".
        if (this.loadFailed) {
          return /*#__PURE__*/_react["default"].createElement("div", {
            className: "vo-empty"
          }, (0, _utils.translate)('scale_videooptimizer.load_failed'), /*#__PURE__*/_react["default"].createElement("div", {
            className: "vo-actions"
          }, /*#__PURE__*/_react["default"].createElement(_components.Button, {
            skin: "secondary",
            onClick: this.load
          }, (0, _utils.translate)('scale_videooptimizer.retry'))));
        }
        return /*#__PURE__*/_react["default"].createElement("div", {
          className: "vo-empty"
        }, (0, _utils.translate)('scale_videooptimizer.no_videos_anywhere'));
      }
      return /*#__PURE__*/_react["default"].createElement(_react["default"].Fragment, null, /*#__PURE__*/_react["default"].createElement("div", {
        className: "vo-video-grid"
      }, videos.map(function (video) {
        return /*#__PURE__*/_react["default"].createElement("button", {
          key: video.uuid,
          type: "button",
          className: "vo-video",
          onClick: function onClick() {
            return _this4.open(video);
          }
        }, (0, _api.posterFor)(video) ? /*#__PURE__*/_react["default"].createElement("img", {
          src: (0, _api.bustCache)((0, _api.posterFor)(video)),
          alt: ""
        }) : /*#__PURE__*/_react["default"].createElement("span", {
          className: "vo-video-ph"
        }, "\u25B6"), /*#__PURE__*/_react["default"].createElement("span", {
          className: "vo-video-title"
        }, video.title || video.uuid));
      })), this.hasMore && /*#__PURE__*/_react["default"].createElement("div", {
        className: "vo-load-more"
      }, /*#__PURE__*/_react["default"].createElement(_components.Button, {
        skin: "secondary",
        onClick: this.loadMore,
        loading: this.loadingMore
      }, (0, _utils.translate)('scale_videooptimizer.load_more'))));
    }
  }, {
    key: "renderIngestForm",
    value: function renderIngestForm() {
      return /*#__PURE__*/_react["default"].createElement(_react["default"].Fragment, null, /*#__PURE__*/_react["default"].createElement("label", {
        className: "vo-label",
        htmlFor: "vo-ingest-url"
      }, (0, _utils.translate)('scale_videooptimizer.ingest_from_url')), /*#__PURE__*/_react["default"].createElement("div", {
        className: "vo-actions",
        style: {
          marginTop: 0,
          flexWrap: 'wrap'
        }
      }, /*#__PURE__*/_react["default"].createElement("input", {
        id: "vo-ingest-url",
        type: "url",
        className: "vo-input",
        placeholder: (0, _utils.translate)('scale_videooptimizer.source_url'),
        value: this.ingestSourceUrl,
        disabled: this.ingesting,
        onChange: this.handleIngestUrlChange
      }), /*#__PURE__*/_react["default"].createElement("input", {
        type: "text",
        className: "vo-input",
        "aria-label": (0, _utils.translate)('sulu_admin.title'),
        placeholder: (0, _utils.translate)('sulu_admin.title'),
        value: this.ingestTitle,
        disabled: this.ingesting,
        onChange: this.handleIngestTitleChange
      }), /*#__PURE__*/_react["default"].createElement(_components.Button, {
        skin: "secondary",
        onClick: this.startIngest,
        loading: this.ingesting,
        disabled: !this.ingestSourceUrl.trim()
      }, (0, _utils.translate)('scale_videooptimizer.ingest'))), /*#__PURE__*/_react["default"].createElement("div", {
        className: "vo-hint",
        style: {
          padding: '4px 0 0'
        }
      }, (0, _utils.translate)('scale_videooptimizer.ingest_url_help')), this.ingestStatus && /*#__PURE__*/_react["default"].createElement("div", {
        className: "vo-upload-status",
        role: "status"
      }, this.ingestStatus), this.ingesting && this.ingestSlow && /*#__PURE__*/_react["default"].createElement("div", {
        className: "vo-hint"
      }, (0, _utils.translate)('scale_videooptimizer.processing_slow_hint')));
    }
  }, {
    key: "render",
    value: function render() {
      if (this.loading) {
        return /*#__PURE__*/_react["default"].createElement("div", {
          className: "vo-page vo-page--wide"
        }, /*#__PURE__*/_react["default"].createElement(_components.Loader, null));
      }
      var activeLibrary = this.activeLibrary();
      return /*#__PURE__*/_react["default"].createElement("div", {
        className: "vo-page vo-page--wide"
      }, /*#__PURE__*/_react["default"].createElement("input", {
        ref: this.fileInputRef,
        type: "file",
        accept: "video/*",
        style: {
          display: 'none'
        },
        onChange: this.handleFileChange
      }), /*#__PURE__*/_react["default"].createElement(_Feedback["default"], {
        error: this.error,
        success: this.success,
        onClose: this.clearError
      }), this.selected ? /*#__PURE__*/_react["default"].createElement(_react["default"].Fragment, null, /*#__PURE__*/_react["default"].createElement("button", {
        type: "button",
        className: "vo-back",
        onClick: this.back
      }, "\u2190 ", (0, _utils.translate)('scale_videooptimizer.back')), /*#__PURE__*/_react["default"].createElement(_VideoDetail["default"], {
        video: this.selected,
        onMessage: this.handleDetailMessage,
        onChanged: this.onChanged,
        onDeleted: this.onDeleted
      })) : /*#__PURE__*/_react["default"].createElement(_react["default"].Fragment, null, this.renderFolders(), /*#__PURE__*/_react["default"].createElement("div", {
        className: "vo-list-header"
      }, /*#__PURE__*/_react["default"].createElement("h1", null, activeLibrary ? activeLibrary.name : (0, _utils.translate)('scale_videooptimizer.videos_nav')), activeLibrary && /*#__PURE__*/_react["default"].createElement("button", {
        type: "button",
        className: "vo-back",
        onClick: this.showAll
      }, "\u2190 ", (0, _utils.translate)('scale_videooptimizer.show_all'))), /*#__PURE__*/_react["default"].createElement(_UploadProgress["default"], {
        status: this.uploadStatus,
        percent: this.uploadPercent,
        onCancel: this.uploadCancellable ? this.cancelUpload : null
      }), this.uploading && this.uploadSlow && /*#__PURE__*/_react["default"].createElement("div", {
        className: "vo-hint"
      }, (0, _utils.translate)('scale_videooptimizer.processing_slow_hint')), activeLibrary && !this.loadFailed && (0, _permissions.can)('videos', 'add') && this.renderIngestForm(), /*#__PURE__*/_react["default"].createElement(_TagFilter["default"], {
        tags: this.tags,
        value: this.activeTag,
        onChange: this.selectTag
      }), this.loadingVideos ? /*#__PURE__*/_react["default"].createElement(_components.Loader, null) : this.renderVideoGrid()));
    }
  }]);
}(_react["default"].Component), _descriptor = _applyDecoratedDescriptor(_class2.prototype, "loading", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return true;
  }
}), _descriptor2 = _applyDecoratedDescriptor(_class2.prototype, "loadingVideos", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return false;
  }
}), _descriptor3 = _applyDecoratedDescriptor(_class2.prototype, "loadingMore", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return false;
  }
}), _descriptor4 = _applyDecoratedDescriptor(_class2.prototype, "hasMore", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return false;
  }
}), _descriptor5 = _applyDecoratedDescriptor(_class2.prototype, "tags", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return [];
  }
}), _descriptor6 = _applyDecoratedDescriptor(_class2.prototype, "activeTag", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return '';
  }
}), _descriptor7 = _applyDecoratedDescriptor(_class2.prototype, "libraries", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return [];
  }
}), _descriptor8 = _applyDecoratedDescriptor(_class2.prototype, "activeLibraryId", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return null;
  }
}), _descriptor9 = _applyDecoratedDescriptor(_class2.prototype, "videos", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return [];
  }
}), _descriptor0 = _applyDecoratedDescriptor(_class2.prototype, "selected", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return null;
  }
}), _descriptor1 = _applyDecoratedDescriptor(_class2.prototype, "error", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return null;
  }
}), _descriptor10 = _applyDecoratedDescriptor(_class2.prototype, "loadFailed", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return false;
  }
}), _descriptor11 = _applyDecoratedDescriptor(_class2.prototype, "uploading", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return false;
  }
}), _descriptor12 = _applyDecoratedDescriptor(_class2.prototype, "uploadStatus", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return null;
  }
}), _descriptor13 = _applyDecoratedDescriptor(_class2.prototype, "uploadPercent", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return null;
  }
}), _descriptor14 = _applyDecoratedDescriptor(_class2.prototype, "uploadCancellable", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return false;
  }
}), _descriptor15 = _applyDecoratedDescriptor(_class2.prototype, "uploadSlow", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return false;
  }
}), _descriptor16 = _applyDecoratedDescriptor(_class2.prototype, "ingestSlow", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return false;
  }
}), _descriptor17 = _applyDecoratedDescriptor(_class2.prototype, "success", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return null;
  }
}), _descriptor18 = _applyDecoratedDescriptor(_class2.prototype, "ingestSourceUrl", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return '';
  }
}), _descriptor19 = _applyDecoratedDescriptor(_class2.prototype, "ingestTitle", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return '';
  }
}), _descriptor20 = _applyDecoratedDescriptor(_class2.prototype, "ingesting", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return false;
  }
}), _descriptor21 = _applyDecoratedDescriptor(_class2.prototype, "ingestStatus", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return null;
  }
}), _descriptor22 = _applyDecoratedDescriptor(_class2.prototype, "load", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this5 = this;
    return function () {
      _this5.loading = true;
      _this5.loadFailed = false;
      _this5.error = null;
      (0, _api.getLibraries)().then((0, _mobx.action)(function (libraries) {
        _this5.libraries = libraries;
        _this5.loading = false;
        _this5.pager.load(_this5.filters());
        // Tags only feed the filter: without them the list still works.
        (0, _api.getTags)().then((0, _mobx.action)(function (tags) {
          _this5.tags = tags;
        }))["catch"](function () {});
      }))["catch"]((0, _mobx.action)(function (e) {
        _this5.loading = false;
        _this5.loadFailed = true;
        _this5.error = 428 === e.status ? (0, _utils.translate)('scale_videooptimizer.not_configured') : e.message || String(e);
      }));
    };
  }
}), _descriptor23 = _applyDecoratedDescriptor(_class2.prototype, "selectLibrary", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this6 = this;
    return function (id) {
      _this6.activeLibraryId = id;
      _this6.selected = null;
      _this6.error = null;
      _this6.loadFailed = false;
      _this6.pager.load(_this6.filters());
    };
  }
}), _descriptor24 = _applyDecoratedDescriptor(_class2.prototype, "showAll", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this7 = this;
    return function () {
      _this7.activeLibraryId = null;
      _this7.selected = null;
      _this7.error = null;
      _this7.loadFailed = false;
      _this7.pager.load(_this7.filters());
    };
  }
}), _descriptor25 = _applyDecoratedDescriptor(_class2.prototype, "selectTag", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this8 = this;
    return function (tag) {
      _this8.activeTag = tag;
      _this8.error = null;
      _this8.loadFailed = false;
      _this8.pager.load(_this8.filters());
    };
  }
}), _descriptor26 = _applyDecoratedDescriptor(_class2.prototype, "loadMore", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this9 = this;
    return function () {
      _this9.pager.loadMore();
    };
  }
}), _descriptor27 = _applyDecoratedDescriptor(_class2.prototype, "clearError", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this0 = this;
    return function () {
      _this0.error = null;
      _this0.success = null;
    };
  }
}), _descriptor28 = _applyDecoratedDescriptor(_class2.prototype, "handleDetailMessage", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this1 = this;
    return function (message) {
      _this1.error = message && 'error' === message.type ? message.text : null;
      _this1.success = message && 'error' !== message.type ? message.text : null;
    };
  }
}), _descriptor29 = _applyDecoratedDescriptor(_class2.prototype, "open", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this10 = this;
    return function (video) {
      _this10.selected = video;
    };
  }
}), _descriptor30 = _applyDecoratedDescriptor(_class2.prototype, "back", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this11 = this;
    return function () {
      _this11.selected = null;
      _this11.error = null;
      _this11.success = null;
    };
  }
}), _descriptor31 = _applyDecoratedDescriptor(_class2.prototype, "onChanged", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this12 = this;
    return function (video) {
      _this12.selected = video;
      _this12.pager.replace(video);
    };
  }
}), _descriptor32 = _applyDecoratedDescriptor(_class2.prototype, "onDeleted", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this13 = this;
    return function () {
      var id = _this13.selected.uuid;
      _this13.selected = null;
      _this13.pager.remove(id);
    };
  }
}), _descriptor33 = _applyDecoratedDescriptor(_class2.prototype, "startUpload", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this14 = this;
    return function (file) {
      var libraryId = _this14.activeLibraryId;
      var controller = new AbortController();
      _this14.uploadController = controller;
      _this14.uploading = true;
      _this14.uploadSlow = false;
      _this14.error = null;
      _this14.uploadStatus = (0, _utils.translate)('scale_videooptimizer.uploading');
      _this14.uploadPercent = 0;
      _this14.uploadCancellable = true;
      (0, _api.initiateUpload)({
        libraryId: libraryId,
        filename: file.name,
        contentType: file.type || 'application/octet-stream',
        fileSize: file.size
      }).then(function (upload) {
        return (0, _api.uploadParts)(file, upload.parts || [], upload.partSize, controller.signal, (0, _mobx.action)(function (done, total) {
          if (_this14.uploadController === controller) {
            _this14.uploadPercent = Math.round(done / total * 100);
          }
        })).then(function (parts) {
          if (controller.signal.aborted) {
            throw (0, _api.abortError)();
          }
          // Past this point the video is being created: Cancel would only leave a stray upload.
          (0, _mobx.action)(function () {
            _this14.uploadCancellable = false;
          })();
          return (0, _api.completeUpload)({
            libraryId: libraryId,
            uuid: upload.uuid,
            key: upload.key,
            uploadId: upload.uploadId,
            title: file.name,
            parts: parts
          });
        }).then((0, _mobx.action)(function () {
          if (_this14.uploadController !== controller) {
            throw (0, _api.abortError)();
          }
          _this14.uploadStatus = (0, _utils.translate)('scale_videooptimizer.processing');
          _this14.uploadPercent = null;
          _this14.uploadCancellable = false;
        })).then(function () {
          return (0, _api.pollVideo)(upload.uuid, function (v) {
            return v.status === 'ready' || v.status === 'failed';
          }, {
            signal: controller.signal,
            onTick: _this14.slowHintTicker('uploadSlow')
          });
        }).then((0, _mobx.action)(function (video) {
          if (_this14.uploadController !== controller) {
            return;
          }
          _this14.uploadController = null;
          _this14.uploading = false;
          _this14.uploadStatus = null;
          _this14.uploadPercent = null;
          _this14.uploadCancellable = false;
          _this14.uploadSlow = false;
          if (video.status === 'failed') {
            _this14.error = (0, _api.failureMessage)(video);
            return;
          }
          _this14.pager.prepend(video);
          _this14.open(video);
        }));
      })["catch"]((0, _mobx.action)(function (e) {
        if (_this14.uploadController !== controller || (0, _api.isAbortError)(e)) {
          return;
        }
        _this14.uploadController = null;
        _this14.uploading = false;
        _this14.uploadStatus = null;
        _this14.uploadPercent = null;
        _this14.uploadCancellable = false;
        _this14.uploadSlow = false;
        _this14.error = (0, _api.errorText)(e);
      }));
    };
  }
}), _descriptor34 = _applyDecoratedDescriptor(_class2.prototype, "cancelUpload", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this15 = this;
    return function () {
      if (!_this15.uploadController) {
        return;
      }
      _this15.uploadController.abort();
      _this15.uploadController = null;
      _this15.uploading = false;
      _this15.uploadStatus = null;
      _this15.uploadPercent = null;
      _this15.uploadCancellable = false;
      _this15.uploadSlow = false;
    };
  }
}), _descriptor35 = _applyDecoratedDescriptor(_class2.prototype, "handleIngestUrlChange", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this16 = this;
    return function (event) {
      _this16.ingestSourceUrl = event.target.value;
    };
  }
}), _descriptor36 = _applyDecoratedDescriptor(_class2.prototype, "handleIngestTitleChange", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this17 = this;
    return function (event) {
      _this17.ingestTitle = event.target.value;
    };
  }
}), _descriptor37 = _applyDecoratedDescriptor(_class2.prototype, "startIngest", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this18 = this;
    return function () {
      if (!_this18.ingestSourceUrl.trim() || !_this18.activeLibraryId) {
        return;
      }
      _this18.ingesting = true;
      _this18.ingestSlow = false;
      _this18.error = null;
      _this18.ingestStatus = (0, _utils.translate)('scale_videooptimizer.processing');
      (0, _api.ingestVideoUrl)({
        library_id: _this18.activeLibraryId,
        source_url: _this18.ingestSourceUrl.trim(),
        title: _this18.ingestTitle.trim() || undefined
      }).then(function (result) {
        return (0, _api.pollVideo)(result.uuid, function (v) {
          return v.status === 'ready' || v.status === 'failed';
        }, {
          onTick: _this18.slowHintTicker('ingestSlow')
        }).then((0, _mobx.action)(function (video) {
          _this18.ingesting = false;
          _this18.ingestStatus = null;
          _this18.ingestSlow = false;
          if (video.status === 'failed') {
            _this18.error = (0, _api.failureMessage)(video);
            return;
          }
          _this18.ingestSourceUrl = '';
          _this18.ingestTitle = '';
          _this18.pager.prepend(video);
        }));
      })["catch"]((0, _mobx.action)(function (e) {
        _this18.ingesting = false;
        _this18.ingestStatus = null;
        _this18.ingestSlow = false;
        _this18.error = (0, _api.errorText)(e);
      }));
    };
  }
}), _class2)) || _class; // Adds the Sulu-style "upload file" button to the top view toolbar. It's enabled only inside a
// library (an upload needs a target) and not while viewing a single video's detail.
var _default = exports["default"] = (0, _containers.withToolbar)(Videos, function () {
  return {
    items: (0, _permissions.can)('videos', 'add') ? [{
      type: 'button',
      label: (0, _utils.translate)('scale_videooptimizer.upload_file'),
      icon: 'su-upload',
      loading: this.uploading,
      disabled: !this.activeLibraryId || !!this.selected,
      onClick: this.triggerFileDialog
    }] : []
  };
});