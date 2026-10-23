from .AbletonMCPBridge import AbletonMCPBridge

def create_instance(c_instance):
    """ Creates and returns the Ableton MCP Bridge script """
    return AbletonMCPBridge(c_instance)
