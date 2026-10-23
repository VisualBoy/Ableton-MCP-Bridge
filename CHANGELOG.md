# Changelog


## [1.3.1] - 2026-03-24

### Added
- **100% Tool Parity (221 Tools)**: Achieved complete 1:1 synchronization between the TypeScript MCP Server (`src/mcp-server.ts`) and Python Remote Script bridge (`src/ableton/AbletonMCPBridge/liveapi_tools.py`).
- **Bridge Diagnostics**: Implemented `ping` and `health_check` tools for real-time latency and connectivity verification.
- **Complete MCP Schema Exposure**: Registered 55 additional discrete tools in `src/mcp-server.ts` covering browser library navigation, device preset switching, MIDI quantization, multi-note selection, group track folding, cue point navigation, and input/output routing.
- **Agent Skill Documentation**: Completely overhauled `.agent/skills/SKILL.md` to catalog all 221 tools organized across 20 functional categories, replacing outdated hypothetical wrapper actions with direct tool invocations and updated workflow examples.

### Changed
- **Direct Tool Calling Model**: Standardized all tool definitions and agent interactions around standalone discrete tools (e.g. `set_tempo`, `add_device`, `quantize_clip`) rather than artificial grouped action schemas.
- **Documentation**: Updated `README.md` and `INSTALL_GUIDE.md` to document the 221-tool count and enhanced Live 12 capabilities.

## [1.3.0] - 2026-03-24


### Added
- **Browser API Integration**: Implemented real-time browsing of Ableton's Library including Instruments, Drums, Audio Effects, and Plugins (VST/AU) in `liveapi_tools.py`.
- **Device Preset Management**: Added `get_device_presets` and `set_device_preset` tools to discover and load `.adv`/`.adg` presets for any device on a track.
- **Enhanced `add_device`**: Leveraged `browser.load_item()` for reliable loading of built-in and external devices directly from the library.
- **MCP Server Metadata**: Updated `manage_devices` schema in `mcp-server.ts` to include preset-specific actions and parameters (`preset_name`).

### Fixed
- **LOM Script Caching**: Established a definitive synchronization workflow (Cache Purge -> Script Sync -> Restart/Reload) to resolve persistent `AttributeError` ghosting in the Ableton Remote Script environment.

## [1.2.0] - 2026-03-24

