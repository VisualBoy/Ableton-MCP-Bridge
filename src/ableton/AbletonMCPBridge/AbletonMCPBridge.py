import json
import socket
import threading
import queue
from _Framework.ControlSurface import ControlSurface
from .liveapi_tools import LiveAPITools

class AbletonMCPBridge(ControlSurface):
    def __init__(self, c_instance):
        super().__init__(c_instance)
        self.log_level = "info"
        self.port = 9004
        
        # Initialize LiveAPI tools
        self.api_tools = LiveAPITools(self.song(), self)
        
        # Thread-safe queues for IPC
        self.command_queue = queue.Queue()
        self.response_queue = queue.Queue()
        
        # Start TCP Socket Server Thread
        self.server_thread = threading.Thread(target=self._run_tcp_server)
        self.server_thread.daemon = True
        self.server_thread.start()
        
        self.show_message("MCP Bridge Initialized on port 9004")
        self.log_message("MCP Bridge Initialized on port 9004")

    def _run_tcp_server(self):
        """ Runs on a background thread to handle socket I/O. """
        # Note: In a real Ableton environment, this binds to localhost
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
            try:
                s.bind(('127.0.0.1', self.port))
                s.listen(1)
                while True:
                    conn, addr = s.accept()
                    with conn:
                        data = conn.recv(4096)
                        if data:
                            try:
                                req = json.loads(data.decode('utf-8'))
                                self.command_queue.put(req)
                                
                                # Block until main thread processes the LOM interaction
                                res = self.response_queue.get()
                                conn.sendall(json.dumps(res).encode('utf-8'))
                            except Exception as e:
                                conn.sendall(json.dumps({"error": str(e)}).encode('utf-8'))
            except Exception as e:
                self.log_message("TCP Server Error: " + str(e))
                pass

    def update_display(self):
        """ Executed cyclically on Ableton's main thread. Safe for LOM calls. """
        super().update_display()
        while not self.command_queue.empty():
            req = self.command_queue.get()
            response = self._process_command(req)
            self.response_queue.put(response)

    def _process_command(self, req):
        """ Maps JSON-RPC methods to LiveAPITools operations. """
        method = req.get('method') or req.get('command')
        params = req.get('params', {})
        
        if not method:
            return {"error": "No method specified"}

        # Try to find the method in LiveAPITools
        if hasattr(self.api_tools, method):
            func = getattr(self.api_tools, method)
            try:
                # Call the function with params as keyword arguments
                if isinstance(params, dict):
                    return func(**params)
                elif isinstance(params, list):
                    return func(*params)
                else:
                    return func()
            except TypeError as e:
                # Handle cases where params don't match function signature
                return {"error": "Invalid parameters for method %s: %s" % (method, str(e))}
            except Exception as e:
                return {"error": "Error executing %s: %s" % (method, str(e))}
        
        return {"error": "Method %s not found" % method}

    def disconnect(self):
        """ Cleanup resources. """
        self.log_message("MCP Bridge Disconnecting")
        super().disconnect()
