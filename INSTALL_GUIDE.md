**Ableton MCP Bridge**, a high-fidelity integration that connects the **Model Context Protocol (MCP)** directly to **Ableton Live's Object Model (LOM)**.

### Key Features

- **Synchronous Python Bridge**: Implemented a ControlSurface subclass in Python that runs a thread-safe TCP server on port 9004 inside Ableton Live. This ensures that LOM calls are executed on Ableton's main UI thread to prevent crashes.
    
- **MCP Server (TypeScript)**: A robust server built with the @modelcontextprotocol/sdk that exposes tools for session control, track management, clip firing, and dynamic device parameter discovery.
    
- **The "Algorithmic Pulse" UI**: A professional, dark-mode dashboard designed for music producers, featuring neon cyan and magenta accents, real-time logging, and system status monitoring.
    
- **Full-Stack SSE Integration**: The server supports **SSE (Server-Sent Events)** at /sse, allowing web-based MCP clients to interact with the bridge in real-time.

---
---

# Ableton MCP Bridge: Installation Guide

This guide explains how to install and configure the **Ableton MCP Bridge** to allow Claude (or other MCP clients) to control Ableton Live via the Live Object Model (LOM).

---

## 1. Install the Python Remote Script

The Python bridge must be installed in Ableton's **User Library** to survive software updates.

### Step A: Locate your User Library
*   **Windows:** `C:\Users\[Username]\Documents\Ableton\User Library`
*   **macOS:** `/Users/[Username]/Music/Ableton/User Library`

### Step B: Create the Remote Scripts folder
If it doesn't exist, create a folder named `Remote Scripts` inside your `User Library`.

### Step C: Copy the Bridge Files
1.  Create a folder named `AbletonMCPBridge` inside `Remote Scripts`.
2.  Copy the following files from this project into that folder:
    *   `src/ableton/AbletonMCPBridge/__init__.py`
    *   `src/ableton/AbletonMCPBridge/AbletonMCPBridge.py`

---

## 2. Enable the Control Surface in Ableton Live

1.  **Restart Ableton Live**.
2.  Open **Preferences** (`Ctrl+,` on Windows, `Cmd+,` on macOS).
3.  Go to the **Link / Tempo / MIDI** tab.
4.  In the **Control Surface** list, find and select `AbletonMCPBridge`.
5.  You should see a message in Ableton's status bar: *"MCP Bridge Initialized on port 9004"*.

---

## 3. Set up the MCP Bridge Server

The MCP Bridge is a Node.js application that communicates with Ableton via TCP.

### Step A: Create a Project Directory
Create a folder on your computer (e.g., `Ableton-MCP-Bridge`).

### Step B: Copy the Server Files
Copy the following files from this repository into your project directory:
*   `server.ts` (Place in the **root** folder)
*   `src/mcp-server.ts` (Place in a folder named **src**)
*   `package.json` (Place in the **root** folder)

### Step C: Install Dependencies
Open your terminal in the project directory and run:
```bash
npm install
```

### Step D: Start the Server
To run the bridge locally:
```bash
npm run dev
```
The server will start on `http://localhost:3000`.

---

## 4. Connect the MCP Server

The MCP server acts as the intermediary between your AI client and Ableton.

### Option A: Using Claude Desktop (Local)
Add the following to your `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "ableton": {
      "command": "npx",
      "args": ["tsx", "path/to/your/server.ts"]
    }
  }
}
```

### Option B: Using the Web SSE Endpoint
The server in this project exposes an SSE endpoint at `/sse`. You can point compatible clients to:
`https://your-app-url.run.app/sse`

---

### Option C: Advanced: Using a Local Directory

If your "custom" bridge is a local development folder rather than a published package, use the following argument structure instead:

- **Command:** `uv`
    
- **Arguments:** `--directory "/path/to/your/bridge-folder" run mcp-server` (replacing `mcp-server` with your entry point script).


## 5. Debugging & Logs

*   **Windows:** `C:\Users\[Username]\AppData\Roaming\Ableton\Live x.x.x\Preferences\Log.txt`
*   **macOS:** `/Users/[Username]/Library/Preferences/Ableton/Live x.x.x/Log.txt`

Search for `RemoteScriptError` to find Python tracebacks.

---

## 6. Available Tools

Once connected, you can use **221 tools**, including:
*   **Session & Transport:** `start_playback()`, `set_tempo(bpm)`, `set_loop_enabled(enabled)`, `jump_to_time(time_in_beats)`, `ping()`, `health_check()`
*   **Tracks:** `create_midi_track(name)`, `set_track_volume(track_index, volume)`, `arm_track(track_index, armed)`, `set_track_fold_state(track_index, folded)`
*   **Clips:** `create_midi_clip(track_index, scene_index, length)`, `launch_clip(track_index, scene_index)`, `set_clip_looping(track_index, clip_index, looping)`
*   **Devices & Presets:** `add_device(track_index, device_name)`, `set_device_param(track_index, device_index, param_index, value)`, `get_device_presets(track_index, device_index)`, `set_device_preset(track_index, device_index, preset_index)`
*   **Browser API (Live 12):** `browse_devices()`, `browse_plugins(plugin_type)`, `get_browser_items(category)`, `load_device_from_browser(track_index, device_name)`
*   **Automation:** `create_automation_envelope(track_index, clip_index, device_index, param_index)`
*   **Live 12 Take Lanes:** `get_take_lanes(track_index)`, `create_take_lane(track_index)`
