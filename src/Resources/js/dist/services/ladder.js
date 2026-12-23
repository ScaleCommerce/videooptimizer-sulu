"use strict";

require("core-js/modules/es.symbol.js");
require("core-js/modules/es.symbol.description.js");
require("core-js/modules/es.symbol.iterator.js");
require("core-js/modules/es.array.from.js");
require("core-js/modules/es.array.iterator.js");
require("core-js/modules/es.array.slice.js");
require("core-js/modules/es.date.to-string.js");
require("core-js/modules/es.function.name.js");
require("core-js/modules/es.object.define-property.js");
require("core-js/modules/es.regexp.exec.js");
require("core-js/modules/es.regexp.test.js");
require("core-js/modules/es.regexp.to-string.js");
require("core-js/modules/es.string.iterator.js");
require("core-js/modules/web.dom-collections.iterator.js");
Object.defineProperty(exports, "__esModule", {
  value: true
});
exports.GROUPS = void 0;
exports.joinKeys = joinKeys;
exports.mergeKeys = mergeKeys;
exports.planLadder = planLadder;
exports.sameKeys = sameKeys;
exports.splitKeys = splitKeys;
exports.storedKeys = storedKeys;
require("core-js/modules/es.array.concat.js");
require("core-js/modules/es.array.every.js");
require("core-js/modules/es.array.filter.js");
require("core-js/modules/es.array.find.js");
require("core-js/modules/es.array.includes.js");
require("core-js/modules/es.array.is-array.js");
require("core-js/modules/es.array.join.js");
require("core-js/modules/es.array.map.js");
require("core-js/modules/es.object.keys.js");
require("core-js/modules/es.object.to-string.js");
require("core-js/modules/es.string.includes.js");
require("core-js/modules/es.string.trim.js");
require("core-js/modules/esnext.iterator.constructor.js");
require("core-js/modules/esnext.iterator.every.js");
require("core-js/modules/esnext.iterator.filter.js");
require("core-js/modules/esnext.iterator.find.js");
require("core-js/modules/esnext.iterator.map.js");
function _toConsumableArray(r) { return _arrayWithoutHoles(r) || _iterableToArray(r) || _unsupportedIterableToArray(r) || _nonIterableSpread(); }
function _nonIterableSpread() { throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _iterableToArray(r) { if ("undefined" != typeof Symbol && null != r[Symbol.iterator] || null != r["@@iterator"]) return Array.from(r); }
function _arrayWithoutHoles(r) { if (Array.isArray(r)) return _arrayLikeToArray(r); }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
// Codec and resolution lists of a library. A PATCH replaces a list as a whole, and the API deletes the
// renditions of every option missing from it from all videos of the library at once.
var GROUPS = exports.GROUPS = {
  codecs: 'codec',
  resolutions: 'resolutions'
};
function splitKeys(value) {
  return (value || '').split(',').map(function (key) {
    return key.trim();
  }).filter(Boolean);
}

// Joins in the catalog order; keys the catalog does not know are appended.
function joinKeys(options, keys) {
  var order = (options || []).map(function (option) {
    return option.key;
  });
  return [].concat(_toConsumableArray(order.filter(function (key) {
    return keys.includes(key);
  })), _toConsumableArray(keys.filter(function (key) {
    return !order.includes(key);
  }))).join(',');
}

// The options a library has. Without stored resolutions the API encodes all of them.
function storedKeys(library, group, catalog) {
  var stored = splitKeys(library[GROUPS[group]]);
  if (group === 'resolutions' && stored.length === 0) {
    return (catalog.resolutions || []).map(function (option) {
      return option.key;
    });
  }
  return stored;
}
function sameKeys(a, b) {
  return a.every(function (key) {
    return b.includes(key);
  }) && b.every(function (key) {
    return a.includes(key);
  });
}

// What somebody else added or removed since the form was loaded stays, the user's own changes win.
function mergeKeys(loaded, fresh, selected) {
  return [].concat(_toConsumableArray(fresh.filter(function (key) {
    return !loaded.includes(key) || selected.includes(key);
  })), _toConsumableArray(selected.filter(function (key) {
    return !loaded.includes(key) && !fresh.includes(key);
  })));
}
function labelOf(catalog, group, key) {
  var option = (catalog[group] || []).find(function (o) {
    return o.key === key;
  });
  return option && option.label || key;
}

// The library's own list decides what the plan includes; without it the organization-wide flag.
function isIncluded(library, catalog, key) {
  var allowed = library.available_resolutions;
  if (Array.isArray(allowed) && allowed.length) {
    return allowed.includes(key);
  }
  var option = (catalog.resolutions || []).find(function (o) {
    return o.key === key;
  });
  return !option || !!option.available;
}

// loaded/selected: {codecs, resolutions} as loaded into and as shown by the form; fresh: the library as stored now.
// Returns {error: 'empty' | 'unreadable'}, {error: 'locked', options, keys, stored} or
// {payload, removed, narrowsAll, keys, stored}.
function planLadder(_ref) {
  var loaded = _ref.loaded,
    selected = _ref.selected,
    fresh = _ref.fresh,
    catalog = _ref.catalog;
  var plan = {
    payload: {},
    removed: [],
    narrowsAll: false,
    keys: {},
    stored: {}
  };
  var groups = Object.keys(GROUPS);
  var _loop = function _loop() {
      var group = groups[i];
      var stored = storedKeys(fresh, group, catalog);
      plan.stored[group] = stored;
      if (sameKeys(loaded[group], selected[group])) {
        plan.keys[group] = stored;
        return 0; // continue
      }
      // "All resolutions" cannot be compared without knowing which ones there are.
      if (group === 'resolutions' && stored.length === 0) {
        return {
          v: {
            error: 'unreadable'
          }
        };
      }
      var keys = mergeKeys(loaded[group], stored, selected[group]);
      if (keys.length === 0) {
        return {
          v: {
            error: 'empty'
          }
        };
      }
      plan.keys[group] = keys;
      if (!sameKeys(keys, stored)) {
        var _plan$removed;
        plan.payload[GROUPS[group]] = joinKeys(catalog[group], keys);
        (_plan$removed = plan.removed).push.apply(_plan$removed, _toConsumableArray(stored.filter(function (key) {
          return !keys.includes(key);
        }).map(function (key) {
          return labelOf(catalog, group, key);
        })));
      }
    },
    _ret;
  for (var i = 0; i < groups.length; i++) {
    _ret = _loop();
    if (_ret === 0) continue;
    if (_ret) return _ret.v;
  }

  // Without a stored list nothing counts as stored: the API refuses every option the plan does not include,
  // and narrowing deletes whatever is not listed, also resolutions the catalog no longer offers.
  if (plan.payload.resolutions !== undefined && splitKeys(fresh.resolutions).length === 0) {
    var locked = plan.keys.resolutions.filter(function (key) {
      return !isIncluded(fresh, catalog, key);
    });
    if (locked.length) {
      return {
        error: 'locked',
        options: locked.map(function (key) {
          return labelOf(catalog, 'resolutions', key);
        }),
        keys: plan.keys,
        stored: plan.stored
      };
    }
    plan.narrowsAll = true;
  }
  return plan;
}