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
require("core-js/modules/es.array.filter.js");
require("core-js/modules/es.array.find.js");
require("core-js/modules/es.array.index-of.js");
require("core-js/modules/es.array.map.js");
require("core-js/modules/es.array.sort.js");
require("core-js/modules/es.date.now.js");
require("core-js/modules/es.function.name.js");
require("core-js/modules/es.object.get-own-property-descriptor.js");
require("core-js/modules/es.object.to-string.js");
require("core-js/modules/es.regexp.exec.js");
require("core-js/modules/es.string.replace.js");
require("core-js/modules/es.string.search.js");
require("core-js/modules/es.string.trim.js");
require("core-js/modules/esnext.iterator.constructor.js");
require("core-js/modules/esnext.iterator.filter.js");
require("core-js/modules/esnext.iterator.find.js");
require("core-js/modules/esnext.iterator.map.js");
var _react = _interopRequireDefault(require("react"));
var _mobxReact = require("mobx-react");
var _mobx = require("mobx");
var _components = require("sulu-admin-bundle/components");
var _FolderList = _interopRequireDefault(require("sulu-admin-bundle/components/FolderList"));
var _utils = require("sulu-admin-bundle/utils");
var _api = require("../services/api");
var _permissions = require("../services/permissions");
var _VideoDetail = _interopRequireDefault(require("../components/VideoDetail"));
var _VideoPager = _interopRequireDefault(require("../services/VideoPager"));
var _UploadProgress = _interopRequireDefault(require("../components/UploadProgress"));
var _TagFilter = _interopRequireDefault(require("../components/TagFilter"));
var _FormField = _interopRequireDefault(require("../components/FormField"));
var _Feedback = _interopRequireDefault(require("../components/Feedback"));
var _PlatformLinkHint = _interopRequireDefault(require("../components/PlatformLinkHint"));
var _class, _class2, _descriptor, _descriptor2, _descriptor3, _descriptor4, _descriptor5, _descriptor6, _descriptor7, _descriptor8, _descriptor9, _descriptor0, _descriptor1, _descriptor10, _descriptor11, _descriptor12, _descriptor13, _descriptor14, _descriptor15, _descriptor16, _descriptor17, _descriptor18, _descriptor19, _descriptor20, _descriptor21, _descriptor22, _descriptor23, _descriptor24, _descriptor25, _descriptor26, _descriptor27, _descriptor28, _descriptor29, _descriptor30, _descriptor31, _descriptor32, _descriptor33, _descriptor34, _descriptor35, _descriptor36, _descriptor37, _descriptor38, _descriptor39, _descriptor40, _descriptor41;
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
var VideoSelectionOverlay = (0, _mobxReact.observer)(_class = (_class2 = /*#__PURE__*/function (_React$Component) {
  function VideoSelectionOverlay() {
    var _this;
    _classCallCheck(this, VideoSelectionOverlay);
    for (var _len = arguments.length, args = new Array(_len), _key = 0; _key < _len; _key++) {
      args[_key] = arguments[_key];
    }
    _this = _callSuper(this, VideoSelectionOverlay, [].concat(args));
    // 0 = pick a video, 1 = upload / import.
    _initializerDefineProperty(_this, "tab", _descriptor, _this);
    _initializerDefineProperty(_this, "loading", _descriptor2, _this);
    _initializerDefineProperty(_this, "libraries", _descriptor3, _this);
    // null = show videos from every library; a library id = filter to that library.
    _initializerDefineProperty(_this, "activeLibraryId", _descriptor4, _this);
    _initializerDefineProperty(_this, "videos", _descriptor5, _this);
    _initializerDefineProperty(_this, "hasMore", _descriptor6, _this);
    _initializerDefineProperty(_this, "tags", _descriptor7, _this);
    _initializerDefineProperty(_this, "activeTag", _descriptor8, _this);
    _initializerDefineProperty(_this, "loadingMore", _descriptor9, _this);
    _initializerDefineProperty(_this, "loadingVideos", _descriptor0, _this);
    _initializerDefineProperty(_this, "uploading", _descriptor1, _this);
    _initializerDefineProperty(_this, "uploadStatus", _descriptor10, _this);
    _initializerDefineProperty(_this, "uploadPercent", _descriptor11, _this);
    _initializerDefineProperty(_this, "uploadCancellable", _descriptor12, _this);
    _initializerDefineProperty(_this, "ingestSourceUrl", _descriptor13, _this);
    _initializerDefineProperty(_this, "ingestTitle", _descriptor14, _this);
    _initializerDefineProperty(_this, "ingesting", _descriptor15, _this);
    _initializerDefineProperty(_this, "ingestStatus", _descriptor16, _this);
    _initializerDefineProperty(_this, "uploadSlow", _descriptor17, _this);
    _initializerDefineProperty(_this, "ingestSlow", _descriptor18, _this);
    _initializerDefineProperty(_this, "error", _descriptor19, _this);
    // Neutral explanation instead of an error (e.g. a YouTube link cannot be imported).
    _initializerDefineProperty(_this, "info", _descriptor20, _this);
    _initializerDefineProperty(_this, "search", _descriptor21, _this);
    _initializerDefineProperty(_this, "readyOnly", _descriptor22, _this);
    _initializerDefineProperty(_this, "managing", _descriptor23, _this);
    // Pages the video list with the API cursor; loaded pages survive edits, deletions and uploads.
    _this.pager = new _VideoPager["default"](_api.getVideoPage, (0, _mobx.action)(function (state) {
      _this.videos = state.items;
      _this.hasMore = state.hasMore;
      _this.loadingMore = state.loadingMore;
      _this.loadingVideos = state.loading;
      if (state.error) {
        _this.error = state.error.message || String(state.error);
      }
    }));
    // Aborts a running browser upload (closing the overlay or unmounting must not create a video).
    _this.uploadController = null;
    // Cancel button of the upload tab (same effect as closing the overlay).
    _initializerDefineProperty(_this, "cancelUpload", _descriptor24, _this);
    _initializerDefineProperty(_this, "setLoading", _descriptor25, _this);
    _initializerDefineProperty(_this, "selectLibrary", _descriptor26, _this);
    _initializerDefineProperty(_this, "showAll", _descriptor27, _this);
    _initializerDefineProperty(_this, "selectTag", _descriptor28, _this);
    _initializerDefineProperty(_this, "loadMore", _descriptor29, _this);
    _initializerDefineProperty(_this, "clearError", _descriptor30, _this);
    _initializerDefineProperty(_this, "setTab", _descriptor31, _this);
    _initializerDefineProperty(_this, "handleSearch", _descriptor32, _this);
    _initializerDefineProperty(_this, "setReadyOnly", _descriptor33, _this);
    _this.chooseVideo = function (video) {
      _this.props.onSelect({
        uuid: video.uuid,
        libraryId: video.library_id || _this.activeLibraryId,
        title: video.title || '',
        posterUrl: (0, _api.posterFor)(video) || null
      });
      _this.props.onClose();
    };
    _initializerDefineProperty(_this, "manage", _descriptor34, _this);
    _initializerDefineProperty(_this, "closeManage", _descriptor35, _this);
    _initializerDefineProperty(_this, "updateManaged", _descriptor36, _this);
    _initializerDefineProperty(_this, "afterDelete", _descriptor37, _this);
    _this.handleFileChange = function (file) {
      if (!file || !_this.activeLibraryId) {
        return;
      }
      _this.startUpload(file);
    };
    _initializerDefineProperty(_this, "startUpload", _descriptor38, _this);
    _initializerDefineProperty(_this, "handleIngestUrlChange", _descriptor39, _this);
    _initializerDefineProperty(_this, "handleIngestTitleChange", _descriptor40, _this);
    _initializerDefineProperty(_this, "startIngest", _descriptor41, _this);
    return _this;
  }
  _inherits(VideoSelectionOverlay, _React$Component);
  return _createClass(VideoSelectionOverlay, [{
    key: "componentDidMount",
    value: function componentDidMount() {
      this.load();
    }
  }, {
    key: "componentWillUnmount",
    value: function componentWillUnmount() {
      this.abortUpload();
    }
  }, {
    key: "abortUpload",
    value: function abortUpload() {
      if (this.uploadController) {
        this.uploadController.abort();
        this.uploadController = null;
        this.uploadSlow = false;
        this.uploading = false;
        this.uploadStatus = null;
        this.uploadPercent = null;
        this.uploadCancellable = false;
      }
    }

    // pollVideo callback that shows the "taking longer than usual" hint once processing exceeds PROCESSING_SLOW_MS.
  }, {
    key: "slowHintTicker",
    value: function slowHintTicker(flag) {
      var _this2 = this;
      var started = Date.now();
      return (0, _mobx.action)(function () {
        if (!_this2[flag] && Date.now() - started > _api.PROCESSING_SLOW_MS) {
          _this2[flag] = true;
        }
      });
    }
  }, {
    key: "componentDidUpdate",
    value: function componentDidUpdate(prevProps) {
      if (!this.props.open && prevProps.open) {
        this.abortUpload();
      }
      if (this.props.open && !prevProps.open) {
        this.closeManage();
        this.load();
      }
    }
  }, {
    key: "load",
    value: function load() {
      var _this3 = this;
      this.setLoading(true);
      (0, _api.getLibraries)().then((0, _mobx.action)(function (libraries) {
        _this3.libraries = libraries;
        _this3.loading = false;
        var preferred = _this3.props.defaultLibraryId;
        // Preselect the preferred library folder when it exists; otherwise start on "all".
        _this3.activeLibraryId = preferred && libraries.find(function (l) {
          return l.id === preferred;
        }) ? preferred : null;
        _this3.pager.load(_this3.filters());
        // Tags only feed the filter: without them the list still works.
        (0, _api.getTags)().then((0, _mobx.action)(function (tags) {
          _this3.tags = tags;
        }))["catch"](function () {});
      }))["catch"]((0, _mobx.action)(function (e) {
        _this3.loading = false;
        _this3.error = e.message || String(e);
      }));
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
      var _this4 = this;
      return this.libraries.find(function (l) {
        return l.id === _this4.activeLibraryId;
      }) || null;
    }
  }, {
    key: "filteredVideos",
    value: function filteredVideos() {
      var _this5 = this;
      var term = this.search.trim().toLowerCase();

      // The library is filtered by the API; "ready only" and the title search only see the loaded pages.
      return this.videos.filter(function (video) {
        return !_this5.readyOnly || video.status === 'ready';
      }).filter(function (video) {
        return term === '' || (video.title || '').toLowerCase().indexOf(term) !== -1;
      })
      // Show pickable (ready) videos first; the preceding filters already return a fresh array
      // and Array.sort is stable, so API order is preserved within each group.
      .sort(function (a, b) {
        return (a.status === 'ready' ? 0 : 1) - (b.status === 'ready' ? 0 : 1);
      });
    }
  }, {
    key: "renderFolders",
    value: function renderFolders() {
      var activeLibrary = this.activeLibrary();
      return /*#__PURE__*/_react["default"].createElement(_react["default"].Fragment, null, /*#__PURE__*/_react["default"].createElement(_FolderList["default"], {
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
      })), /*#__PURE__*/_react["default"].createElement("div", {
        className: "vo-list-header"
      }, /*#__PURE__*/_react["default"].createElement("h5", null, activeLibrary ? activeLibrary.name : (0, _utils.translate)('scale_videooptimizer.all_videos')), activeLibrary && /*#__PURE__*/_react["default"].createElement(_components.Button, {
        skin: "link",
        icon: "su-angle-left",
        onClick: this.showAll
      }, (0, _utils.translate)('scale_videooptimizer.show_all'))));
    }
  }, {
    key: "renderSelectTab",
    value: function renderSelectTab() {
      var _this6 = this;
      if (this.managing) {
        return /*#__PURE__*/_react["default"].createElement("div", {
          className: "vo-manage"
        }, /*#__PURE__*/_react["default"].createElement(_components.Button, {
          skin: "link",
          icon: "su-angle-left",
          onClick: this.closeManage
        }, (0, _utils.translate)('scale_videooptimizer.back')), /*#__PURE__*/_react["default"].createElement(_VideoDetail["default"], {
          video: this.managing,
          onChanged: this.updateManaged,
          onDeleted: this.afterDelete,
          onUse: this.chooseVideo,
          locale: this.props.locale
        }));
      }
      var videos = this.filteredVideos();
      return /*#__PURE__*/_react["default"].createElement(_react["default"].Fragment, null, /*#__PURE__*/_react["default"].createElement("div", {
        className: "vo-video-filter"
      }, /*#__PURE__*/_react["default"].createElement(_components.Input, {
        id: "vo-overlay-search",
        type: "search",
        icon: "su-search",
        placeholder: (0, _utils.translate)('scale_videooptimizer.search_videos'),
        value: this.search,
        onChange: this.handleSearch
      }), /*#__PURE__*/_react["default"].createElement(_TagFilter["default"], {
        tags: this.tags,
        value: this.activeTag,
        onChange: this.selectTag
      }), /*#__PURE__*/_react["default"].createElement(_components.Checkbox, {
        checked: this.readyOnly,
        onChange: this.setReadyOnly
      }, (0, _utils.translate)('scale_videooptimizer.ready_only'))), (this.search.trim() !== '' || this.readyOnly) && this.hasMore && /*#__PURE__*/_react["default"].createElement("div", {
        className: "vo-hint vo-hint--field",
        role: "status"
      }, (0, _utils.translate)('scale_videooptimizer.search_loaded_only')), this.loadingVideos ? /*#__PURE__*/_react["default"].createElement(_components.Loader, null) : videos.length === 0 ? /*#__PURE__*/_react["default"].createElement("div", {
        className: "vo-empty"
      }, (0, _utils.translate)('scale_videooptimizer.no_matches')) : /*#__PURE__*/_react["default"].createElement("div", {
        className: "vo-video-grid"
      }, videos.map(function (video) {
        var poster = (0, _api.posterFor)(video);
        var ready = video.status === 'ready';
        var failed = video.status === 'failed';
        return /*#__PURE__*/_react["default"].createElement("div", {
          key: video.uuid,
          className: "vo-video-item"
        }, /*#__PURE__*/_react["default"].createElement("button", {
          type: "button",
          className: "vo-video",
          disabled: !ready,
          onClick: ready ? function () {
            return _this6.chooseVideo(video);
          } : undefined
        }, poster ? /*#__PURE__*/_react["default"].createElement("img", {
          src: (0, _api.bustCache)(poster),
          alt: video.title || ''
        }) : /*#__PURE__*/_react["default"].createElement("span", {
          className: "vo-video-ph"
        }, "\u25B6"), /*#__PURE__*/_react["default"].createElement("span", {
          className: "vo-video-title"
        }, video.title || video.uuid), /*#__PURE__*/_react["default"].createElement("span", {
          className: 'vo-video-status vo-video-status--' + (ready ? 'ready' : failed ? 'failed' : 'processing'),
          title: failed && video.error ? String(video.error) : undefined
        }, ready ? '' : (0, _utils.translate)(failed ? 'scale_videooptimizer.status_failed' : 'scale_videooptimizer.processing'))), /*#__PURE__*/_react["default"].createElement("button", {
          type: "button",
          className: "vo-video-manage",
          title: (0, _utils.translate)('scale_videooptimizer.manage'),
          onClick: function onClick(event) {
            event.stopPropagation();
            _this6.manage(video);
          }
        }, "\u2699"));
      })), this.hasMore && !this.loadingVideos && /*#__PURE__*/_react["default"].createElement("div", {
        className: "vo-load-more"
      }, /*#__PURE__*/_react["default"].createElement(_components.Button, {
        skin: "secondary",
        onClick: this.loadMore,
        loading: this.loadingMore
      }, (0, _utils.translate)('scale_videooptimizer.load_more'))));
    }
  }, {
    key: "renderUploadTab",
    value: function renderUploadTab() {
      // Upload and URL ingest need a target library — only available once a folder is selected.
      if (!this.activeLibraryId) {
        return /*#__PURE__*/_react["default"].createElement("div", {
          className: "vo-hint"
        }, (0, _utils.translate)('scale_videooptimizer.select_library_hint'));
      }
      return /*#__PURE__*/_react["default"].createElement("div", {
        className: "vo-uploader"
      }, /*#__PURE__*/_react["default"].createElement("p", {
        className: "vo-hint"
      }, (0, _utils.translate)('scale_videooptimizer.upload_hint')), /*#__PURE__*/_react["default"].createElement(_components.FileUploadButton, {
        accept: "video/*",
        disabled: this.uploading,
        onUpload: this.handleFileChange,
        icon: "su-upload"
      }, (0, _utils.translate)('scale_videooptimizer.upload_file')), /*#__PURE__*/_react["default"].createElement(_UploadProgress["default"], {
        status: this.uploadStatus,
        percent: this.uploadPercent,
        onCancel: this.uploadCancellable ? this.cancelUpload : null
      }), this.uploading && this.uploadSlow && /*#__PURE__*/_react["default"].createElement("div", {
        className: "vo-hint"
      }, (0, _utils.translate)('scale_videooptimizer.processing_slow_hint')), /*#__PURE__*/_react["default"].createElement(_FormField["default"], {
        id: "vo-overlay-ingest-url",
        label: (0, _utils.translate)('scale_videooptimizer.ingest_from_url'),
        help: (0, _utils.translate)('scale_videooptimizer.ingest_url_help')
      }, /*#__PURE__*/_react["default"].createElement(_components.Input, {
        id: "vo-overlay-ingest-url",
        type: "url",
        placeholder: (0, _utils.translate)('scale_videooptimizer.source_url'),
        value: this.ingestSourceUrl,
        disabled: this.ingesting,
        onChange: this.handleIngestUrlChange
      }), /*#__PURE__*/_react["default"].createElement(_components.Input, {
        id: "vo-overlay-ingest-title",
        placeholder: (0, _utils.translate)('sulu_admin.title'),
        value: this.ingestTitle,
        disabled: this.ingesting,
        onChange: this.handleIngestTitleChange
      })), /*#__PURE__*/_react["default"].createElement(_PlatformLinkHint["default"], {
        url: this.ingestSourceUrl
      }), /*#__PURE__*/_react["default"].createElement("div", {
        className: "vo-actions"
      }, /*#__PURE__*/_react["default"].createElement(_components.Button, {
        skin: "secondary",
        onClick: this.startIngest,
        loading: this.ingesting,
        disabled: !this.ingestSourceUrl.trim()
      }, (0, _utils.translate)('scale_videooptimizer.ingest'))), this.ingestStatus && /*#__PURE__*/_react["default"].createElement("div", {
        className: "vo-upload-status",
        role: "status"
      }, this.ingestStatus), this.ingesting && this.ingestSlow && /*#__PURE__*/_react["default"].createElement("div", {
        className: "vo-hint"
      }, (0, _utils.translate)('scale_videooptimizer.processing_slow_hint')));
    }
  }, {
    key: "render",
    value: function render() {
      var _this$props = this.props,
        open = _this$props.open,
        onClose = _this$props.onClose;
      return /*#__PURE__*/_react["default"].createElement(_components.Overlay, {
        open: open,
        onClose: onClose,
        title: (0, _utils.translate)('scale_videooptimizer.select_video'),
        actions: [{
          title: (0, _utils.translate)('sulu_admin.cancel'),
          onClick: onClose
        }],
        size: "large"
      }, /*#__PURE__*/_react["default"].createElement("div", {
        className: "vo-overlay"
      }, /*#__PURE__*/_react["default"].createElement(_Feedback["default"], {
        error: this.error,
        info: this.info,
        success: null,
        onClose: this.clearError
      }), this.loading ? /*#__PURE__*/_react["default"].createElement(_components.Loader, null) : /*#__PURE__*/_react["default"].createElement(_react["default"].Fragment, null, (0, _permissions.can)('videos', 'add') && /*#__PURE__*/_react["default"].createElement(_components.Tabs, {
        selectedIndex: this.tab,
        onSelect: this.setTab,
        type: "inline"
      }, /*#__PURE__*/_react["default"].createElement(_components.Tabs.Tab, null, (0, _utils.translate)('scale_videooptimizer.tab_select')), /*#__PURE__*/_react["default"].createElement(_components.Tabs.Tab, null, (0, _utils.translate)('scale_videooptimizer.tab_upload'))), this.libraries.length === 0 ? /*#__PURE__*/_react["default"].createElement("div", {
        className: "vo-empty"
      }, (0, _utils.translate)('scale_videooptimizer.not_configured')) : /*#__PURE__*/_react["default"].createElement(_react["default"].Fragment, null, this.renderFolders(), this.tab === 0 || !(0, _permissions.can)('videos', 'add') ? this.renderSelectTab() : this.renderUploadTab()))));
    }
  }]);
}(_react["default"].Component), _descriptor = _applyDecoratedDescriptor(_class2.prototype, "tab", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return 0;
  }
}), _descriptor2 = _applyDecoratedDescriptor(_class2.prototype, "loading", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return true;
  }
}), _descriptor3 = _applyDecoratedDescriptor(_class2.prototype, "libraries", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return [];
  }
}), _descriptor4 = _applyDecoratedDescriptor(_class2.prototype, "activeLibraryId", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return null;
  }
}), _descriptor5 = _applyDecoratedDescriptor(_class2.prototype, "videos", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return [];
  }
}), _descriptor6 = _applyDecoratedDescriptor(_class2.prototype, "hasMore", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return false;
  }
}), _descriptor7 = _applyDecoratedDescriptor(_class2.prototype, "tags", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return [];
  }
}), _descriptor8 = _applyDecoratedDescriptor(_class2.prototype, "activeTag", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return '';
  }
}), _descriptor9 = _applyDecoratedDescriptor(_class2.prototype, "loadingMore", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return false;
  }
}), _descriptor0 = _applyDecoratedDescriptor(_class2.prototype, "loadingVideos", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return false;
  }
}), _descriptor1 = _applyDecoratedDescriptor(_class2.prototype, "uploading", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return false;
  }
}), _descriptor10 = _applyDecoratedDescriptor(_class2.prototype, "uploadStatus", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return null;
  }
}), _descriptor11 = _applyDecoratedDescriptor(_class2.prototype, "uploadPercent", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return null;
  }
}), _descriptor12 = _applyDecoratedDescriptor(_class2.prototype, "uploadCancellable", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return false;
  }
}), _descriptor13 = _applyDecoratedDescriptor(_class2.prototype, "ingestSourceUrl", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return '';
  }
}), _descriptor14 = _applyDecoratedDescriptor(_class2.prototype, "ingestTitle", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return '';
  }
}), _descriptor15 = _applyDecoratedDescriptor(_class2.prototype, "ingesting", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return false;
  }
}), _descriptor16 = _applyDecoratedDescriptor(_class2.prototype, "ingestStatus", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return null;
  }
}), _descriptor17 = _applyDecoratedDescriptor(_class2.prototype, "uploadSlow", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return false;
  }
}), _descriptor18 = _applyDecoratedDescriptor(_class2.prototype, "ingestSlow", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return false;
  }
}), _descriptor19 = _applyDecoratedDescriptor(_class2.prototype, "error", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return null;
  }
}), _descriptor20 = _applyDecoratedDescriptor(_class2.prototype, "info", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return null;
  }
}), _descriptor21 = _applyDecoratedDescriptor(_class2.prototype, "search", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return '';
  }
}), _descriptor22 = _applyDecoratedDescriptor(_class2.prototype, "readyOnly", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return false;
  }
}), _descriptor23 = _applyDecoratedDescriptor(_class2.prototype, "managing", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return null;
  }
}), _applyDecoratedDescriptor(_class2.prototype, "abortUpload", [_mobx.action], Object.getOwnPropertyDescriptor(_class2.prototype, "abortUpload"), _class2.prototype), _descriptor24 = _applyDecoratedDescriptor(_class2.prototype, "cancelUpload", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this7 = this;
    return function () {
      _this7.abortUpload();
    };
  }
}), _descriptor25 = _applyDecoratedDescriptor(_class2.prototype, "setLoading", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this8 = this;
    return function (value) {
      _this8.loading = value;
      _this8.error = null;
      _this8.info = null;
    };
  }
}), _descriptor26 = _applyDecoratedDescriptor(_class2.prototype, "selectLibrary", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this9 = this;
    return function (id) {
      _this9.activeLibraryId = id;
      _this9.search = '';
      _this9.readyOnly = false;
      _this9.managing = null;
      _this9.error = null;
      _this9.info = null;
      _this9.pager.load(_this9.filters());
    };
  }
}), _descriptor27 = _applyDecoratedDescriptor(_class2.prototype, "showAll", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this0 = this;
    return function () {
      _this0.activeLibraryId = null;
      _this0.managing = null;
      _this0.error = null;
      _this0.info = null;
      _this0.pager.load(_this0.filters());
    };
  }
}), _descriptor28 = _applyDecoratedDescriptor(_class2.prototype, "selectTag", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this1 = this;
    return function (tag) {
      _this1.activeTag = tag;
      _this1.error = null;
      _this1.pager.load(_this1.filters());
    };
  }
}), _descriptor29 = _applyDecoratedDescriptor(_class2.prototype, "loadMore", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this10 = this;
    return function () {
      _this10.pager.loadMore();
    };
  }
}), _descriptor30 = _applyDecoratedDescriptor(_class2.prototype, "clearError", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this11 = this;
    return function () {
      _this11.error = null;
      _this11.info = null;
    };
  }
}), _descriptor31 = _applyDecoratedDescriptor(_class2.prototype, "setTab", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this12 = this;
    return function (tab) {
      _this12.tab = tab;
    };
  }
}), _descriptor32 = _applyDecoratedDescriptor(_class2.prototype, "handleSearch", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this13 = this;
    return function (value) {
      _this13.search = value || '';
    };
  }
}), _descriptor33 = _applyDecoratedDescriptor(_class2.prototype, "setReadyOnly", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this14 = this;
    return function (checked) {
      _this14.readyOnly = !!checked;
    };
  }
}), _descriptor34 = _applyDecoratedDescriptor(_class2.prototype, "manage", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this15 = this;
    return function (video) {
      _this15.managing = video;
    };
  }
}), _descriptor35 = _applyDecoratedDescriptor(_class2.prototype, "closeManage", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this16 = this;
    return function () {
      _this16.managing = null;
    };
  }
}), _descriptor36 = _applyDecoratedDescriptor(_class2.prototype, "updateManaged", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this17 = this;
    return function (video) {
      _this17.managing = video;
      _this17.pager.replace(video);
    };
  }
}), _descriptor37 = _applyDecoratedDescriptor(_class2.prototype, "afterDelete", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this18 = this;
    return function () {
      var id = _this18.managing.uuid;
      _this18.managing = null;
      _this18.pager.remove(id);
    };
  }
}), _descriptor38 = _applyDecoratedDescriptor(_class2.prototype, "startUpload", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this19 = this;
    return function (file) {
      _this19.abortUpload();
      var controller = new AbortController();
      _this19.uploadController = controller;
      _this19.uploading = true;
      _this19.uploadSlow = false;
      _this19.error = null;
      _this19.uploadStatus = (0, _utils.translate)('scale_videooptimizer.uploading');
      _this19.uploadPercent = 0;
      _this19.uploadCancellable = true;
      (0, _api.initiateUpload)({
        libraryId: _this19.activeLibraryId,
        filename: file.name,
        contentType: file.type || 'application/octet-stream',
        fileSize: file.size
      }).then(function (upload) {
        return (0, _api.uploadParts)(file, upload.parts || [], upload.partSize, controller.signal, (0, _mobx.action)(function (done, total) {
          if (_this19.uploadController === controller) {
            _this19.uploadPercent = Math.round(done / total * 100);
          }
        })).then(function (parts) {
          if (controller.signal.aborted) {
            throw (0, _api.abortError)();
          }
          // Past this point the video is being created: Cancel would only leave a stray upload.
          (0, _mobx.action)(function () {
            _this19.uploadCancellable = false;
          })();
          return (0, _api.completeUpload)({
            libraryId: _this19.activeLibraryId,
            uuid: upload.uuid,
            key: upload.key,
            uploadId: upload.uploadId,
            title: file.name,
            parts: parts
          });
        }).then((0, _mobx.action)(function () {
          if (_this19.uploadController !== controller) {
            throw (0, _api.abortError)();
          }
          _this19.uploadStatus = (0, _utils.translate)('scale_videooptimizer.processing');
          _this19.uploadPercent = null;
          _this19.uploadCancellable = false;
        })).then(function () {
          return (0, _api.pollVideo)(upload.uuid, function (v) {
            return v.status === 'ready' || v.status === 'failed';
          }, {
            signal: controller.signal,
            onTick: _this19.slowHintTicker('uploadSlow')
          });
        }).then((0, _mobx.action)(function (video) {
          if (_this19.uploadController !== controller) {
            return;
          }
          _this19.uploadController = null;
          _this19.uploadSlow = false;
          _this19.uploading = false;
          _this19.uploadStatus = null;
          _this19.uploadPercent = null;
          _this19.uploadCancellable = false;
          if (video.status === 'failed') {
            _this19.error = (0, _api.failureMessage)(video);
            return;
          }
          _this19.chooseVideo(video);
        }));
      })["catch"]((0, _mobx.action)(function (e) {
        // Superseded, aborted or unmounted: a newer upload or the closed view owns the state.
        if (_this19.uploadController !== controller || (0, _api.isAbortError)(e)) {
          return;
        }
        _this19.uploadController = null;
        _this19.uploadSlow = false;
        _this19.uploading = false;
        _this19.uploadStatus = null;
        _this19.uploadPercent = null;
        _this19.uploadCancellable = false;
        _this19.error = (0, _api.errorText)(e);
      }));
    };
  }
}), _descriptor39 = _applyDecoratedDescriptor(_class2.prototype, "handleIngestUrlChange", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this20 = this;
    return function (value) {
      _this20.ingestSourceUrl = value || '';
    };
  }
}), _descriptor40 = _applyDecoratedDescriptor(_class2.prototype, "handleIngestTitleChange", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this21 = this;
    return function (value) {
      _this21.ingestTitle = value || '';
    };
  }
}), _descriptor41 = _applyDecoratedDescriptor(_class2.prototype, "startIngest", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this22 = this;
    return function () {
      if (!_this22.ingestSourceUrl.trim() || !_this22.activeLibraryId) {
        return;
      }
      if ((0, _api.isVideoPlatformUrl)(_this22.ingestSourceUrl)) {
        // The button stays enabled (a disabled one is skipped by Tab): explain instead, in the status live region.
        _this22.error = null;
        _this22.info = (0, _utils.translate)('scale_videooptimizer.ingest_platform_link');
        return;
      }
      _this22.ingesting = true;
      _this22.ingestSlow = false;
      _this22.error = null;
      _this22.info = null;
      _this22.ingestStatus = (0, _utils.translate)('scale_videooptimizer.processing');
      (0, _api.ingestVideoUrl)({
        library_id: _this22.activeLibraryId,
        source_url: _this22.ingestSourceUrl.trim(),
        title: _this22.ingestTitle.trim() || undefined
      }).then(function (result) {
        return (0, _api.pollVideo)(result.uuid, function (v) {
          return v.status === 'ready' || v.status === 'failed';
        }, {
          onTick: _this22.slowHintTicker('ingestSlow')
        }).then((0, _mobx.action)(function (video) {
          _this22.ingesting = false;
          _this22.ingestStatus = null;
          _this22.ingestSlow = false;
          if (video.status === 'failed') {
            _this22.error = (0, _api.failureMessage)(video);
            return;
          }
          _this22.ingestSourceUrl = '';
          _this22.ingestTitle = '';
          _this22.chooseVideo(video);
        }));
      })["catch"]((0, _mobx.action)(function (e) {
        _this22.ingesting = false;
        _this22.ingestStatus = null;
        _this22.ingestSlow = false;
        var feedback = (0, _api.ingestFeedback)(e);
        _this22.error = feedback.info ? null : feedback.text;
        _this22.info = feedback.info ? feedback.text : null;
      }));
    };
  }
}), _class2)) || _class;
var _default = exports["default"] = VideoSelectionOverlay;