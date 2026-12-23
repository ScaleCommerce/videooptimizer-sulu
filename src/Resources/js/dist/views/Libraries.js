"use strict";

function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
require("core-js/modules/es.symbol.iterator.js");
require("core-js/modules/es.symbol.to-primitive.js");
require("core-js/modules/es.array.from.js");
require("core-js/modules/es.array.reduce.js");
require("core-js/modules/es.array.reverse.js");
require("core-js/modules/es.date.to-primitive.js");
require("core-js/modules/es.number.constructor.js");
require("core-js/modules/es.object.create.js");
require("core-js/modules/es.object.define-property.js");
require("core-js/modules/es.object.get-prototype-of.js");
require("core-js/modules/es.object.keys.js");
require("core-js/modules/es.object.set-prototype-of.js");
require("core-js/modules/es.reflect.construct.js");
require("core-js/modules/es.regexp.exec.js");
require("core-js/modules/es.regexp.test.js");
require("core-js/modules/es.regexp.to-string.js");
require("core-js/modules/esnext.iterator.reduce.js");
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports["default"] = void 0;
require("core-js/modules/es.symbol.js");
require("core-js/modules/es.symbol.description.js");
require("core-js/modules/es.array.concat.js");
require("core-js/modules/es.array.filter.js");
require("core-js/modules/es.array.find.js");
require("core-js/modules/es.array.for-each.js");
require("core-js/modules/es.array.includes.js");
require("core-js/modules/es.array.is-array.js");
require("core-js/modules/es.array.iterator.js");
require("core-js/modules/es.array.join.js");
require("core-js/modules/es.array.map.js");
require("core-js/modules/es.array.slice.js");
require("core-js/modules/es.array.some.js");
require("core-js/modules/es.array.sort.js");
require("core-js/modules/es.date.to-string.js");
require("core-js/modules/es.function.bind.js");
require("core-js/modules/es.function.name.js");
require("core-js/modules/es.object.assign.js");
require("core-js/modules/es.object.get-own-property-descriptor.js");
require("core-js/modules/es.object.to-string.js");
require("core-js/modules/es.set.js");
require("core-js/modules/es.string.includes.js");
require("core-js/modules/es.string.iterator.js");
require("core-js/modules/es.string.trim.js");
require("core-js/modules/esnext.iterator.constructor.js");
require("core-js/modules/esnext.iterator.filter.js");
require("core-js/modules/esnext.iterator.find.js");
require("core-js/modules/esnext.iterator.for-each.js");
require("core-js/modules/esnext.iterator.map.js");
require("core-js/modules/esnext.iterator.some.js");
require("core-js/modules/web.dom-collections.for-each.js");
require("core-js/modules/web.dom-collections.iterator.js");
var _react = _interopRequireDefault(require("react"));
var _mobxReact = require("mobx-react");
var _mobx = require("mobx");
var _components = require("sulu-admin-bundle/components");
var _Hint = _interopRequireDefault(require("sulu-admin-bundle/components/Hint"));
var _containers = require("sulu-admin-bundle/containers");
var _FolderList = _interopRequireDefault(require("sulu-admin-bundle/components/FolderList"));
var _utils = require("sulu-admin-bundle/utils");
var _api = require("../services/api");
var _permissions = require("../services/permissions");
var _routing = require("../services/routing");
var _format = require("../services/format");
var _ladder = require("../services/ladder");
var _locale = require("../services/locale");
var _SavingsSummary = _interopRequireDefault(require("../components/SavingsSummary"));
var _Feedback = _interopRequireDefault(require("../components/Feedback"));
var _ApiNotice = _interopRequireDefault(require("../components/ApiNotice"));
var _FormField = _interopRequireDefault(require("../components/FormField"));
var _class, _class2, _descriptor, _descriptor2, _descriptor3, _descriptor4, _descriptor5, _descriptor6, _descriptor7, _descriptor8, _descriptor9, _descriptor0, _descriptor1, _descriptor10, _descriptor11, _descriptor12, _descriptor13, _descriptor14, _descriptor15, _descriptor16, _descriptor17, _descriptor18, _descriptor19, _descriptor20, _descriptor21, _descriptor22, _descriptor23, _descriptor24, _descriptor25, _descriptor26, _descriptor27, _descriptor28, _descriptor29, _descriptor30, _descriptor31, _descriptor32, _descriptor33, _descriptor34, _descriptor35, _descriptor36, _descriptor37, _descriptor38;
function _interopRequireDefault(e) { return e && e.__esModule ? e : { "default": e }; }
function _toConsumableArray(r) { return _arrayWithoutHoles(r) || _iterableToArray(r) || _unsupportedIterableToArray(r) || _nonIterableSpread(); }
function _nonIterableSpread() { throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _iterableToArray(r) { if ("undefined" != typeof Symbol && null != r[Symbol.iterator] || null != r["@@iterator"]) return Array.from(r); }
function _arrayWithoutHoles(r) { if (Array.isArray(r)) return _arrayLikeToArray(r); }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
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
var CREATE_ID = '__new__';
function formatDate(value) {
  if (!value) {
    return '—';
  }
  var date = new Date(value);
  return isNaN(date.getTime()) ? value : date.toLocaleDateString((0, _locale.userLocale)());
}
var Libraries = (0, _mobxReact.observer)(_class = (_class2 = /*#__PURE__*/function (_React$Component) {
  function Libraries() {
    var _this;
    _classCallCheck(this, Libraries);
    for (var _len = arguments.length, args = new Array(_len), _key = 0; _key < _len; _key++) {
      args[_key] = arguments[_key];
    }
    _this = _callSuper(this, Libraries, [].concat(args));
    _initializerDefineProperty(_this, "loading", _descriptor, _this);
    _initializerDefineProperty(_this, "libraries", _descriptor2, _this);
    // {codecs: [{key,label,access,available}], resolutions: [...]} — org-wide encoding options.
    _initializerDefineProperty(_this, "encodings", _descriptor3, _this);
    // The open library lives in the URL (?library=<id>, or `__new__` for the create form), bound to the router, so
    // the browser's back button and links work: null = the list.
    _this.activeBox = _mobx.observable.box(undefined);
    _this.disposers = [];
    // Shared cockpit form state (create and edit).
    _initializerDefineProperty(_this, "formName", _descriptor4, _this);
    _initializerDefineProperty(_this, "formDescription", _descriptor5, _this);
    _initializerDefineProperty(_this, "selectedCodecs", _descriptor6, _this);
    _initializerDefineProperty(_this, "selectedResolutions", _descriptor7, _this);
    // The ladder the edit form was filled with: only what differs from it is a change of the user.
    _initializerDefineProperty(_this, "loadedLadder", _descriptor8, _this);
    // A save that removes options and waits for the confirmation: {id, payload, options, narrowsAll, qualityChanged}.
    // `payload` is without the ladder: that is planned again on confirm, from the library as stored then.
    _initializerDefineProperty(_this, "removal", _descriptor9, _this);
    _initializerDefineProperty(_this, "formQuality", _descriptor0, _this);
    _initializerDefineProperty(_this, "saving", _descriptor1, _this);
    _initializerDefineProperty(_this, "error", _descriptor10, _this);
    _initializerDefineProperty(_this, "success", _descriptor11, _this);
    // Loading the libraries failed (e.g. token rejected): no "new library" or "select" hints next to the error.
    _initializerDefineProperty(_this, "loadFailed", _descriptor12, _this);
    _initializerDefineProperty(_this, "deleteId", _descriptor13, _this);
    _initializerDefineProperty(_this, "deleting", _descriptor14, _this);
    _initializerDefineProperty(_this, "reprocessId", _descriptor15, _this);
    _initializerDefineProperty(_this, "reprocessing", _descriptor16, _this);
    // "Re-encode all qualities" in the reprocess dialog; pre-ticked after the quality mode changed.
    _initializerDefineProperty(_this, "forceReprocess", _descriptor17, _this);
    _initializerDefineProperty(_this, "forceReprocessSuggestedFor", _descriptor18, _this);
    // The URL changed (back button, link, toolbar): fill the form for the library it names.
    _this.handleRoute = function () {
      var keep = _this.keepFeedback;
      _this.keepFeedback = false;
      if (!_this.loading) {
        _this.fillForm(keep);
      }
    };
    // The next route change was caused by a save/delete here: its success message must survive the refill.
    _this.keepFeedback = false;
    _this.openSettings = function () {
      var router = _this.props.router;
      if (router) {
        router.navigate('scale_videooptimizer.settings');
      }
    };
    _initializerDefineProperty(_this, "load", _descriptor19, _this);
    // Opening a library or the create form only changes the URL; the reaction fills the form.
    _initializerDefineProperty(_this, "selectLibrary", _descriptor20, _this);
    _initializerDefineProperty(_this, "startCreate", _descriptor21, _this);
    _initializerDefineProperty(_this, "closeCockpit", _descriptor22, _this);
    _initializerDefineProperty(_this, "handleNameChange", _descriptor23, _this);
    _initializerDefineProperty(_this, "handleDescriptionChange", _descriptor24, _this);
    _initializerDefineProperty(_this, "handleQualityChange", _descriptor25, _this);
    _initializerDefineProperty(_this, "toggleCodec", _descriptor26, _this);
    _initializerDefineProperty(_this, "toggleResolution", _descriptor27, _this);
    _initializerDefineProperty(_this, "save", _descriptor28, _this);
    _initializerDefineProperty(_this, "confirmRemoval", _descriptor29, _this);
    _initializerDefineProperty(_this, "cancelRemoval", _descriptor30, _this);
    _initializerDefineProperty(_this, "askDelete", _descriptor31, _this);
    _initializerDefineProperty(_this, "cancelDelete", _descriptor32, _this);
    _initializerDefineProperty(_this, "confirmDelete", _descriptor33, _this);
    _initializerDefineProperty(_this, "askReprocess", _descriptor34, _this);
    _initializerDefineProperty(_this, "setForceReprocess", _descriptor35, _this);
    _initializerDefineProperty(_this, "cancelReprocess", _descriptor36, _this);
    _initializerDefineProperty(_this, "confirmReprocess", _descriptor37, _this);
    _initializerDefineProperty(_this, "clearFeedback", _descriptor38, _this);
    return _this;
  }
  _inherits(Libraries, _React$Component);
  return _createClass(Libraries, [{
    key: "activeId",
    get: function get() {
      return this.activeBox.get();
    }
  }, {
    key: "componentDidMount",
    value: function componentDidMount() {
      var _this2 = this;
      var router = this.props.router;
      if (router) {
        router.bind('library', this.activeBox, undefined);
      }
      this.disposers = [(0, _mobx.reaction)(function () {
        return _this2.activeBox.get();
      }, this.handleRoute)];
      this.load();
    }
  }, {
    key: "componentWillUnmount",
    value: function componentWillUnmount() {
      this.disposers.forEach(function (dispose) {
        return dispose();
      });
      this.disposers = [];
    }
  }, {
    key: "activeLibrary",
    get: function get() {
      var _this3 = this;
      if (!this.activeId || this.activeId === CREATE_ID) {
        return null;
      }
      return this.libraries.find(function (library) {
        return library.id === _this3.activeId;
      }) || null;
    }

    // A delivery-only library (media_managed === false) can't change its ladder or reprocess.
  }, {
    key: "mediaManaged",
    get: function get() {
      var library = this.activeLibrary;
      return !library || library.media_managed !== false;
    }

    // A library without stored resolutions has all of them: tick them once the options are known.
  }, {
    key: "selectAllResolutions",
    value: function selectAllResolutions() {
      var library = this.activeLibrary;
      if (library && !(0, _ladder.splitKeys)(library.resolutions).length && !this.selectedResolutions.length) {
        var all = (0, _ladder.storedKeys)(library, 'resolutions', this.encodings);
        this.selectedResolutions = all;
        this.loadedLadder = {
          codecs: this.loadedLadder.codecs,
          resolutions: all
        };
      }
    }
  }, {
    key: "fillForm",
    value:
    // Fills the form from the library named by the URL (an unknown id falls back to the list).
    function fillForm() {
      var _this4 = this;
      var keepFeedback = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : false;
      var id = this.activeBox.get();
      this.removal = null;
      if (!keepFeedback) {
        this.success = null;
        this.error = null;
      }
      if (id === CREATE_ID) {
        if (!(0, _permissions.can)('libraries', 'add')) {
          (0, _routing.replaceRoute)(this.props.router, function () {
            return _this4.activeBox.set(undefined);
          });
          return;
        }
        this.formName = '';
        this.formDescription = '';
        this.selectedCodecs = [];
        this.selectedResolutions = [];
        this.formQuality = 'performance';
        return;
      }
      if (!id) {
        return;
      }
      var library = this.libraries.find(function (l) {
        return l.id === id;
      });
      if (!library) {
        (0, _routing.replaceRoute)(this.props.router, function () {
          return _this4.activeBox.set(undefined);
        });
        return;
      }
      this.formName = library.name || '';
      this.formDescription = library.description || '';
      this.selectedCodecs = (0, _ladder.storedKeys)(library, 'codecs', this.encodings);
      this.selectedResolutions = (0, _ladder.storedKeys)(library, 'resolutions', this.encodings);
      this.loadedLadder = {
        codecs: this.selectedCodecs.slice(),
        resolutions: this.selectedResolutions.slice()
      };
      this.formQuality = library.encoding_quality || 'performance';
    }
  }, {
    key: "ladderValue",
    value:
    // The API's comma-separated form of the selected keys, in the catalog order.
    function ladderValue(group, selected) {
      return (0, _ladder.joinKeys)(this.encodings[group], selected.slice());
    }
  }, {
    key: "groupChanged",
    value: function groupChanged(group) {
      var selected = group === 'codecs' ? this.selectedCodecs : this.selectedResolutions;
      return !(0, _ladder.sameKeys)(this.loadedLadder[group].slice(), selected.slice());
    }

    // True when the in-form ladder differs from the one the form was loaded with.
  }, {
    key: "ladderChanged",
    value: function ladderChanged() {
      return !!this.activeLibrary && this.mediaManaged && (this.groupChanged('codecs') || this.groupChanged('resolutions'));
    }

    // An empty list is never saved: the API would read it as "default codec" or "all resolutions".
  }, {
    key: "ladderEmpty",
    value: function ladderEmpty() {
      return this.ladderChanged() && (this.groupChanged('codecs') && !this.selectedCodecs.length || this.groupChanged('resolutions') && !this.selectedResolutions.length);
    }

    // True when the in-form quality mode differs from the saved library: finished renditions are
    // then only re-encoded by a forced reprocess.
  }, {
    key: "qualityChanged",
    value: function qualityChanged() {
      var library = this.activeLibrary;
      return !!library && (library.encoding_quality || 'performance') !== this.formQuality;
    }

    // Reloads the list and selects `selectId`; `success` is shown after the selection (which clears feedback).
  }, {
    key: "reload",
    value: function reload(selectId) {
      var _this5 = this;
      var success = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : null;
      (0, _api.getLibraries)().then((0, _mobx.action)(function (libraries) {
        _this5.libraries = libraries;
        var target = selectId && libraries.some(function (l) {
          return l.id === selectId;
        }) ? selectId : undefined;
        if (_this5.activeBox.get() === target) {
          // No route change: the form is refilled here.
          _this5.fillForm(true);
        } else {
          _this5.keepFeedback = true;
          // After a delete the library's page must not stay in the history.
          (0, _routing.replaceRoute)(_this5.props.router, function () {
            return _this5.activeBox.set(target);
          });
        }
        _this5.success = success;
      }))["catch"]((0, _mobx.action)(function (e) {
        _this5.error = e.message || String(e);
      }));
    }
  }, {
    key: "saveLadder",
    value:
    // Compares with the stored state first: others may have changed the library meanwhile. `confirmed` is the
    // removal the editor agreed to; anything else that would be removed is asked again.
    function saveLadder(id, payload, qualityChanged) {
      var _this6 = this;
      var confirmed = arguments.length > 3 && arguments[3] !== undefined ? arguments[3] : null;
      (0, _api.getLibraries)().then((0, _mobx.action)(function (libraries) {
        if (_this6.activeId !== id) {
          _this6.saving = false;
          return;
        }
        var fresh = libraries.find(function (library) {
          return library.id === id;
        });
        if (!fresh) {
          _this6.saving = false;
          _this6.error = (0, _utils.translate)('scale_videooptimizer.error_not_found');
          return;
        }
        var plan = (0, _ladder.planLadder)({
          loaded: {
            codecs: _this6.loadedLadder.codecs.slice(),
            resolutions: _this6.loadedLadder.resolutions.slice()
          },
          selected: {
            codecs: _this6.selectedCodecs.slice(),
            resolutions: _this6.selectedResolutions.slice()
          },
          fresh: fresh,
          catalog: _this6.encodings
        });
        // The form takes over the stored state, so it shows what a locked option refers to.
        if (plan.keys) {
          _this6.loadedLadder = plan.stored;
          _this6.selectedCodecs = plan.keys.codecs;
          _this6.selectedResolutions = plan.keys.resolutions;
        }
        if (plan.error) {
          _this6.saving = false;
          if (plan.error === 'locked') {
            _this6.error = (0, _utils.translate)('scale_videooptimizer.ladder_locked', {
              options: plan.options.join(', ')
            });
          } else {
            _this6.error = (0, _utils.translate)(plan.error === 'empty' ? 'scale_videooptimizer.ladder_empty_hint' : 'scale_videooptimizer.ladder_unreadable');
          }
          return;
        }
        var options = plan.removed.slice().sort().join(', ');
        if (options && !(confirmed && confirmed.options === options && confirmed.narrowsAll === plan.narrowsAll)) {
          _this6.saving = false;
          _this6.removal = {
            id: id,
            payload: payload,
            options: options,
            narrowsAll: plan.narrowsAll,
            qualityChanged: qualityChanged
          };
          return;
        }
        _this6.update(id, Object.assign({}, payload, plan.payload), qualityChanged);
      }))["catch"]((0, _mobx.action)(function (e) {
        _this6.saving = false;
        _this6.error = (0, _utils.translate)('scale_videooptimizer.ladder_unreadable') + ' ' + (e.message || String(e));
      }));
    }
  }, {
    key: "update",
    value: function update(id, payload, qualityChanged) {
      var _this7 = this;
      this.saving = true;
      (0, _api.updateLibrary)(id, payload).then((0, _mobx.action)(function () {
        _this7.saving = false;
        if (qualityChanged) {
          _this7.forceReprocessSuggestedFor = id;
        }
        _this7.reload(id, (0, _utils.translate)('scale_videooptimizer.library_saved'));
      }))["catch"]((0, _mobx.action)(function (e) {
        _this7.saving = false;
        _this7.error = e.message || String(e);
      }));
    }
  }, {
    key: "renderRail",
    value: function renderRail() {
      var folders = this.libraries.map(function (library) {
        return /*#__PURE__*/_react["default"].createElement(_FolderList["default"].Folder, {
          key: library.id,
          id: library.id,
          title: library.name,
          info: (0, _utils.translate)('scale_videooptimizer.library_videos_count', {
            count: library.video_count || 0
          })
        });
      });
      return /*#__PURE__*/_react["default"].createElement(_FolderList["default"], {
        onFolderClick: this.selectLibrary
      }, folders);
    }
  }, {
    key: "renderLadderGroup",
    value: function renderLadderGroup(group, availableKeys, selected, onToggle) {
      var options = this.encodings[group] || [];
      var known = new Set(options.map(function (option) {
        return option.key;
      }));
      var allowed = Array.isArray(availableKeys) && availableKeys.length ? availableKeys : null;
      var readOnly = !this.mediaManaged || !(0, _permissions.can)('libraries', this.activeId === CREATE_ID ? 'add' : 'edit');
      // In edit mode the library's available_* list decides what's selectable; without it (or on
      // create) fall back to the org-wide "available" flag.
      var isSelectable = function isSelectable(option) {
        return allowed ? allowed.includes(option.key) : !!option.available;
      };

      // Stored options stay selectable: the API accepts them again after they were unticked.
      var stored = this.activeId === CREATE_ID ? [] : this.loadedLadder[group].slice();
      // Keys the encodings endpoint doesn't know are kept, and stay visible when unticked.
      var unknown = [].concat(_toConsumableArray(stored), _toConsumableArray(selected.filter(function (key) {
        return !stored.includes(key);
      }))).filter(function (key) {
        return !known.has(key);
      });
      return /*#__PURE__*/_react["default"].createElement("div", {
        className: "vo-chips",
        role: "group",
        "aria-labelledby": 'vo-library-' + group
      }, options.map(function (option) {
        var active = selected.includes(option.key);
        var selectable = isSelectable(option) || stored.includes(option.key);
        var interactive = !readOnly && (selectable || active);
        var locked = !selectable && !active;
        var isAddon = option.access === 'addon';
        var classNames = ['vo-chip'];
        if (active) {
          classNames.push('vo-chip--active');
        }
        if (locked) {
          classNames.push('vo-chip--locked');
        }
        return /*#__PURE__*/_react["default"].createElement("button", {
          key: option.key,
          type: "button",
          className: classNames.join(' '),
          disabled: !interactive,
          "aria-pressed": active,
          title: isAddon && !option.available ? (0, _utils.translate)('scale_videooptimizer.addon_hint') : undefined,
          onClick: interactive ? function () {
            return onToggle(option.key);
          } : undefined
        }, option.label || option.key, isAddon && /*#__PURE__*/_react["default"].createElement("span", {
          className: "vo-chip-badge"
        }, (0, _utils.translate)('scale_videooptimizer.addon')));
      }), unknown.map(function (key) {
        return /*#__PURE__*/_react["default"].createElement("button", {
          key: key,
          type: "button",
          className: selected.includes(key) ? 'vo-chip vo-chip--active' : 'vo-chip',
          "aria-pressed": selected.includes(key),
          disabled: readOnly,
          onClick: readOnly ? undefined : function () {
            return onToggle(key);
          }
        }, key);
      }));
    }
  }, {
    key: "renderCockpit",
    value: function renderCockpit() {
      var isNew = this.activeId === CREATE_ID;
      var library = this.activeLibrary;
      var mediaManaged = this.mediaManaged;
      var canSave = (0, _permissions.can)('libraries', isNew ? 'add' : 'edit');
      return /*#__PURE__*/_react["default"].createElement("div", {
        className: "vo-cockpit"
      }, /*#__PURE__*/_react["default"].createElement("div", {
        className: "vo-list-header"
      }, /*#__PURE__*/_react["default"].createElement("h1", null, isNew ? (0, _utils.translate)('scale_videooptimizer.new_library') : library ? library.name : '')), library && /*#__PURE__*/_react["default"].createElement("dl", {
        className: "vo-meta"
      }, /*#__PURE__*/_react["default"].createElement("div", {
        className: "vo-meta__row"
      }, /*#__PURE__*/_react["default"].createElement("dt", null, (0, _utils.translate)('scale_videooptimizer.videos_label')), /*#__PURE__*/_react["default"].createElement("dd", null, library.video_count || 0)), /*#__PURE__*/_react["default"].createElement("div", {
        className: "vo-meta__row"
      }, /*#__PURE__*/_react["default"].createElement("dt", null, (0, _utils.translate)('scale_videooptimizer.library_storage')), /*#__PURE__*/_react["default"].createElement("dd", null, (0, _format.formatBytes)(library.storage_usage || 0, (0, _locale.userLocale)()))), /*#__PURE__*/_react["default"].createElement("div", {
        className: "vo-meta__row"
      }, /*#__PURE__*/_react["default"].createElement("dt", null, (0, _utils.translate)('scale_videooptimizer.created')), /*#__PURE__*/_react["default"].createElement("dd", null, formatDate(library.created_at)))), library && !mediaManaged && /*#__PURE__*/_react["default"].createElement("span", {
        className: "vo-badge vo-badge--muted"
      }, (0, _utils.translate)('scale_videooptimizer.delivery_only')), /*#__PURE__*/_react["default"].createElement(_FormField["default"], {
        id: "vo-library-name",
        label: (0, _utils.translate)('scale_videooptimizer.library_name')
      }, /*#__PURE__*/_react["default"].createElement(_components.Input, {
        id: "vo-library-name",
        value: this.formName,
        onChange: this.handleNameChange,
        disabled: !canSave
      })), /*#__PURE__*/_react["default"].createElement(_FormField["default"], {
        id: "vo-library-description",
        label: (0, _utils.translate)('scale_videooptimizer.library_description')
      }, /*#__PURE__*/_react["default"].createElement(_components.Input, {
        id: "vo-library-description",
        value: this.formDescription,
        onChange: this.handleDescriptionChange,
        disabled: !canSave
      })), !mediaManaged ? /*#__PURE__*/_react["default"].createElement("div", {
        className: "vo-hint",
        style: {
          padding: '16px 0 0'
        }
      }, (0, _utils.translate)('scale_videooptimizer.delivery_only_hint')) : /*#__PURE__*/_react["default"].createElement(_react["default"].Fragment, null, /*#__PURE__*/_react["default"].createElement("span", {
        className: "vo-label",
        id: "vo-library-codecs"
      }, (0, _utils.translate)('scale_videooptimizer.codecs')), this.renderLadderGroup('codecs', library ? library.available_codecs : null, this.selectedCodecs, this.toggleCodec), /*#__PURE__*/_react["default"].createElement("span", {
        className: "vo-label",
        id: "vo-library-resolutions"
      }, (0, _utils.translate)('scale_videooptimizer.resolutions')), this.renderLadderGroup('resolutions', library ? library.available_resolutions : null, this.selectedResolutions, this.toggleResolution), /*#__PURE__*/_react["default"].createElement(_FormField["default"], {
        id: "vo-library-quality",
        label: (0, _utils.translate)('scale_videooptimizer.encoding_quality'),
        help: (0, _utils.translate)('scale_videooptimizer.encoding_quality_help') + (isNew ? '' : ' ' + (0, _utils.translate)('scale_videooptimizer.encoding_quality_apply_note')),
        group: true
      }, /*#__PURE__*/_react["default"].createElement(_components.SingleSelect, {
        value: this.formQuality,
        onChange: this.handleQualityChange,
        disabled: !canSave
      }, ['performance', 'quality'].map(function (value) {
        return /*#__PURE__*/_react["default"].createElement(_components.SingleSelect.Option, {
          key: value,
          value: value
        }, (0, _utils.translate)('scale_videooptimizer.encoding_quality_' + value));
      }))), !isNew && (this.qualityChanged() || this.forceReprocessSuggestedFor === this.activeId) && /*#__PURE__*/_react["default"].createElement("div", {
        className: "vo-hint",
        style: {
          padding: '12px 0 0'
        }
      }, (0, _utils.translate)('scale_videooptimizer.quality_reprocess_hint')), !isNew && this.ladderChanged() && /*#__PURE__*/_react["default"].createElement("div", {
        className: "vo-hint",
        style: {
          padding: '12px 0 0'
        }
      }, (0, _utils.translate)(this.ladderEmpty() ? 'scale_videooptimizer.ladder_empty_hint' : 'scale_videooptimizer.ladder_reprocess_hint'))));
    }
  }, {
    key: "render",
    value: function render() {
      if (this.loading) {
        return /*#__PURE__*/_react["default"].createElement("div", {
          className: "vo-page vo-page--wide"
        }, /*#__PURE__*/_react["default"].createElement(_components.Loader, null));
      }
      if (this.loadFailed) {
        return /*#__PURE__*/_react["default"].createElement("div", {
          className: "vo-page vo-page--wide"
        }, /*#__PURE__*/_react["default"].createElement(_ApiNotice["default"], {
          message: this.error,
          onRetry: this.load,
          onOpenSettings: this.openSettings
        }));
      }
      return /*#__PURE__*/_react["default"].createElement("div", {
        className: "vo-page vo-page--wide"
      }, /*#__PURE__*/_react["default"].createElement(_Feedback["default"], {
        error: this.error,
        success: this.success,
        onClose: this.clearFeedback
      }), this.activeId ? this.renderCockpit() : /*#__PURE__*/_react["default"].createElement(_react["default"].Fragment, null, /*#__PURE__*/_react["default"].createElement("div", {
        className: "vo-list-header"
      }, /*#__PURE__*/_react["default"].createElement("h1", null, (0, _utils.translate)('scale_videooptimizer.libraries_nav'))), /*#__PURE__*/_react["default"].createElement(_SavingsSummary["default"], null), this.libraries.length === 0 ? /*#__PURE__*/_react["default"].createElement("div", {
        className: "vo-empty"
      }, /*#__PURE__*/_react["default"].createElement(_Hint["default"], {
        icon: "su-folder",
        title: (0, _utils.translate)('scale_videooptimizer.no_libraries')
      })) : /*#__PURE__*/_react["default"].createElement("div", {
        className: "vo-rail"
      }, this.renderRail())), /*#__PURE__*/_react["default"].createElement(_components.Dialog, {
        open: !!this.deleteId,
        title: (0, _utils.translate)('scale_videooptimizer.delete'),
        confirmText: (0, _utils.translate)('scale_videooptimizer.delete'),
        cancelText: (0, _utils.translate)('sulu_admin.cancel'),
        onConfirm: this.confirmDelete,
        onCancel: this.cancelDelete,
        confirmLoading: this.deleting
      }, (0, _utils.translate)('scale_videooptimizer.confirm_delete_library')), /*#__PURE__*/_react["default"].createElement(_components.Dialog, {
        open: !!this.removal,
        title: (0, _utils.translate)('scale_videooptimizer.ladder_removal_title'),
        confirmText: (0, _utils.translate)('scale_videooptimizer.ladder_removal_confirm'),
        cancelText: (0, _utils.translate)('sulu_admin.cancel'),
        onConfirm: this.confirmRemoval,
        onCancel: this.cancelRemoval
      }, this.removal ? (0, _utils.translate)('scale_videooptimizer.ladder_removal_text', {
        options: this.removal.options
      }) : null, this.removal && this.removal.narrowsAll ? ' ' + (0, _utils.translate)('scale_videooptimizer.ladder_removal_all_note') : null), /*#__PURE__*/_react["default"].createElement(_components.Dialog, {
        open: !!this.reprocessId,
        title: (0, _utils.translate)('scale_videooptimizer.reprocess'),
        confirmText: (0, _utils.translate)('scale_videooptimizer.reprocess'),
        cancelText: (0, _utils.translate)('sulu_admin.cancel'),
        onConfirm: this.confirmReprocess,
        onCancel: this.cancelReprocess,
        confirmLoading: this.reprocessing
      }, (0, _utils.translate)('scale_videooptimizer.confirm_reprocess'), /*#__PURE__*/_react["default"].createElement("div", {
        className: "vo-dialog-check"
      }, /*#__PURE__*/_react["default"].createElement(_components.Checkbox, {
        checked: this.forceReprocess,
        onChange: this.setForceReprocess
      }, (0, _utils.translate)('scale_videooptimizer.reprocess_force')))));
    }
  }]);
}(_react["default"].Component), _descriptor = _applyDecoratedDescriptor(_class2.prototype, "loading", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return true;
  }
}), _descriptor2 = _applyDecoratedDescriptor(_class2.prototype, "libraries", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return [];
  }
}), _descriptor3 = _applyDecoratedDescriptor(_class2.prototype, "encodings", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return {
      codecs: [],
      resolutions: []
    };
  }
}), _descriptor4 = _applyDecoratedDescriptor(_class2.prototype, "formName", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return '';
  }
}), _descriptor5 = _applyDecoratedDescriptor(_class2.prototype, "formDescription", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return '';
  }
}), _descriptor6 = _applyDecoratedDescriptor(_class2.prototype, "selectedCodecs", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return [];
  }
}), _descriptor7 = _applyDecoratedDescriptor(_class2.prototype, "selectedResolutions", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return [];
  }
}), _descriptor8 = _applyDecoratedDescriptor(_class2.prototype, "loadedLadder", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return {
      codecs: [],
      resolutions: []
    };
  }
}), _descriptor9 = _applyDecoratedDescriptor(_class2.prototype, "removal", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return null;
  }
}), _descriptor0 = _applyDecoratedDescriptor(_class2.prototype, "formQuality", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return 'performance';
  }
}), _descriptor1 = _applyDecoratedDescriptor(_class2.prototype, "saving", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return false;
  }
}), _descriptor10 = _applyDecoratedDescriptor(_class2.prototype, "error", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return null;
  }
}), _descriptor11 = _applyDecoratedDescriptor(_class2.prototype, "success", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return null;
  }
}), _descriptor12 = _applyDecoratedDescriptor(_class2.prototype, "loadFailed", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return false;
  }
}), _descriptor13 = _applyDecoratedDescriptor(_class2.prototype, "deleteId", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return null;
  }
}), _descriptor14 = _applyDecoratedDescriptor(_class2.prototype, "deleting", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return false;
  }
}), _descriptor15 = _applyDecoratedDescriptor(_class2.prototype, "reprocessId", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return null;
  }
}), _descriptor16 = _applyDecoratedDescriptor(_class2.prototype, "reprocessing", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return false;
  }
}), _descriptor17 = _applyDecoratedDescriptor(_class2.prototype, "forceReprocess", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return false;
  }
}), _descriptor18 = _applyDecoratedDescriptor(_class2.prototype, "forceReprocessSuggestedFor", [_mobx.observable], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    return null;
  }
}), _descriptor19 = _applyDecoratedDescriptor(_class2.prototype, "load", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this8 = this;
    return function () {
      _this8.loading = true;
      _this8.loadFailed = false;
      _this8.error = null;
      (0, _api.getLibraries)().then((0, _mobx.action)(function (libraries) {
        _this8.libraries = libraries;
        _this8.loading = false;
        _this8.fillForm();
      }))["catch"]((0, _mobx.action)(function (e) {
        _this8.loading = false;
        _this8.loadFailed = true;
        _this8.error = 428 === e.status ? (0, _utils.translate)('scale_videooptimizer.not_configured') : e.message || String(e);
      }));

      // Best-effort: the ladder pickers still work from stored keys if this fails.
      (0, _api.getEncodings)().then((0, _mobx.action)(function (encodings) {
        _this8.encodings = encodings;
        _this8.selectAllResolutions();
      }))["catch"](function () {});
    };
  }
}), _applyDecoratedDescriptor(_class2.prototype, "activeLibrary", [_mobx.computed], Object.getOwnPropertyDescriptor(_class2.prototype, "activeLibrary"), _class2.prototype), _applyDecoratedDescriptor(_class2.prototype, "mediaManaged", [_mobx.computed], Object.getOwnPropertyDescriptor(_class2.prototype, "mediaManaged"), _class2.prototype), _applyDecoratedDescriptor(_class2.prototype, "selectAllResolutions", [_mobx.action], Object.getOwnPropertyDescriptor(_class2.prototype, "selectAllResolutions"), _class2.prototype), _descriptor20 = _applyDecoratedDescriptor(_class2.prototype, "selectLibrary", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this9 = this;
    return function (id) {
      _this9.activeBox.set(String(id));
    };
  }
}), _descriptor21 = _applyDecoratedDescriptor(_class2.prototype, "startCreate", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this0 = this;
    return function () {
      _this0.activeBox.set(CREATE_ID);
    };
  }
}), _descriptor22 = _applyDecoratedDescriptor(_class2.prototype, "closeCockpit", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this1 = this;
    return function () {
      _this1.activeBox.set(undefined);
    };
  }
}), _applyDecoratedDescriptor(_class2.prototype, "fillForm", [_mobx.action], Object.getOwnPropertyDescriptor(_class2.prototype, "fillForm"), _class2.prototype), _descriptor23 = _applyDecoratedDescriptor(_class2.prototype, "handleNameChange", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this10 = this;
    return function (value) {
      _this10.formName = value || '';
    };
  }
}), _descriptor24 = _applyDecoratedDescriptor(_class2.prototype, "handleDescriptionChange", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this11 = this;
    return function (value) {
      _this11.formDescription = value || '';
    };
  }
}), _descriptor25 = _applyDecoratedDescriptor(_class2.prototype, "handleQualityChange", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this12 = this;
    return function (value) {
      _this12.formQuality = value;
    };
  }
}), _descriptor26 = _applyDecoratedDescriptor(_class2.prototype, "toggleCodec", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this13 = this;
    return function (key) {
      _this13.selectedCodecs = _this13.selectedCodecs.includes(key) ? _this13.selectedCodecs.filter(function (k) {
        return k !== key;
      }) : [].concat(_toConsumableArray(_this13.selectedCodecs), [key]);
    };
  }
}), _descriptor27 = _applyDecoratedDescriptor(_class2.prototype, "toggleResolution", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this14 = this;
    return function (key) {
      _this14.selectedResolutions = _this14.selectedResolutions.includes(key) ? _this14.selectedResolutions.filter(function (k) {
        return k !== key;
      }) : [].concat(_toConsumableArray(_this14.selectedResolutions), [key]);
    };
  }
}), _descriptor28 = _applyDecoratedDescriptor(_class2.prototype, "save", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this15 = this;
    return function () {
      var name = _this15.formName.trim();
      if (!name) {
        return;
      }
      _this15.saving = true;
      _this15.error = null;
      if (_this15.activeId === CREATE_ID) {
        var _payload = {
          name: name
        };
        var description = _this15.formDescription.trim();
        var codec = _this15.ladderValue('codecs', _this15.selectedCodecs);
        var resolutions = _this15.ladderValue('resolutions', _this15.selectedResolutions);
        // Omit empty optionals on create so we don't overwrite server defaults.
        if (description) {
          _payload.description = description;
        }
        // New libraries start with the API default (performance); only send a deliberate choice.
        if (_this15.formQuality !== 'performance') {
          _payload.encoding_quality = _this15.formQuality;
        }
        if (codec) {
          _payload.codec = codec;
        }
        if (resolutions) {
          _payload.resolutions = resolutions;
        }
        (0, _api.createLibrary)(_payload).then((0, _mobx.action)(function (created) {
          _this15.saving = false;
          _this15.reload(created && created.id, (0, _utils.translate)('scale_videooptimizer.library_created'));
        }))["catch"]((0, _mobx.action)(function (e) {
          _this15.saving = false;
          _this15.error = e.message || String(e);
        }));
        return;
      }
      if (_this15.ladderEmpty()) {
        _this15.saving = false;
        return;
      }

      // Edit: always send name/description (empty clears).
      var id = _this15.activeId;
      var payload = {
        name: name,
        description: _this15.formDescription.trim()
      };
      var qualityChanged = _this15.mediaManaged && _this15.qualityChanged();
      // Only send the quality when the user changed it, never the displayed fallback value.
      if (qualityChanged) {
        payload.encoding_quality = _this15.formQuality;
      }
      // Codec and resolutions are only sent when changed here (never for a delivery-only library).
      if (!_this15.ladderChanged()) {
        _this15.update(id, payload, qualityChanged);
        return;
      }
      _this15.saveLadder(id, payload, qualityChanged);
    };
  }
}), _applyDecoratedDescriptor(_class2.prototype, "update", [_mobx.action], Object.getOwnPropertyDescriptor(_class2.prototype, "update"), _class2.prototype), _descriptor29 = _applyDecoratedDescriptor(_class2.prototype, "confirmRemoval", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this16 = this;
    return function () {
      var _this16$removal = _this16.removal,
        id = _this16$removal.id,
        payload = _this16$removal.payload,
        options = _this16$removal.options,
        narrowsAll = _this16$removal.narrowsAll,
        qualityChanged = _this16$removal.qualityChanged;
      _this16.removal = null;
      _this16.saving = true;
      _this16.error = null;
      _this16.saveLadder(id, payload, qualityChanged, {
        options: options,
        narrowsAll: narrowsAll
      });
    };
  }
}), _descriptor30 = _applyDecoratedDescriptor(_class2.prototype, "cancelRemoval", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this17 = this;
    return function () {
      _this17.removal = null;
    };
  }
}), _descriptor31 = _applyDecoratedDescriptor(_class2.prototype, "askDelete", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this18 = this;
    return function () {
      _this18.deleteId = _this18.activeId;
      _this18.error = null;
    };
  }
}), _descriptor32 = _applyDecoratedDescriptor(_class2.prototype, "cancelDelete", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this19 = this;
    return function () {
      _this19.deleteId = null;
    };
  }
}), _descriptor33 = _applyDecoratedDescriptor(_class2.prototype, "confirmDelete", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this20 = this;
    return function () {
      var id = _this20.deleteId;
      _this20.deleting = true;
      (0, _api.deleteLibrary)(id).then((0, _mobx.action)(function () {
        _this20.deleting = false;
        _this20.deleteId = null;
        _this20.reload(null);
      }))["catch"]((0, _mobx.action)(function (e) {
        _this20.deleting = false;
        _this20.deleteId = null;
        _this20.error = e.message || String(e);
      }));
    };
  }
}), _descriptor34 = _applyDecoratedDescriptor(_class2.prototype, "askReprocess", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this21 = this;
    return function () {
      _this21.reprocessId = _this21.activeId;
      _this21.forceReprocess = _this21.forceReprocessSuggestedFor === _this21.activeId;
      _this21.success = null;
      _this21.error = null;
    };
  }
}), _descriptor35 = _applyDecoratedDescriptor(_class2.prototype, "setForceReprocess", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this22 = this;
    return function (checked) {
      _this22.forceReprocess = !!checked;
    };
  }
}), _descriptor36 = _applyDecoratedDescriptor(_class2.prototype, "cancelReprocess", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this23 = this;
    return function () {
      _this23.reprocessId = null;
    };
  }
}), _descriptor37 = _applyDecoratedDescriptor(_class2.prototype, "confirmReprocess", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this24 = this;
    return function () {
      var id = _this24.reprocessId;
      _this24.reprocessing = true;
      (0, _api.reprocessLibrary)(id, _this24.forceReprocess).then((0, _mobx.action)(function (result) {
        if (_this24.forceReprocess) {
          _this24.forceReprocessSuggestedFor = null;
        }
        _this24.reprocessing = false;
        _this24.reprocessId = null;
        _this24.success = (0, _utils.translate)('scale_videooptimizer.reprocess_queued', {
          count: result && result.queued || 0
        });
      }))["catch"]((0, _mobx.action)(function (e) {
        _this24.reprocessing = false;
        _this24.reprocessId = null;
        _this24.error = e.message || String(e);
      }));
    };
  }
}), _descriptor38 = _applyDecoratedDescriptor(_class2.prototype, "clearFeedback", [_mobx.action], {
  configurable: true,
  enumerable: true,
  writable: true,
  initializer: function initializer() {
    var _this25 = this;
    return function () {
      _this25.error = null;
      _this25.success = null;
    };
  }
}), _class2)) || _class; // Sulu toolbar: "Add library" in the list; Back, Save, Delete and Reprocess in a library, like a core form view.
var _default = exports["default"] = (0, _containers.withToolbar)(Libraries, function () {
  var config = {
    items: []
  };
  if (this.loading || this.loadFailed) {
    return config;
  }
  if (!this.activeId) {
    if ((0, _permissions.can)('libraries', 'add')) {
      config.items.push({
        type: 'button',
        label: (0, _utils.translate)('scale_videooptimizer.new_library'),
        icon: 'su-plus-circle',
        primary: true,
        onClick: this.startCreate
      });
    }
    return config;
  }
  var isNew = this.activeId === CREATE_ID;
  config.backButton = {
    onClick: this.closeCockpit
  };
  if ((0, _permissions.can)('libraries', isNew ? 'add' : 'edit')) {
    config.items.push({
      type: 'button',
      label: isNew ? (0, _utils.translate)('scale_videooptimizer.create') : (0, _utils.translate)('scale_videooptimizer.save'),
      icon: 'su-save',
      primary: true,
      loading: this.saving,
      disabled: !this.formName.trim() || !isNew && this.ladderEmpty(),
      onClick: this.save
    });
  }
  if (!isNew && this.mediaManaged && (0, _permissions.can)('libraries', 'edit')) {
    config.items.push({
      type: 'button',
      label: (0, _utils.translate)('scale_videooptimizer.reprocess'),
      icon: 'su-sync',
      onClick: this.askReprocess
    });
  }
  if (!isNew && (0, _permissions.can)('libraries', 'delete')) {
    config.items.push({
      type: 'button',
      label: (0, _utils.translate)('scale_videooptimizer.delete'),
      icon: 'su-trash-alt',
      onClick: this.askDelete
    });
  }
  return config;
});