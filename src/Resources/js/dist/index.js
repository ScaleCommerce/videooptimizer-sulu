"use strict";

var _containers = require("sulu-admin-bundle/containers");
var _services = require("sulu-admin-bundle/services");
var _fieldRegistry = _interopRequireDefault(require("sulu-admin-bundle/containers/Form/registries/fieldRegistry"));
var _Settings = _interopRequireDefault(require("./views/Settings"));
var _Libraries = _interopRequireDefault(require("./views/Libraries"));
var _Videos = _interopRequireDefault(require("./views/Videos"));
var _FieldBlocks = require("sulu-admin-bundle/containers/FieldBlocks");
var _VideoOptimizerField = _interopRequireDefault(require("./fields/VideoOptimizerField"));
var _LibrarySelectField = _interopRequireDefault(require("./fields/LibrarySelectField"));
var _VideoBlockPreviewTransformer = _interopRequireDefault(require("./fields/VideoBlockPreviewTransformer"));
var _permissions = require("./services/permissions");
require("./styles.css");
function _interopRequireDefault(e) { return e && e.__esModule ? e : { "default": e }; }
// Custom admin views for the VideoOptimizer settings and library management.
_containers.viewRegistry.add('scale_videooptimizer_settings', _Settings["default"]);
_containers.viewRegistry.add('scale_videooptimizer_libraries', _Libraries["default"]);
_containers.viewRegistry.add('scale_videooptimizer_videos', _Videos["default"]);

// The server tells which VideoOptimizer actions the current user may use (hides the rest).
_services.initializer.addUpdateConfigHook('scale_videooptimizer', function (config) {
  (0, _permissions.setPermissions)(config ? config.permissions : null);
});

// Content field type used by the `video_optimizer` property in page templates.
_fieldRegistry["default"].add('video_optimizer', _VideoOptimizerField["default"]);
// Library select for the `libraryId` properties of the list and detail blocks (instead of a UUID text field).
_fieldRegistry["default"].add('video_optimizer_library', _LibrarySelectField["default"]);
// Collapsed blocks show the picked video (poster and title) instead of the first select.
_FieldBlocks.blockPreviewTransformerRegistry.add('video_optimizer', new _VideoBlockPreviewTransformer["default"]());