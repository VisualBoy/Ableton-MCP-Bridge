import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";
import * as net from "net";

const PORT = 9004;
const HOST = "127.0.0.1";

/**
 * Synchronous TCP communication with Ziforge's Ableton Remote Script.
 * Maps MCP Tool calls to the exact JSON-RPC schema expected by the Python backend.
 */
async function sendToAbleton(command: string, params: Record<string, any> = {}): Promise<any> {
  // In a cloud environment, we might want to mock this if the bridge isn't reachable
  // but for the "real" implementation, we use a TCP socket.
  return new Promise((resolve, reject) => {
    const client = new net.Socket();
    const payload = JSON.stringify({ command, params });
    let responseData = "";

    client.connect(PORT, HOST, () => {
      client.write(payload);
    });

    client.on("data", (chunk) => {
      responseData += chunk.toString();
      try {
        const json = JSON.parse(responseData);
        client.destroy();
        resolve(json);
      } catch (e) {
        // Wait for more data
      }
    });

    client.on("error", (err) => {
      reject(new Error(`TCP Socket Error: Is Ableton Live running with the Ziforge script? (${err.message})`));
    });

    client.setTimeout(5000, () => {
      client.destroy();
      reject(new Error("Timeout: Ableton LOM took too long to respond."));
    });
  });
}

/**
 * MCP Tools definitions mapping to Ableton LiveAPI operations.
 */
const TOOLS = [
  // SESSION CONTROL
  { name: "start_playback", description: "Start Ableton playback", inputSchema: { type: "object", properties: {} } },
  { name: "stop_playback", description: "Stop Ableton playback", inputSchema: { type: "object", properties: {} } },
  { name: "start_recording", description: "Start recording", inputSchema: { type: "object", properties: {} } },
  { name: "stop_recording", description: "Stop recording", inputSchema: { type: "object", properties: {} } },
  { name: "continue_playing", description: "Continue playback from current position", inputSchema: { type: "object", properties: {} } },
  { name: "get_session_info", description: "Get current session state information", inputSchema: { type: "object", properties: {} } },
  {
    name: "set_tempo",
    description: "Set session tempo (BPM)",
    inputSchema: {
      type: "object",
      properties: { bpm: { type: "number", description: "Tempo in BPM (20-999)" } },
      required: ["bpm"]
    }
  },
  {
    name: "set_time_signature",
    description: "Set time signature",
    inputSchema: {
      type: "object",
      properties: {
        numerator: { type: "number", description: "Top number (1-99)" },
        denominator: { type: "number", description: "Bottom number (1, 2, 4, 8, 16)" }
      },
      required: ["numerator", "denominator"]
    }
  },
  { name: "set_loop_start", description: "Set loop start position in beats", inputSchema: { type: "object", properties: { position: { type: "number" } }, required: ["position"] } },
  { name: "set_loop_length", description: "Set loop length in beats", inputSchema: { type: "object", properties: { length: { type: "number" } }, required: ["length"] } },
  { name: "set_metronome", description: "Enable or disable metronome", inputSchema: { type: "object", properties: { enabled: { type: "boolean" } }, required: ["enabled"] } },
  { name: "tap_tempo", description: "Tap tempo", inputSchema: { type: "object", properties: {} } },
  { name: "undo", description: "Undo last action", inputSchema: { type: "object", properties: {} } },
  { name: "redo", description: "Redo last undone action", inputSchema: { type: "object", properties: {} } },

  // TRACK MANAGEMENT
  { name: "create_midi_track", description: "Create a new MIDI track", inputSchema: { type: "object", properties: { name: { type: "string" } } } },
  { name: "create_audio_track", description: "Create a new audio track", inputSchema: { type: "object", properties: { name: { type: "string" } } } },
  { name: "create_return_track", description: "Create a new return track", inputSchema: { type: "object", properties: {} } },
  { name: "delete_track", description: "Delete track by index", inputSchema: { type: "object", properties: { track_index: { type: "number" } }, required: ["track_index"] } },
  { name: "duplicate_track", description: "Duplicate track", inputSchema: { type: "object", properties: { track_index: { type: "number" } }, required: ["track_index"] } },
  { name: "rename_track", description: "Rename track", inputSchema: { type: "object", properties: { track_index: { type: "number" }, name: { type: "string" } }, required: ["track_index", "name"] } },
  { name: "set_track_volume", description: "Set track volume (0.0 to 1.0)", inputSchema: { type: "object", properties: { track_index: { type: "number" }, volume: { type: "number" } }, required: ["track_index", "volume"] } },
  { name: "set_track_pan", description: "Set track pan (-1.0 to 1.0)", inputSchema: { type: "object", properties: { track_index: { type: "number" }, pan: { type: "number" } }, required: ["track_index", "pan"] } },
  { name: "arm_track", description: "Arm or disarm track", inputSchema: { type: "object", properties: { track_index: { type: "number" }, armed: { type: "boolean" } }, required: ["track_index"] } },
  { name: "solo_track", description: "Solo or unsolo track", inputSchema: { type: "object", properties: { track_index: { type: "number" }, solo: { type: "boolean" } }, required: ["track_index"] } },
  { name: "mute_track", description: "Mute or unmute track", inputSchema: { type: "object", properties: { track_index: { type: "number" }, mute: { type: "boolean" } }, required: ["track_index"] } },
  { name: "get_track_info", description: "Get detailed track information", inputSchema: { type: "object", properties: { track_index: { type: "number" } }, required: ["track_index"] } },
  { name: "set_track_color", description: "Set track color", inputSchema: { type: "object", properties: { track_index: { type: "number" }, color_index: { type: "number" } }, required: ["track_index", "color_index"] } },

  // CLIP OPERATIONS
  { name: "create_midi_clip", description: "Create a new MIDI clip", inputSchema: { type: "object", properties: { track_index: { type: "number" }, scene_index: { type: "number" }, length: { type: "number" } }, required: ["track_index", "scene_index"] } },
  { name: "delete_clip", description: "Delete clip", inputSchema: { type: "object", properties: { track_index: { type: "number" }, scene_index: { type: "number" } }, required: ["track_index", "scene_index"] } },
  { name: "duplicate_clip", description: "Duplicate clip", inputSchema: { type: "object", properties: { track_index: { type: "number" }, scene_index: { type: "number" } }, required: ["track_index", "scene_index"] } },
  { name: "launch_clip", description: "Launch clip", inputSchema: { type: "object", properties: { track_index: { type: "number" }, scene_index: { type: "number" } }, required: ["track_index", "scene_index"] } },
  { name: "stop_clip", description: "Stop clip", inputSchema: { type: "object", properties: { track_index: { type: "number" }, scene_index: { type: "number" } }, required: ["track_index", "scene_index"] } },
  { name: "stop_all_clips", description: "Stop all playing clips", inputSchema: { type: "object", properties: {} } },
  { name: "get_clip_info", description: "Get clip information", inputSchema: { type: "object", properties: { track_index: { type: "number" }, scene_index: { type: "number" } }, required: ["track_index", "scene_index"] } },
  { name: "set_clip_name", description: "Set clip name", inputSchema: { type: "object", properties: { track_index: { type: "number" }, scene_index: { type: "number" }, name: { type: "string" } }, required: ["track_index", "scene_index", "name"] } },

  // MIDI NOTE OPERATIONS
  {
    name: "add_notes",
    description: "Add MIDI notes to a clip",
    inputSchema: {
      type: "object",
      properties: {
        track_index: { type: "number" },
        scene_index: { type: "number" },
        notes: {
          type: "array",
          items: {
            type: "object",
            properties: {
              pitch: { type: "number" },
              start: { type: "number" },
              duration: { type: "number" },
              velocity: { type: "number" }
            }
          }
        }
      },
      required: ["track_index", "scene_index", "notes"]
    }
  },
  { name: "get_clip_notes", description: "Get all MIDI notes from a clip", inputSchema: { type: "object", properties: { track_index: { type: "number" }, clip_index: { type: "number" } }, required: ["track_index", "clip_index"] } },
  {
    name: "remove_notes",
    description: "Remove MIDI notes from clip",
    inputSchema: {
      type: "object",
      properties: {
        track_index: { type: "number" },
        clip_index: { type: "number" },
        pitch_from: { type: "number" },
        pitch_to: { type: "number" },
        time_from: { type: "number" },
        time_to: { type: "number" }
      },
      required: ["track_index", "clip_index"]
    }
  },

  // DEVICE OPERATIONS
  { name: "add_device", description: "Add device to track", inputSchema: { type: "object", properties: { track_index: { type: "number" }, device_name: { type: "string" } }, required: ["track_index", "device_name"] } },
  { name: "get_track_devices", description: "Get all devices on track", inputSchema: { type: "object", properties: { track_index: { type: "number" } }, required: ["track_index"] } },
  { name: "set_device_param", description: "Set device parameter value", inputSchema: { type: "object", properties: { track_index: { type: "number" }, device_index: { type: "number" }, param_index: { type: "number" }, value: { type: "number" } }, required: ["track_index", "device_index", "param_index", "value"] } },

  // SCENE OPERATIONS
  { name: "create_scene", description: "Create a new scene", inputSchema: { type: "object", properties: { name: { type: "string" } } } },
  { name: "delete_scene", description: "Delete scene by index", inputSchema: { type: "object", properties: { scene_index: { type: "number" } }, required: ["scene_index"] } },
  { name: "duplicate_scene", description: "Duplicate scene", inputSchema: { type: "object", properties: { scene_index: { type: "number" } }, required: ["scene_index"] } },
  { name: "launch_scene", description: "Launch a scene", inputSchema: { type: "object", properties: { scene_index: { type: "number" } }, required: ["scene_index"] } },
  { name: "rename_scene", description: "Rename scene", inputSchema: { type: "object", properties: { scene_index: { type: "number" }, name: { type: "string" } }, required: ["scene_index", "name"] } },
  { name: "get_scene_info", description: "Get scene information", inputSchema: { type: "object", properties: { scene_index: { type: "number" } }, required: ["scene_index"] } },

  // TRANSPORT EXTRAS
  { name: "jump_to_time", description: "Jump playback to specific time in beats", inputSchema: { type: "object", properties: { time_in_beats: { type: "number" } }, required: ["time_in_beats"] } },
  { name: "get_current_time", description: "Get current playback position in beats", inputSchema: { type: "object", properties: {} } },
  { name: "nudge_up", description: "Nudge playback position up", inputSchema: { type: "object", properties: {} } },
  { name: "nudge_down", description: "Nudge playback position down", inputSchema: { type: "object", properties: {} } },

  // AUTOMATION
  { name: "re_enable_automation", description: "Re-enable all automation", inputSchema: { type: "object", properties: {} } },
  { name: "capture_midi", description: "Capture MIDI from the last played notes", inputSchema: { type: "object", properties: {} } },

  // MASTER & MIXING
  { name: "get_master_track_info", description: "Get master track information", inputSchema: { type: "object", properties: {} } },
  { name: "set_master_volume", description: "Set master track volume", inputSchema: { type: "object", properties: { volume: { type: "number" } }, required: ["volume"] } },
  { name: "set_master_pan", description: "Set master track pan", inputSchema: { type: "object", properties: { pan: { type: "number" } }, required: ["pan"] } },
  { name: "set_track_send", description: "Set track send level", inputSchema: { type: "object", properties: { track_index: { type: "number" }, send_index: { type: "number" }, value: { type: "number" } }, required: ["track_index", "send_index", "value"] } },
  { name: "get_track_sends", description: "Get all send levels for track", inputSchema: { type: "object", properties: { track_index: { type: "number" } }, required: ["track_index"] } },

  // VIEW CONTROL
  { name: "show_clip_view", description: "Show clip/session view", inputSchema: { type: "object", properties: {} } },
  { name: "show_arrangement_view", description: "Show arrangement view", inputSchema: { type: "object", properties: {} } },
  { name: "focus_track", description: "Focus/highlight a specific track", inputSchema: { type: "object", properties: { track_index: { type: "number" } }, required: ["track_index"] } },

  // MIDI CC
  { name: "send_midi_cc", description: "Send MIDI CC message", inputSchema: { type: "object", properties: { track_index: { type: "number" }, cc_number: { type: "number" }, cc_value: { type: "number" }, channel: { type: "number" } }, required: ["track_index", "cc_number", "cc_value"] } },
  { name: "send_program_change", description: "Send MIDI Program Change", inputSchema: { type: "object", properties: { track_index: { type: "number" }, program_number: { type: "number" }, channel: { type: "number" } }, required: ["track_index", "program_number"] } },

  // TAKE LANES (Live 12)
  { name: "get_take_lanes", description: "Get all take lanes for a track", inputSchema: { type: "object", properties: { track_index: { type: "number" } }, required: ["track_index"] } },
  { name: "create_take_lane", description: "Create new take lane", inputSchema: { type: "object", properties: { track_index: { type: "number" }, name: { type: "string" } }, required: ["track_index"] } },
  { name: "delete_take_lane", description: "Delete a take lane", inputSchema: { type: "object", properties: { track_index: { type: "number" }, lane_index: { type: "number" } }, required: ["track_index", "lane_index"] } },

  // LOOP & LOCATORS
  { name: "set_loop_enabled", description: "Enable or disable song loop", inputSchema: { type: "object", properties: { enabled: { type: "boolean" } }, required: ["enabled"] } },
  { name: "get_loop_enabled", description: "Get current loop enabled state", inputSchema: { type: "object", properties: {} } },
  { name: "create_locator", description: "Create a locator at specified time", inputSchema: { type: "object", properties: { time_in_beats: { type: "number" }, name: { type: "string" } }, required: ["time_in_beats"] } },
  { name: "delete_locator", description: "Delete a locator", inputSchema: { type: "object", properties: { locator_index: { type: "number" } }, required: ["locator_index"] } },
  { name: "get_locators", description: "Get all locators", inputSchema: { type: "object", properties: {} } },
  { name: "jump_by_amount", description: "Jump playback position by beats", inputSchema: { type: "object", properties: { amount_in_beats: { type: "number" } }, required: ["amount_in_beats"] } },

  // CLIP & TRACK COLOR
  { name: "set_clip_color", description: "Set clip color", inputSchema: { type: "object", properties: { track_index: { type: "number" }, clip_index: { type: "number" }, color_index: { type: "number" } }, required: ["track_index", "clip_index", "color_index"] } },
  { name: "get_clip_color", description: "Get clip color", inputSchema: { type: "object", properties: { track_index: { type: "number" }, clip_index: { type: "number" } }, required: ["track_index", "clip_index"] } },
  { name: "get_track_color", description: "Get track color", inputSchema: { type: "object", properties: { track_index: { type: "number" } }, required: ["track_index"] } },

  // ROUTING
  { name: "get_track_output_routing", description: "Get track output routing", inputSchema: { type: "object", properties: { track_index: { type: "number" } }, required: ["track_index"] } },
  { name: "set_track_input_sub_routing", description: "Set track input sub-routing", inputSchema: { type: "object", properties: { track_index: { type: "number" }, sub_routing: { type: "string" } }, required: ["track_index", "sub_routing"] } },
  { name: "set_track_output_sub_routing", description: "Set track output sub-routing", inputSchema: { type: "object", properties: { track_index: { type: "number" }, sub_routing: { type: "string" } }, required: ["track_index", "sub_routing"] } },

  // MAX FOR LIVE
  { name: "randomize_device", description: "Randomize all device parameters", inputSchema: { type: "object", properties: { track_index: { type: "number" }, device_index: { type: "number" } }, required: ["track_index", "device_index"] } },
  { name: "is_max_device", description: "Check if device is Max for Live", inputSchema: { type: "object", properties: { track_index: { type: "number" }, device_index: { type: "number" } }, required: ["track_index", "device_index"] } },
  { name: "get_m4l_devices", description: "Get all M4L devices on track", inputSchema: { type: "object", properties: { track_index: { type: "number" } }, required: ["track_index"] } },
  { name: "set_device_param_by_name", description: "Set device parameter by name", inputSchema: { type: "object", properties: { track_index: { type: "number" }, device_index: { type: "number" }, param_name: { type: "string" }, value: { type: "number" } }, required: ["track_index", "device_index", "param_name", "value"] } },
  { name: "get_m4l_param_by_name", description: "Get M4L parameter by name", inputSchema: { type: "object", properties: { track_index: { type: "number" }, device_index: { type: "number" }, param_name: { type: "string" } }, required: ["track_index", "device_index", "param_name"] } },
  { name: "get_cv_tools_devices", description: "Get all CV Tools devices on track", inputSchema: { type: "object", properties: { track_index: { type: "number" } }, required: ["track_index"] } },

  // RETURN TRACKS
  { name: "get_return_track_count", description: "Get number of return tracks", inputSchema: { type: "object", properties: {} } },
  { name: "get_return_track_info", description: "Get return track info", inputSchema: { type: "object", properties: { return_index: { type: "number" } }, required: ["return_index"] } },
  { name: "set_return_track_volume", description: "Set return track volume", inputSchema: { type: "object", properties: { return_index: { type: "number" }, volume: { type: "number" } }, required: ["return_index", "volume"] } },

  // WARP & AUDIO
  { name: "get_clip_warp_mode", description: "Get audio clip warp mode", inputSchema: { type: "object", properties: { track_index: { type: "number" }, clip_index: { type: "number" } }, required: ["track_index", "clip_index"] } },
  { name: "set_clip_warp_mode", description: "Set audio clip warp mode", inputSchema: { type: "object", properties: { track_index: { type: "number" }, clip_index: { type: "number" }, warp_mode: { type: "number" } }, required: ["track_index", "clip_index", "warp_mode"] } },
  { name: "get_clip_file_path", description: "Get audio clip file path", inputSchema: { type: "object", properties: { track_index: { type: "number" }, clip_index: { type: "number" } }, required: ["track_index", "clip_index"] } },
  { name: "set_clip_warping", description: "Enable/disable audio clip warping", inputSchema: { type: "object", properties: { track_index: { type: "number" }, clip_index: { type: "number" }, warping: { type: "boolean" } }, required: ["track_index", "clip_index", "warping"] } },
  { name: "get_warp_markers", description: "Get audio clip warp markers", inputSchema: { type: "object", properties: { track_index: { type: "number" }, clip_index: { type: "number" } }, required: ["track_index", "clip_index"] } },

  // FOLLOW ACTIONS
  { name: "get_clip_follow_action", description: "Get clip follow action settings", inputSchema: { type: "object", properties: { track_index: { type: "number" }, clip_index: { type: "number" } }, required: ["track_index", "clip_index"] } },
  { name: "set_clip_follow_action", description: "Set clip follow action", inputSchema: { type: "object", properties: { track_index: { type: "number" }, clip_index: { type: "number" }, action_A: { type: "number" }, action_B: { type: "number" }, chance_A: { type: "number" } }, required: ["track_index", "clip_index", "action_A", "action_B"] } },
  { name: "set_follow_action_time", description: "Set follow action time", inputSchema: { type: "object", properties: { track_index: { type: "number" }, clip_index: { type: "number" }, time_in_bars: { type: "number" } }, required: ["track_index", "clip_index", "time_in_bars"] } },

  // CROSSFADER
  { name: "get_crossfader_assignment", description: "Get track crossfader assignment", inputSchema: { type: "object", properties: { track_index: { type: "number" } }, required: ["track_index"] } },
  { name: "set_crossfader_assignment", description: "Set track crossfader assignment", inputSchema: { type: "object", properties: { track_index: { type: "number" }, assignment: { type: "number" } }, required: ["track_index", "assignment"] } },
  { name: "get_crossfader_position", description: "Get master crossfader position", inputSchema: { type: "object", properties: {} } },

  // GROUPS
  { name: "create_group_track", description: "Create a new group track", inputSchema: { type: "object", properties: { name: { type: "string" } } } },
  { name: "group_tracks", description: "Group tracks in range", inputSchema: { type: "object", properties: { start_index: { type: "number" }, end_index: { type: "number" } }, required: ["start_index", "end_index"] } },
  { name: "get_track_is_grouped", description: "Check if track is grouped", inputSchema: { type: "object", properties: { track_index: { type: "number" } }, required: ["track_index"] } },
  { name: "ungroup_track", description: "Ungroup a group track", inputSchema: { type: "object", properties: { group_track_index: { type: "number" } }, required: ["group_track_index"] } },

  // VIEW & NAVIGATION EXTRAS
  { name: "scroll_view_to_time", description: "Scroll view to time", inputSchema: { type: "object", properties: { time_in_beats: { type: "number" } }, required: ["time_in_beats"] } },

  // GROOVE
  { name: "get_groove_pool_grooves", description: "Get list of grooves in groove pool", inputSchema: { type: "object", properties: {} } },
  { name: "set_clip_groove", description: "Set groove for clip", inputSchema: { type: "object", properties: { track_index: { type: "number" }, clip_index: { type: "number" }, groove_index: { type: "number" } }, required: ["track_index", "clip_index", "groove_index"] } },

  // RACKS & CHAINS
  { name: "get_device_chains", description: "Get chains from a rack device", inputSchema: { type: "object", properties: { track_index: { type: "number" }, device_index: { type: "number" } }, required: ["track_index", "device_index"] } },
  { name: "get_chain_devices", description: "Get devices in a specific chain", inputSchema: { type: "object", properties: { track_index: { type: "number" }, device_index: { type: "number" }, chain_index: { type: "number" } }, required: ["track_index", "device_index", "chain_index"] } },
  { name: "set_chain_mute", description: "Mute/unmute a chain", inputSchema: { type: "object", properties: { track_index: { type: "number" }, device_index: { type: "number" }, chain_index: { type: "number" }, mute: { type: "boolean" } }, required: ["track_index", "device_index", "chain_index", "mute"] } },
  { name: "set_chain_solo", description: "Solo/unsolo a chain", inputSchema: { type: "object", properties: { track_index: { type: "number" }, device_index: { type: "number" }, chain_index: { type: "number" }, solo: { type: "boolean" } }, required: ["track_index", "device_index", "chain_index", "solo"] } },

  // CLIP AUTOMATION
  { name: "get_clip_automation_envelope", description: "Get automation envelope for a parameter", inputSchema: { type: "object", properties: { track_index: { type: "number" }, clip_index: { type: "number" }, device_index: { type: "number" }, param_index: { type: "number" } }, required: ["track_index", "clip_index", "device_index", "param_index"] } },
  { name: "create_automation_envelope", description: "Create automation envelope", inputSchema: { type: "object", properties: { track_index: { type: "number" }, clip_index: { type: "number" }, device_index: { type: "number" }, param_index: { type: "number" } }, required: ["track_index", "clip_index", "device_index", "param_index"] } },
  { name: "clear_automation_envelope", description: "Clear automation envelope", inputSchema: { type: "object", properties: { track_index: { type: "number" }, clip_index: { type: "number" }, device_index: { type: "number" }, param_index: { type: "number" } }, required: ["track_index", "clip_index", "device_index", "param_index"] } },
  { name: "insert_automation_step", description: "Insert automation step", inputSchema: { type: "object", properties: { track_index: { type: "number" }, clip_index: { type: "number" }, device_index: { type: "number" }, param_index: { type: "number" }, time: { type: "number" }, value: { type: "number" } }, required: ["track_index", "clip_index", "device_index", "param_index", "time", "value"] } },
  { name: "remove_automation_step", description: "Remove automation step", inputSchema: { type: "object", properties: { track_index: { type: "number" }, clip_index: { type: "number" }, device_index: { type: "number" }, param_index: { type: "number" }, time: { type: "number" } }, required: ["track_index", "clip_index", "device_index", "param_index", "time"] } },
  { name: "get_automation_envelope_values", description: "Get envelope values", inputSchema: { type: "object", properties: { track_index: { type: "number" }, clip_index: { type: "number" }, device_index: { type: "number" }, param_index: { type: "number" } }, required: ["track_index", "clip_index", "device_index", "param_index"] } },

  // FREEZE & FLATTEN
  { name: "freeze_track", description: "Freeze a track", inputSchema: { type: "object", properties: { track_index: { type: "number" } }, required: ["track_index"] } },
  { name: "unfreeze_track", description: "Unfreeze a track", inputSchema: { type: "object", properties: { track_index: { type: "number" } }, required: ["track_index"] } },
  { name: "flatten_track", description: "Flatten a frozen track", inputSchema: { type: "object", properties: { track_index: { type: "number" } }, required: ["track_index"] } },

  // FADES
  { name: "get_clip_fade_in", description: "Get clip fade in time", inputSchema: { type: "object", properties: { track_index: { type: "number" }, clip_index: { type: "number" } }, required: ["track_index", "clip_index"] } },
  { name: "set_clip_fade_in", description: "Set clip fade in time", inputSchema: { type: "object", properties: { track_index: { type: "number" }, clip_index: { type: "number" }, fade_time: { type: "number" } }, required: ["track_index", "clip_index", "fade_time"] } },
  { name: "get_clip_fade_out", description: "Get clip fade out time", inputSchema: { type: "object", properties: { track_index: { type: "number" }, clip_index: { type: "number" } }, required: ["track_index", "clip_index"] } },
  { name: "set_clip_fade_out", description: "Set clip fade out time", inputSchema: { type: "object", properties: { track_index: { type: "number" }, clip_index: { type: "number" }, fade_time: { type: "number" } }, required: ["track_index", "clip_index", "fade_time"] } },

  // SCENE COLOR
  { name: "get_scene_color", description: "Get scene color index", inputSchema: { type: "object", properties: { scene_index: { type: "number" } }, required: ["scene_index"] } },
  { name: "set_scene_color", description: "Set scene color index", inputSchema: { type: "object", properties: { scene_index: { type: "number" }, color_index: { type: "number" } }, required: ["scene_index", "color_index"] } },

  // ANNOTATIONS
  { name: "get_track_annotation", description: "Get track annotation", inputSchema: { type: "object", properties: { track_index: { type: "number" } }, required: ["track_index"] } },
  { name: "set_track_annotation", description: "Set track annotation", inputSchema: { type: "object", properties: { track_index: { type: "number" }, annotation_text: { type: "string" } }, required: ["track_index", "annotation_text"] } },
  { name: "get_clip_annotation", description: "Get clip annotation", inputSchema: { type: "object", properties: { track_index: { type: "number" }, clip_index: { type: "number" } }, required: ["track_index", "clip_index"] } },
  { name: "set_clip_annotation", description: "Set clip annotation", inputSchema: { type: "object", properties: { track_index: { type: "number" }, clip_index: { type: "number" }, annotation_text: { type: "string" } }, required: ["track_index", "clip_index", "annotation_text"] } },

  // DELAY
  { name: "get_track_delay", description: "Get track delay compensation", inputSchema: { type: "object", properties: { track_index: { type: "number" } }, required: ["track_index"] } },
  { name: "set_track_delay", description: "Set track delay compensation", inputSchema: { type: "object", properties: { track_index: { type: "number" }, delay_samples: { type: "number" } }, required: ["track_index", "delay_samples"] } },

  // ARRANGEMENT
  { name: "get_arrangement_clips", description: "Get arrangement clips for a track", inputSchema: { type: "object", properties: { track_index: { type: "number" } }, required: ["track_index"] } },
  { name: "duplicate_to_arrangement", description: "Duplicate session clip to arrangement", inputSchema: { type: "object", properties: { track_index: { type: "number" }, clip_index: { type: "number" } }, required: ["track_index", "clip_index"] } },
  { name: "consolidate_clip", description: "Consolidate arrangement clips", inputSchema: { type: "object", properties: { track_index: { type: "number" }, start_time: { type: "number" }, end_time: { type: "number" } }, required: ["track_index", "start_time", "end_time"] } },

  // PLUGIN WINDOW
  { name: "show_plugin_window", description: "Show device/plugin window", inputSchema: { type: "object", properties: { track_index: { type: "number" }, device_index: { type: "number" } }, required: ["track_index", "device_index"] } },
  { name: "hide_plugin_window", description: "Hide device/plugin window", inputSchema: { type: "object", properties: { track_index: { type: "number" }, device_index: { type: "number" } }, required: ["track_index", "device_index"] } },

  // METRONOME VOLUME
  { name: "get_metronome_volume", description: "Get metronome volume", inputSchema: { type: "object", properties: {} } },
  { name: "set_metronome_volume", description: "Set metronome volume", inputSchema: { type: "object", properties: { volume: { type: "number" } }, required: ["volume"] } },

  // SAMPLES & SIMPLER
  { name: "get_sample_length", description: "Get audio sample length", inputSchema: { type: "object", properties: { track_index: { type: "number" }, clip_index: { type: "number" } }, required: ["track_index", "clip_index"] } },
  { name: "get_sample_playback_mode", description: "Get Simpler/Sampler playback mode", inputSchema: { type: "object", properties: { track_index: { type: "number" }, device_index: { type: "number" } }, required: ["track_index", "device_index"] } },
  { name: "set_sample_playback_mode", description: "Set Simpler/Sampler playback mode", inputSchema: { type: "object", properties: { track_index: { type: "number" }, device_index: { type: "number" }, mode: { type: "number" } }, required: ["track_index", "device_index", "mode"] } },

  // RAM MODE
  { name: "get_clip_ram_mode", description: "Get clip RAM mode", inputSchema: { type: "object", properties: { track_index: { type: "number" }, clip_index: { type: "number" } }, required: ["track_index", "clip_index"] } },
  { name: "set_clip_ram_mode", description: "Set clip RAM mode", inputSchema: { type: "object", properties: { track_index: { type: "number" }, clip_index: { type: "number" }, ram_mode: { type: "boolean" } }, required: ["track_index", "clip_index", "ram_mode"] } },

  // DEVICE UTILS
  { name: "get_device_class_name", description: "Get device class name", inputSchema: { type: "object", properties: { track_index: { type: "number" }, device_index: { type: "number" } }, required: ["track_index", "device_index"] } },
  { name: "get_device_type", description: "Get device type", inputSchema: { type: "object", properties: { track_index: { type: "number" }, device_index: { type: "number" } }, required: ["track_index", "device_index"] } },

  // TAKE LANES EXTRAS
  { name: "get_take_lane_name", description: "Get take lane name", inputSchema: { type: "object", properties: { track_index: { type: "number" }, lane_index: { type: "number" } }, required: ["track_index", "lane_index"] } },
  { name: "set_take_lane_name", description: "Set take lane name", inputSchema: { type: "object", properties: { track_index: { type: "number" }, lane_index: { type: "number" }, name: { type: "string" } }, required: ["track_index", "lane_index", "name"] } },
  { name: "create_audio_clip_in_lane", description: "Create audio clip in take lane", inputSchema: { type: "object", properties: { track_index: { type: "number" }, lane_index: { type: "number" }, length: { type: "number" } }, required: ["track_index", "lane_index"] } },
  { name: "create_midi_clip_in_lane", description: "Create MIDI clip in take lane", inputSchema: { type: "object", properties: { track_index: { type: "number" }, lane_index: { type: "number" }, length: { type: "number" } }, required: ["track_index", "lane_index"] } },
  { name: "get_clips_in_take_lane", description: "Get all clips in a take lane", inputSchema: { type: "object", properties: { track_index: { type: "number" }, lane_index: { type: "number" } }, required: ["track_index", "lane_index"] } },

  // APP METHODS
  { name: "get_build_id", description: "Get Ableton build ID", inputSchema: { type: "object", properties: {} } },
  { name: "get_variant", description: "Get Ableton variant", inputSchema: { type: "object", properties: {} } },
  { name: "show_message_box", description: "Show message box in Ableton", inputSchema: { type: "object", properties: { message: { type: "string" }, title: { type: "string" } }, required: ["message"] } },
  { name: "get_application_version", description: "Get Ableton version", inputSchema: { type: "object", properties: {} } },

  // DISPLAY VALUES
  { name: "get_device_param_display_value", description: "Get parameter display value", inputSchema: { type: "object", properties: { track_index: { type: "number" }, device_index: { type: "number" }, param_index: { type: "number" } }, required: ["track_index", "device_index", "param_index"] } },
  { name: "get_all_param_display_values", description: "Get all parameter display values", inputSchema: { type: "object", properties: { track_index: { type: "number" }, device_index: { type: "number" } }, required: ["track_index", "device_index"] } },

  // PROPERTIES
  { name: "get_clip_start_time", description: "Get clip start time", inputSchema: { type: "object", properties: { track_index: { type: "number" }, clip_index: { type: "number" } }, required: ["track_index", "clip_index"] } },
  { name: "set_clip_start_time", description: "Set clip start time", inputSchema: { type: "object", properties: { track_index: { type: "number" }, clip_index: { type: "number" }, start_time: { type: "number" } }, required: ["track_index", "clip_index", "start_time"] } },
  { name: "get_track_is_foldable", description: "Check if track is foldable", inputSchema: { type: "object", properties: { track_index: { type: "number" } }, required: ["track_index"] } },
  { name: "get_track_is_frozen", description: "Check if track is frozen", inputSchema: { type: "object", properties: { track_index: { type: "number" } }, required: ["track_index"] } },
  { name: "get_scene_is_empty", description: "Check if scene is empty", inputSchema: { type: "object", properties: { scene_index: { type: "number" } }, required: ["scene_index"] } },
  { name: "get_scene_tempo", description: "Get scene tempo override", inputSchema: { type: "object", properties: { scene_index: { type: "number" } }, required: ["scene_index"] } },
  { name: "get_arrangement_overdub", description: "Get arrangement overdub state", inputSchema: { type: "object", properties: {} } },
  { name: "set_record_mode", description: "Set record mode", inputSchema: { type: "object", properties: { mode: { type: "number" } }, required: ["mode"] } },
  { name: "get_signature_numerator", description: "Get signature numerator", inputSchema: { type: "object", properties: {} } },
  { name: "get_signature_denominator", description: "Get signature denominator", inputSchema: { type: "object", properties: {} } },

  // ADDITIONAL LIVEAPI & BROWSER OPERATIONS
  { name: "ping", description: "Ping the Ableton MCP bridge", inputSchema: {"type": "object", "properties": {}} },
  { name: "health_check", description: "Check bridge health status", inputSchema: {"type": "object", "properties": {}} },
  { name: "get_can_jump_to_next_cue", description: "Check if can jump to next cue point", inputSchema: {"type": "object", "properties": {}} },
  { name: "get_can_jump_to_prev_cue", description: "Check if can jump to previous cue point", inputSchema: {"type": "object", "properties": {}} },
  { name: "jump_to_next_cue", description: "Jump to next cue point", inputSchema: {"type": "object", "properties": {}} },
  { name: "jump_to_prev_cue", description: "Jump to previous cue point", inputSchema: {"type": "object", "properties": {}} },
  { name: "set_arrangement_overdub", description: "Enable/disable arrangement overdub", inputSchema: {"type": "object", "properties": {"enabled": {"type": "boolean"}}, "required": ["enabled"]} },
  { name: "set_back_to_arranger", description: "Enable/disable back to arrangement", inputSchema: {"type": "object", "properties": {"enabled": {"type": "boolean"}}, "required": ["enabled"]} },
  { name: "set_punch_in", description: "Enable/disable punch in recording", inputSchema: {"type": "object", "properties": {"enabled": {"type": "boolean"}}, "required": ["enabled"]} },
  { name: "set_punch_out", description: "Enable/disable punch out recording", inputSchema: {"type": "object", "properties": {"enabled": {"type": "boolean"}}, "required": ["enabled"]} },
  { name: "get_session_automation_record", description: "Get session automation recording state", inputSchema: {"type": "object", "properties": {}} },
  { name: "set_session_automation_record", description: "Enable/disable session automation recording", inputSchema: {"type": "object", "properties": {"enabled": {"type": "boolean"}}, "required": ["enabled"]} },
  { name: "get_session_record", description: "Get session record state", inputSchema: {"type": "object", "properties": {}} },
  { name: "set_session_record", description: "Enable/disable session recording", inputSchema: {"type": "object", "properties": {"enabled": {"type": "boolean"}}, "required": ["enabled"]} },
  { name: "trigger_session_record", description: "Trigger session record with optional fixed length", inputSchema: {"type": "object", "properties": {"length": {"type": "number", "description": "Record length in beats"}}} },
  { name: "get_project_root_folder", description: "Get project root folder path", inputSchema: {"type": "object", "properties": {}} },
  { name: "set_track_fold_state", description: "Fold or unfold a group track", inputSchema: {"type": "object", "properties": {"track_index": {"type": "number"}, "folded": {"type": "boolean"}}, "required": ["track_index", "folded"]} },
  { name: "set_track_current_monitoring_state", description: "Set track monitoring state (0=In, 1=Auto, 2=Off)", inputSchema: {"type": "object", "properties": {"track_index": {"type": "number"}, "state": {"type": "number"}}, "required": ["track_index", "state"]} },
  { name: "get_track_available_input_routing_types", description: "Get available input routing types for track", inputSchema: {"type": "object", "properties": {"track_index": {"type": "number"}}, "required": ["track_index"]} },
  { name: "get_track_available_output_routing_types", description: "Get available output routing types for track", inputSchema: {"type": "object", "properties": {"track_index": {"type": "number"}}, "required": ["track_index"]} },
  { name: "get_track_input_routing_type", description: "Get current input routing type for track", inputSchema: {"type": "object", "properties": {"track_index": {"type": "number"}}, "required": ["track_index"]} },
  { name: "set_track_input_routing", description: "Set track input routing", inputSchema: {"type": "object", "properties": {"track_index": {"type": "number"}, "routing_type": {"type": "string"}, "routing_channel": {"type": "string"}}, "required": ["track_index", "routing_type", "routing_channel"]} },
  { name: "set_track_output_routing", description: "Set track output routing", inputSchema: {"type": "object", "properties": {"track_index": {"type": "number"}, "routing_type": {"type": "string"}}, "required": ["track_index", "routing_type"]} },
  { name: "set_clip_looping", description: "Enable/disable clip looping", inputSchema: {"type": "object", "properties": {"track_index": {"type": "number"}, "clip_index": {"type": "number"}, "looping": {"type": "boolean"}}, "required": ["track_index", "clip_index", "looping"]} },
  { name: "set_clip_loop_start", description: "Set clip loop start position", inputSchema: {"type": "object", "properties": {"track_index": {"type": "number"}, "clip_index": {"type": "number"}, "loop_start": {"type": "number"}}, "required": ["track_index", "clip_index", "loop_start"]} },
  { name: "set_clip_loop_end", description: "Set clip loop end position", inputSchema: {"type": "object", "properties": {"track_index": {"type": "number"}, "clip_index": {"type": "number"}, "loop_end": {"type": "number"}}, "required": ["track_index", "clip_index", "loop_end"]} },
  { name: "set_clip_start_marker", description: "Set clip start marker", inputSchema: {"type": "object", "properties": {"track_index": {"type": "number"}, "clip_index": {"type": "number"}, "start_marker": {"type": "number"}}, "required": ["track_index", "clip_index", "start_marker"]} },
  { name: "set_clip_end_marker", description: "Set clip end marker", inputSchema: {"type": "object", "properties": {"track_index": {"type": "number"}, "clip_index": {"type": "number"}, "end_marker": {"type": "number"}}, "required": ["track_index", "clip_index", "end_marker"]} },
  { name: "set_clip_muted", description: "Mute or unmute clip", inputSchema: {"type": "object", "properties": {"track_index": {"type": "number"}, "clip_index": {"type": "number"}, "muted": {"type": "boolean"}}, "required": ["track_index", "clip_index", "muted"]} },
  { name: "set_clip_gain", description: "Set clip gain/volume", inputSchema: {"type": "object", "properties": {"track_index": {"type": "number"}, "clip_index": {"type": "number"}, "gain": {"type": "number"}}, "required": ["track_index", "clip_index", "gain"]} },
  { name: "set_clip_pitch_coarse", description: "Transpose clip by semitones", inputSchema: {"type": "object", "properties": {"track_index": {"type": "number"}, "clip_index": {"type": "number"}, "semitones": {"type": "number"}}, "required": ["track_index", "clip_index", "semitones"]} },
  { name: "set_clip_pitch_fine", description: "Fine-tune clip pitch in cents", inputSchema: {"type": "object", "properties": {"track_index": {"type": "number"}, "clip_index": {"type": "number"}, "cents": {"type": "number"}}, "required": ["track_index", "clip_index", "cents"]} },
  { name: "set_clip_signature_numerator", description: "Set clip time signature numerator", inputSchema: {"type": "object", "properties": {"track_index": {"type": "number"}, "clip_index": {"type": "number"}, "numerator": {"type": "number"}}, "required": ["track_index", "clip_index", "numerator"]} },
  { name: "set_clip_groove_amount", description: "Set clip groove amount (0.0-1.0)", inputSchema: {"type": "object", "properties": {"track_index": {"type": "number"}, "clip_index": {"type": "number"}, "amount": {"type": "number"}}, "required": ["track_index", "clip_index", "amount"]} },
  { name: "quantize_clip", description: "Quantize MIDI clip to grid", inputSchema: {"type": "object", "properties": {"track_index": {"type": "number"}, "clip_index": {"type": "number"}, "quantize_to": {"type": "number"}}, "required": ["track_index", "clip_index", "quantize_to"]} },
  { name: "quantize_clip_pitch", description: "Quantize MIDI clip pitch", inputSchema: {"type": "object", "properties": {"track_index": {"type": "number"}, "clip_index": {"type": "number"}}, "required": ["track_index", "clip_index"]} },
  { name: "select_all_notes", description: "Select all notes in clip", inputSchema: {"type": "object", "properties": {"track_index": {"type": "number"}, "clip_index": {"type": "number"}}, "required": ["track_index", "clip_index"]} },
  { name: "deselect_all_notes", description: "Deselect all notes in clip", inputSchema: {"type": "object", "properties": {"track_index": {"type": "number"}, "clip_index": {"type": "number"}}, "required": ["track_index", "clip_index"]} },
  { name: "replace_selected_notes", description: "Replace selected notes with new notes", inputSchema: {"type": "object", "properties": {"track_index": {"type": "number"}, "clip_index": {"type": "number"}, "notes": {"type": "array", "items": {"type": "object", "properties": {"pitch": {"type": "number"}, "start": {"type": "number"}, "duration": {"type": "number"}, "velocity": {"type": "number"}}}}}, "required": ["track_index", "clip_index", "notes"]} },
  { name: "get_notes_extended", description: "Get notes with extended filtering options", inputSchema: {"type": "object", "properties": {"track_index": {"type": "number"}, "clip_index": {"type": "number"}, "start_time": {"type": "number"}, "time_span": {"type": "number"}, "start_pitch": {"type": "number"}, "pitch_span": {"type": "number"}}, "required": ["track_index", "clip_index", "start_time", "time_span", "start_pitch", "pitch_span"]} },
  { name: "delete_device", description: "Delete device from track", inputSchema: {"type": "object", "properties": {"track_index": {"type": "number"}, "device_index": {"type": "number"}}, "required": ["track_index", "device_index"]} },
  { name: "set_device_on_off", description: "Turn device on or off", inputSchema: {"type": "object", "properties": {"track_index": {"type": "number"}, "device_index": {"type": "number"}, "enabled": {"type": "boolean"}}, "required": ["track_index", "device_index", "enabled"]} },
  { name: "get_device_parameters", description: "Get all parameters for a device", inputSchema: {"type": "object", "properties": {"track_index": {"type": "number"}, "device_index": {"type": "number"}}, "required": ["track_index", "device_index"]} },
  { name: "get_device_parameter_by_name", description: "Get device parameter by name", inputSchema: {"type": "object", "properties": {"track_index": {"type": "number"}, "device_index": {"type": "number"}, "param_name": {"type": "string"}}, "required": ["track_index", "device_index", "param_name"]} },
  { name: "set_device_parameter_by_name", description: "Set device parameter by name", inputSchema: {"type": "object", "properties": {"track_index": {"type": "number"}, "device_index": {"type": "number"}, "param_name": {"type": "string"}, "value": {"type": "number"}}, "required": ["track_index", "device_index", "param_name", "value"]} },
  { name: "get_device_presets", description: "Get available presets for device", inputSchema: {"type": "object", "properties": {"track_index": {"type": "number"}, "device_index": {"type": "number"}}, "required": ["track_index", "device_index"]} },
  { name: "set_device_preset", description: "Load preset for device", inputSchema: {"type": "object", "properties": {"track_index": {"type": "number"}, "device_index": {"type": "number"}, "preset_index": {"type": "number"}}, "required": ["track_index", "device_index", "preset_index"]} },
  { name: "randomize_device_parameters", description: "Randomize all device parameters", inputSchema: {"type": "object", "properties": {"track_index": {"type": "number"}, "device_index": {"type": "number"}}, "required": ["track_index", "device_index"]} },
  { name: "get_master_devices", description: "Get all devices on master track", inputSchema: {"type": "object", "properties": {}} },
  { name: "browse_devices", description: "Get list of available devices from browser", inputSchema: {"type": "object", "properties": {}} },
  { name: "browse_plugins", description: "Browse available plugins (VST, AU, etc.)", inputSchema: {"type": "object", "properties": {"plugin_type": {"type": "string", "description": "Plugin format (e.g., vst, au)"}}} },
  { name: "load_device_from_browser", description: "Load a device from browser onto track (alias for add_device)", inputSchema: {"type": "object", "properties": {"track_index": {"type": "number"}, "device_name": {"type": "string"}}, "required": ["track_index", "device_name"]} },
  { name: "get_browser_items", description: "Get browser items by category", inputSchema: {"type": "object", "properties": {"category": {"type": "string", "description": "Category name (e.g. devices, plugins, instruments, audio_effects, midi_effects)"}}} },
  { name: "get_groove_amount", description: "Get track groove amount", inputSchema: {"type": "object", "properties": {"track_index": {"type": "number"}}, "required": ["track_index"]} },
  { name: "set_groove_amount", description: "Set track groove amount (0.0-1.0)", inputSchema: {"type": "object", "properties": {"track_index": {"type": "number"}, "amount": {"type": "number"}}, "required": ["track_index", "amount"]} },

  // UTILITY
  { name: "get_available_tools", description: "Get list of all available tool names", inputSchema: { type: "object", properties: {} } }
];

export const abletonServer = new Server(
  { name: "ableton-ziforge-mcp", version: "1.0.0" },
  { capabilities: { tools: {} } }
);

abletonServer.setRequestHandler(ListToolsRequestSchema, async () => {
  return { tools: TOOLS };
});

abletonServer.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    const response = await sendToAbleton(name, args || {});

    if (response.error) {
      return {
        content: [{ type: "text", text: `Ableton LOM Error: ${response.error}` }],
        isError: true,
      };
    }

    return {
      content: [{ type: "text", text: JSON.stringify(response, null, 2) }],
    };
  } catch (error: any) {
    return {
      content: [{ type: "text", text: `Bridge Failure: ${error.message}` }],
      isError: true,
    };
  }
});
