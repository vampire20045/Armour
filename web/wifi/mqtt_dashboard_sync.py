import asyncio
import json
import websockets
import paho.mqtt.client as mqtt
import re

# MQTT Broker settings
BROKER = "broker.hivemq.com"
PORT = 1883
TOPIC = "ledstatus"

# WebSocket settings
WS_HOST = "localhost"
WS_PORT = 8765

# Set to store connected WebSocket clients
connected_clients = set()

def parse_sensor_data(raw_data):
    """
    Parses the sensor data string:
    EMG:1785.368042 EDA:1624.234009 TEMP:23.296875 ACC_X:0.053271 ACC_Y:0.531513 ACC_Z:9.724051
    """
    try:
        # Using regex to find key:value pairs
        pattern = r"(\w+):([-+]?\d*\.\d+|\d+)"
        matches = re.findall(pattern, raw_data)
        
        data = {}
        for key, value in matches:
            data[key.lower()] = float(value)
            
        # Group ACC data for cleaner JSON
        if all(k in data for k in ["acc_x", "acc_y", "acc_z"]):
            data["acc"] = {
                "x": data.pop("acc_x"),
                "y": data.pop("acc_y"),
                "z": data.pop("acc_z")
            }
            
        return data
    except Exception as e:
        print(f"Parsing error: {e}")
        return None

async def broadcast_data(message):
    """Send message to all connected WebSocket clients."""
    if not connected_clients:
        return
    
    # Create broadcast tasks
    tasks = [asyncio.create_task(client.send(json.dumps(message))) for client in connected_clients]
    await asyncio.gather(*tasks, return_exceptions=True)

def on_connect(client, userdata, flags, rc):
    print(f"Connected to MQTT Broker ({BROKER}) with code {rc}")
    client.subscribe(TOPIC)

def on_message(client, userdata, msg):
    try:
        payload = msg.payload.decode()
        print(f"MQTT Received: {payload}")
        
        # Parse data
        parsed = parse_sensor_data(payload)
        if parsed:
            # Use the loop from userdata to schedule the broadcast
            loop = userdata['loop']
            asyncio.run_coroutine_threadsafe(broadcast_data(parsed), loop)
            
    except Exception as e:
        print(f"Error in MQTT callback: {e}")

async def ws_handler(websocket):
    """Handle new WebSocket connections."""
    connected_clients.add(websocket)
    print(f"New client connected. Total: {len(connected_clients)}")
    try:
        async for _ in websocket:
            # We don't expect messages from client, but we need to keep connection open
            pass
    finally:
        connected_clients.remove(websocket)
        print(f"Client disconnected. Total: {len(connected_clients)}")

async def main():
    # Get current event loop
    loop = asyncio.get_running_loop()
    
    # Setup MQTT Client
    mqtt_client = mqtt.Client(mqtt.CallbackAPIVersion.VERSION1, userdata={'loop': loop})
    mqtt_client.on_connect = on_connect
    mqtt_client.on_message = on_message
    
    print(f"Connecting to MQTT Broker {BROKER}...")
    mqtt_client.connect(BROKER, PORT, 60)
    
    # Start MQTT background loop
    mqtt_client.loop_start()
    
    # Start WebSocket Server
    print(f"Starting WebSocket Server on ws://{WS_HOST}:{WS_PORT}...")
    async with websockets.serve(ws_handler, WS_HOST, WS_PORT):
        # Keep running until interrupted
        try:
            while True:
                await asyncio.sleep(3600)  # Yield control
        except asyncio.CancelledError:
            pass
        finally:
            mqtt_client.loop_stop()
            mqtt_client.disconnect()

if __name__ == "__main__":
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        print("\nServer shutting down...")
