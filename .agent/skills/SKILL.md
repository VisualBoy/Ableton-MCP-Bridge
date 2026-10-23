---
name: ableton-live
description: Control Ableton Live in real-time via 221 discrete MCP tools
author: visualboy
version: 1.3.1
priority: 1
triggers:
  - "create beat"
  - "mix track"
  - "launch scene"
  - "add device"
  - "set tempo"
  - "add notes"
  - "quantize clip"
  - "load preset"
  - "browse devices"
tags:
  - music
  - daw
  - ableton
  - midi
  - audio
  - production
  - mcp
repository: https://github.com/YOUR_USERNAME/ableton-mcp-server
---

# Ableton Live Control Skill

Control Ableton Live (versions 10, 11, and 12) in real-time via the Model Context Protocol (MCP). Synchronous TCP communication with the **Ableton MCP Bridge** Remote Script allows programmatic, bi-directional control over all 221 discrete tools: tracks, clips, MIDI notes, audio warping, devices, presets, browser library, scenes, routing, automation, and take lanes.

## When to use

**Trigger Phrases (Positive Match):**
- "Create a beat at 120 BPM"
- "Mix the drum track (lower volume, pan left)"
- "Launch scene 3"
- "Add a reverb or EQ Eight to track 1"
- "Set the tempo to 130 BPM and enable metronome"
- "Quantize the MIDI clip on track 2"
- "Load preset 2 for the synth device"
- "Browse audio effects in the Ableton library"

**Cases to Avoid (Negative Match):**
- Modifying Ableton project files (`.als`) directly via filesystem tools (always interact through the LiveAPI MCP tools).
- Exporting audio offline (not safely supported through LOM without manual user UI interaction).
- Destructive project operations (e.g. deleting tracks or clearing entire project sessions) without explicit user confirmation.

## How to do it

To fulfill user requests for Ableton Live accurately, follow this operating algorithm:

1. **Understand Intent:** Identify the musical goal (e.g., creating a beat, mixing, loading devices, arranging clips).
2. **Gather Context:** If specific target indices (track, scene, device) are missing, query Ableton using read-only tools like `get_session_info`, `get_track_info`, or `get_track_devices` before taking action.
3. **Execute Sequence:** Call the discrete MCP tools in sequence. Operations often chain logically:
   - Example: `create_midi_track` → `create_midi_clip` → `add_notes` → `add_device` → `set_track_volume`.
4. **Direct Tool Invocation:** All tools are exposed as individual, top-level MCP tools with typed schemas (e.g., `add_device`, `set_tempo`, `quantize_clip`), NOT grouped under artificial wrapper actions.
5. **Validation (Post-condition Check):** Check the results of your actions. For instance, after setting tempo, use `get_session_info`; after adding notes, use `get_clip_info` or `get_clip_notes`; after loading devices, use `get_track_devices`.

---

## Complete List of Allowed Tools (221 Tools Grouped by Category)

### 1. System & Diagnostics (3 tools)
- `ping`: Ping the Ableton MCP bridge
- `health_check`: Check bridge health status
- `get_available_tools`: Get list of all available tool names

### 2. Session, Transport & Metronome (22 tools)
- `start_playback`: Start Ableton playback
- `stop_playback`: Stop Ableton playback
- `continue_playing`: Continue playback from current position
- `start_recording`: Start recording
- `stop_recording`: Stop recording
- `set_record_mode`: Set record mode
- `get_session_info`: Get current session state information
- `set_tempo`: Set session tempo (BPM)
- `tap_tempo`: Tap tempo
- `set_time_signature`: Set time signature
- `get_signature_numerator`: Get signature numerator
- `get_signature_denominator`: Get signature denominator
- `set_metronome`: Enable or disable metronome
- `get_metronome_volume`: Get metronome volume
- `set_metronome_volume`: Set metronome volume
- `undo`: Undo last action
- `redo`: Redo last undone action
- `jump_to_time`: Jump playback to specific time in beats
- `get_current_time`: Get current playback position in beats
- `nudge_up`: Nudge playback position up
- `nudge_down`: Nudge playback position down
- `jump_by_amount`: Jump playback position by beats

### 3. Arrangement & Recording Controls (17 tools)
- `set_arrangement_overdub`: Enable/disable arrangement overdub
- `get_arrangement_overdub`: Get arrangement overdub state
- `set_back_to_arranger`: Enable/disable back to arrangement
- `set_punch_in`: Enable/disable punch in recording
- `set_punch_out`: Enable/disable punch out recording
- `get_session_automation_record`: Get session automation recording state
- `set_session_automation_record`: Enable/disable session automation recording
- `get_session_record`: Get session record state
- `set_session_record`: Enable/disable session recording
- `trigger_session_record`: Trigger session record with optional fixed length
- `get_can_jump_to_next_cue`: Check if can jump to next cue point
- `get_can_jump_to_prev_cue`: Check if can jump to previous cue point
- `jump_to_next_cue`: Jump to next cue point
- `jump_to_prev_cue`: Jump to previous cue point
- `re_enable_automation`: Re-enable all automation
- `capture_midi`: Capture MIDI from the last played notes
- `get_project_root_folder`: Get project root folder path

### 4. Loop & Locators (7 tools)
- `set_loop_start`: Set loop start position in beats
- `set_loop_length`: Set loop length in beats
- `set_loop_enabled`: Enable or disable song loop
- `get_loop_enabled`: Get current loop enabled state
- `create_locator`: Create a locator at specified time
- `delete_locator`: Delete a locator
- `get_locators`: Get all locators

### 5. Track Management & Grouping (26 tools)
- `create_midi_track`: Create a new MIDI track
- `create_audio_track`: Create a new audio track
- `delete_track`: Delete track by index
- `duplicate_track`: Duplicate track
- `rename_track`: Rename track
- `get_track_info`: Get detailed track information
- `arm_track`: Arm or disarm track
- `solo_track`: Solo or unsolo track
- `mute_track`: Mute or unmute track
- `set_track_volume`: Set track volume (0.0 to 1.0)
- `set_track_pan`: Set track pan (-1.0 to 1.0)
- `set_track_color`: Set track color
- `get_track_color`: Get track color
- `create_group_track`: Create a new group track
- `group_tracks`: Group tracks in range
- `ungroup_track`: Ungroup a group track
- `get_track_is_grouped`: Check if track is grouped
- `set_track_fold_state`: Fold or unfold a group track
- `get_track_is_foldable`: Check if track is foldable
- `freeze_track`: Freeze a track
- `unfreeze_track`: Unfreeze a track
- `flatten_track`: Flatten a frozen track
- `get_track_is_frozen`: Check if track is frozen
- `get_track_annotation`: Get track annotation
- `set_track_annotation`: Set track annotation
- `get_track_delay`: Get track delay compensation
- `set_track_delay`: Set track delay compensation

### 6. Track Routing & Monitoring (9 tools)
- `set_track_current_monitoring_state`: Set track monitoring state (0=In, 1=Auto, 2=Off)
- `get_track_available_input_routing_types`: Get available input routing types for track
- `get_track_input_routing_type`: Get current input routing type for track
- `set_track_input_routing`: Set track input routing
- `set_track_input_sub_routing`: Set track input sub-routing
- `get_track_available_output_routing_types`: Get available output routing types for track
- `get_track_output_routing`: Get track output routing
- `set_track_output_routing`: Set track output routing
- `set_track_output_sub_routing`: Set track output sub-routing

### 7. Master Track & Return Tracks (10 tools)
- `get_master_track_info`: Get master track information
- `set_master_volume`: Set master track volume
- `set_master_pan`: Set master track pan
- `get_master_devices`: Get all devices on master track
- `create_return_track`: Create a new return track
- `get_return_track_count`: Get number of return tracks
- `get_return_track_info`: Get return track info
- `set_return_track_volume`: Set return track volume
- `get_track_sends`: Get all send levels for track
- `set_track_send`: Set track send level

### 8. Crossfader (3 tools)
- `get_crossfader_assignment`: Get track crossfader assignment
- `set_crossfader_assignment`: Set track crossfader assignment
- `get_crossfader_position`: Get master crossfader position

### 9. Scene Management (10 tools)
- `create_scene`: Create a new scene
- `delete_scene`: Delete scene by index
- `duplicate_scene`: Duplicate scene
- `launch_scene`: Launch a scene
- `rename_scene`: Rename scene
- `get_scene_info`: Get scene information
- `get_scene_is_empty`: Check if scene is empty
- `get_scene_tempo`: Get scene tempo override
- `get_scene_color`: Get scene color index
- `set_scene_color`: Set scene color index

### 10. Clip Operations & Arrangement Clips (28 tools)
- `create_midi_clip`: Create a new MIDI clip
- `duplicate_clip`: Duplicate clip
- `delete_clip`: Delete clip
- `launch_clip`: Launch clip
- `stop_clip`: Stop clip
- `stop_all_clips`: Stop all playing clips
- `get_clip_info`: Get clip information
- `set_clip_name`: Set clip name
- `set_clip_color`: Set clip color
- `get_clip_color`: Get clip color
- `set_clip_looping`: Enable/disable clip looping
- `set_clip_loop_start`: Set clip loop start position
- `set_clip_loop_end`: Set clip loop end position
- `set_clip_start_marker`: Set clip start marker
- `set_clip_end_marker`: Set clip end marker
- `get_clip_start_time`: Get clip start time
- `set_clip_start_time`: Set clip start time
- `set_clip_muted`: Mute or unmute clip
- `set_clip_gain`: Set clip gain/volume
- `set_clip_pitch_coarse`: Transpose clip by semitones
- `set_clip_pitch_fine`: Fine-tune clip pitch in cents
- `set_clip_signature_numerator`: Set clip time signature numerator
- `set_clip_groove_amount`: Set clip groove amount (0.0-1.0)
- `get_clip_annotation`: Get clip annotation
- `set_clip_annotation`: Set clip annotation
- `get_arrangement_clips`: Get arrangement clips for a track
- `duplicate_to_arrangement`: Duplicate session clip to arrangement
- `consolidate_clip`: Consolidate arrangement clips

### 11. Audio Clips, Warping, Fades & Samples (13 tools)
- `get_clip_file_path`: Get audio clip file path
- `get_clip_warp_mode`: Get audio clip warp mode
- `set_clip_warp_mode`: Set audio clip warp mode
- `set_clip_warping`: Enable/disable audio clip warping
- `get_warp_markers`: Get audio clip warp markers
- `get_clip_fade_in`: Get clip fade in time
- `set_clip_fade_in`: Set clip fade in time
- `get_clip_fade_out`: Get clip fade out time
- `set_clip_fade_out`: Set clip fade out time
- `get_clip_ram_mode`: Get clip RAM mode
- `set_clip_ram_mode`: Set clip RAM mode
- `get_sample_length`: Get audio sample length
- `get_sample_playback_mode`: Get Simpler/Sampler playback mode
- `set_sample_playback_mode`: Set Simpler/Sampler playback mode

### 12. MIDI Notes & Editing (9 tools)
- `add_notes`: Add MIDI notes to a clip
- `get_clip_notes`: Get all MIDI notes from a clip
- `remove_notes`: Remove MIDI notes from clip
- `select_all_notes`: Select all notes in clip
- `deselect_all_notes`: Deselect all notes in clip
- `replace_selected_notes`: Replace selected notes with new notes
- `get_notes_extended`: Get notes with extended filtering options
- `quantize_clip`: Quantize MIDI clip to grid
- `quantize_clip_pitch`: Quantize MIDI clip pitch

### 13. Follow Actions & Grooves (7 tools)
- `get_clip_follow_action`: Get clip follow action settings
- `set_clip_follow_action`: Set clip follow action
- `set_follow_action_time`: Set follow action time
- `get_groove_pool_grooves`: Get list of grooves in groove pool
- `set_clip_groove`: Set groove for clip
- `get_groove_amount`: Get track groove amount
- `set_groove_amount`: Set track groove amount (0.0-1.0)

### 14. Devices, Presets & Max for Live (21 tools)
- `add_device`: Add device to track
- `delete_device`: Delete device from track
- `get_track_devices`: Get all devices on track
- `set_device_on_off`: Turn device on or off
- `get_device_parameters`: Get all parameters for a device
- `get_device_parameter_by_name`: Get device parameter by name
- `set_device_param`: Set device parameter value
- `set_device_param_by_name`: Set device parameter by name
- `set_device_parameter_by_name`: Set device parameter by name
- `get_device_presets`: Get available presets for device
- `set_device_preset`: Load preset for device
- `randomize_device`: Randomize all device parameters
- `randomize_device_parameters`: Randomize all device parameters
- `get_device_class_name`: Get device class name
- `get_device_type`: Get device type
- `get_device_param_display_value`: Get parameter display value
- `get_all_param_display_values`: Get all parameter display values
- `is_max_device`: Check if device is Max for Live
- `get_m4l_devices`: Get all M4L devices on track
- `get_m4l_param_by_name`: Get M4L parameter by name
- `get_cv_tools_devices`: Get all CV Tools devices on track

### 15. Browser & Library (4 tools)
- `browse_devices`: Get list of available devices from browser
- `browse_plugins`: Browse available plugins (VST, AU, etc.)
- `load_device_from_browser`: Load a device from browser onto track (alias for add_device)
- `get_browser_items`: Get browser items by category

### 16. Racks & Chains (4 tools)
- `get_device_chains`: Get chains from a rack device
- `get_chain_devices`: Get devices in a specific chain
- `set_chain_mute`: Mute/unmute a chain
- `set_chain_solo`: Solo/unsolo a chain

### 17. Clip Automation & Envelopes (6 tools)
- `get_clip_automation_envelope`: Get automation envelope for a parameter
- `create_automation_envelope`: Create automation envelope
- `clear_automation_envelope`: Clear automation envelope
- `insert_automation_step`: Insert automation step
- `remove_automation_step`: Remove automation step
- `get_automation_envelope_values`: Get envelope values

### 18. MIDI CC & Hardware Control (2 tools)
- `send_midi_cc`: Send MIDI CC message
- `send_program_change`: Send MIDI Program Change

### 19. Take Lanes (Comping - Live 12) (8 tools)
- `get_take_lanes`: Get all take lanes for a track
- `create_take_lane`: Create new take lane
- `delete_take_lane`: Delete a take lane
- `get_take_lane_name`: Get take lane name
- `set_take_lane_name`: Set take lane name
- `create_audio_clip_in_lane`: Create audio clip in take lane
- `create_midi_clip_in_lane`: Create MIDI clip in take lane
- `get_clips_in_take_lane`: Get all clips in a take lane

### 20. GUI, View & App Info (10 tools)
- `show_clip_view`: Show clip/session view
- `show_arrangement_view`: Show arrangement view
- `focus_track`: Focus/highlight a specific track
- `scroll_view_to_time`: Scroll view to time
- `show_plugin_window`: Show device/plugin window
- `hide_plugin_window`: Hide device/plugin window
- `get_build_id`: Get Ableton build ID
- `get_variant`: Get Ableton variant
- `get_application_version`: Get Ableton version
- `show_message_box`: Show message box in Ableton

---

## Examples

### 1. Create a Beat
**User:** "Crea un beat a 120 BPM" / "Create a beat at 120 BPM"
**Actions:**
1. `call_tool` `set_tempo` `{"bpm": 120}`
2. `call_tool` `create_midi_track` `{"name": "Drums"}`
3. `call_tool` `create_midi_clip` `{"track_index": 0, "scene_index": 0, "length": 16}`
4. `call_tool` `add_notes` `{"track_index": 0, "scene_index": 0, "notes": [{"pitch": 36, "start": 0, "duration": 1, "velocity": 100}, {"pitch": 38, "start": 1, "duration": 1, "velocity": 100}, {"pitch": 42, "start": 0.5, "duration": 0.5, "velocity": 90}]}`
**Validation:** Verify with `get_session_info` and `get_clip_info` (`track_index: 0`, `scene_index: 0`).

### 2. Mix a Track
**User:** "Abbassa il volume della traccia basso al 70% e spostala leggermente a sinistra" / "Lower the bass track volume to 70% and pan it slightly left"
**Actions:**
1. `call_tool` `get_session_info` `{}` (inspect track list to find the bass track index, e.g., index 2)
2. `call_tool` `set_track_volume` `{"track_index": 2, "volume": 0.7}`
3. `call_tool` `set_track_pan` `{"track_index": 2, "pan": -0.3}`
**Validation:** Call `get_track_info` `{"track_index": 2}` to confirm parameters.

### 3. Browse and Add a Device with Preset
**User:** "Aggiungi un Reverb sulla traccia vocale e carica il secondo preset" / "Add a Reverb to the vocal track and load preset 2"
**Actions:**
1. `call_tool` `browse_devices` `{}` (optional: search available devices)
2. `call_tool` `add_device` `{"track_index": 1, "device_name": "Reverb"}`
3. `call_tool` `get_device_presets` `{"track_index": 1, "device_index": 0}`
4. `call_tool` `set_device_preset` `{"track_index": 1, "device_index": 0, "preset_index": 1}`
**Validation:** Call `get_track_devices` `{"track_index": 1}` to confirm device presence and state.

### 4. Launch Scene & Performance
**User:** "Avvia la scena 3" / "Launch scene 3"
**Actions:**
1. `call_tool` `launch_scene` `{"scene_index": 2}` (0-based indexing: Scene 3 is index 2)
**Validation:** Call `get_session_info` `{}` to confirm active playback.

### 5. Quantize and Edit MIDI Clip
**User:** "Quantizza la clip MIDI sulla prima traccia" / "Quantize the MIDI clip on the first track"
**Actions:**
1. `call_tool` `quantize_clip` `{"track_index": 0, "clip_index": 0, "quantize_to": 5}`
2. `call_tool` `get_clip_notes` `{"track_index": 0, "clip_index": 0}`
**Validation:** Check returned note positions.

### 6. Track Grouping & Routing
**User:** "Raggruppa le tracce 1 e 2 e rinomina il gruppo Drums Bus"
**Actions:**
1. `call_tool` `group_tracks` `{"start_index": 0, "end_index": 1}`
2. `call_tool` `rename_track` `{"track_index": 2, "name": "Drums Bus"}`
3. `call_tool` `set_track_fold_state` `{"track_index": 2, "folded": false}`
**Validation:** Call `get_track_info` on the new group track.

### 7. Automation Envelope
**User:** "Crea un'automazione per il cutoff del filtro sulla clip 0"
**Actions:**
1. `call_tool` `create_automation_envelope` `{"track_index": 0, "clip_index": 0, "device_index": 0, "param_index": 1}`
2. `call_tool` `insert_automation_step` `{"track_index": 0, "clip_index": 0, "device_index": 0, "param_index": 1, "time": 0.0, "value": 0.2}`
3. `call_tool` `insert_automation_step` `{"track_index": 0, "clip_index": 0, "device_index": 0, "param_index": 1, "time": 4.0, "value": 0.8}`
**Validation:** Call `get_automation_envelope_values`.

---

## Validation loops

- **Missing Parameters:** If the user says "add reverb" without specifying a track, STOP and ask: *"Su quale traccia vuoi inserire il riverbero? (es. Drums, Vocals, Synth)"*
- **0-Based Indexing Validation:** Always validate that indices provided in natural language (e.g., "Track 1" or "Scene 3") are converted to 0-based indices for tool calls (`track_index: 0`, `scene_index: 2`). Provide readable error messages if an index is out of bounds.
- **Diagnostics First:** When connection fails or times out, verify connectivity with `ping` and `health_check`.
- **Timeout and Retry Policy:** TCP connections with the MCP bridge use internal timeouts (5s). If the server does not respond, retry up to 2 times with exponential backoff before asking user to verify Ableton Live status.
- **Fallback Interactions:** If Ableton is unreachable, gracefully fall back:
  *"Non riesco a connettermi ad Ableton Live in questo momento. Assicurati che Ableton sia aperto e che lo script 'Ableton MCP Bridge' sia selezionato nelle Preferenze MIDI (porta 9004 attiva)."*

## Safety & Limits

- **Prohibited:** Modifying `.als` files via raw filesystem manipulation. All Live interactions must go through the 221 MCP tools.
- **Prohibited:** Triggering UI-blocking modals (such as modal save dialogs) without notifying the user.
- **Confirmation Required:** Deleting tracks (`delete_track`), deleting scenes (`delete_scene`), or clearing envelopes/notes across entire projects require explicit user confirmation.
- **Exporting Audio:** Audio rendering is not supported via LOM; inform the user to render/export manually from File → Export Audio/Video in Live.

## Setup Requirements

1. **Ableton Live** (10, 11, or 12) running with **Ableton MCP Bridge** Remote Script installed in User Library / Remote Scripts.
2. Script active in Ableton Preferences → Link, Tempo & MIDI.
3. Node.js MCP server running and communicating with TCP port 9004.

## Changelog & Parity

- **v1.3.1**: Full 100% parity across all 221 discrete tools between TypeScript MCP Server and Python LiveAPI bridge. Removed artificial wrapper actions; documented all tools with category breakdown, presets, browser integration, routing, quantization, cue navigation, and take lanes.