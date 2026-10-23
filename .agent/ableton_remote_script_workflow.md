# Ableton Remote Script Development Workflow & Best Practices

This guide documents the critical workflows and technical insights gained during the development of the Ableton MCP Bridge, specifically regarding the handling of Python scripts within Ableton Live.

## 1. The Deployment & Caching Workflow

Ableton Live compiles Python Remote Scripts into bytecode (`.pyc` files) stored in a `__pycache__` directory. A major challenge in development is that Ableton often prefers these stale compiled files over updated [.py](file:///C:/Users/glitch/Documents/Ableton/User%20Library/Remote%20Scripts/AbletonMCPBridge/__init__.py) source files, leading to "ghost" errors where deleted code still executes.

### The Standard Update Procedure
To ensure changes are correctly picked up by Ableton Live:
1.  **Delete Cache**: Completely remove the `__pycache__` folder within the Remote Script directory.
2.  **Approve/Save Edits**: Ensure all [.py](file:///C:/Users/glitch/Documents/Ableton/User%20Library/Remote%20Scripts/AbletonMCPBridge/__init__.py) files are saved and approved in the IDE.
3.  **Synchronize**: Copy the source [.py](file:///C:/Users/glitch/Documents/Ableton/User%20Library/Remote%20Scripts/AbletonMCPBridge/__init__.py) files to the Ableton `User Library\Remote Scripts` folder.
4.  **Restart Ableton**: While a simple script refresh (disable/re-enable in Preferences) works for logic changes inside methods, a full **Restart** is required if you modify class structures or if the cache persists.

### Path Management
*   **User Library**: Typically `C:\Users\<user>\Documents\Ableton\User Library\Remote Scripts\`.
*   **System Scripts**: `C:\ProgramData\Ableton\Live 12.x\Resources\MIDI Remote Scripts\`.
*   **Logs**: Crucial for debugging. Always check `AppData\Roaming\Ableton\Live 12.x\Preferences\Log.txt`.

## 2. Ableton LOM Browser API Integration

We successfully integrated the real-time Browser API in Live 12.3.6 to automate device and preset management.

### Key LOM Concepts
- **`browser.load_item(item)`**: The correct and most reliable way to load instruments, effects, and presets. Avoid deprecated or version-specific methods like `load_into_view()` unless specifically required for M4L.
- **`item.children`**: Used to recursively navigate folders and find specific sub-items (like presets within a device folder).
- **Attribute Discovery**: If a method like `load_item` fails with an `AttributeError`, use `dir(obj)` inside a debug tool to list all available methods for that specific Ableton version.

### Plugin Browsing Categories
When searching the browser, iterate through these standard categories:
- `audio_effects`
- `instruments`
- `midi_effects`
- [plugins](file:///c:/Users/glitch/WebProjects/AbletonMCPBridge/ableton-mcp-bridge/src/AbletonMCPBridge/liveapi_tools.py#1933-1963) (for VST/AU)

## 3. Debugging Strategies
- **Version Logging**: Add a logging statement in the [__init__](file:///c:/Users/glitch/WebProjects/AbletonMCPBridge/ableton-mcp-bridge/src/AbletonMCPBridge/liveapi_tools.py#27-38) of your main class showing a version number (e.g., `self.log("LiveAPITools V1.1.0")`). Check the `Log.txt` to verify that Ableton is actually running the code version you deployed.
- **Explicit Error Reporting**: Wrap LOM calls in `try...except` blocks that return meaningful JSON-RPC error messages to the MCP client, including the string representation of the exception.

---
> [!TIP]
> Always verify the active script location by looking for the "Python: Loading Remote Script 'Name' from 'Path'" entry in the Ableton log file.
