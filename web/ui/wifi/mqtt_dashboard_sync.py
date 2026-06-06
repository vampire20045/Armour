import asyncio
import json
import os
import re

import paho.mqtt.client as mqtt
import websockets

# MQTT Broker settings
BROKER = "broker.hivemq.com"
PORT = 1883
TOPIC = "ARMOR_DATA"
ALERT_TOPIC = "ARMOR_ALERTS"

# WebSocket settings (0.0.0.0 = accept LAN, Tailscale, tunnels; use WS_HOST=localhost to lock down)
WS_HOST = os.environ.get("WS_HOST", "0.0.0.0")
WS_PORT = int(os.environ.get("WS_PORT", "8765"))

# Set to store connected WebSocket clients
connected_clients = set()

def parse_sensor_data(raw_data):
    """
    Parses the sensor data string and returns a single combined dictionary.
    Supports:
    - EMG:1785.36 EDA:1624.23 TEMP:23.29 ACC_X:0.05 ACC_Y:0.53 ACC_Z:9.72
    """
    try:
        # Extract timestamp if present
        ts_match = re.search(r"\[(\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}\.\d{3})\]", raw_data)
        timestamp = ts_match.group(1) if ts_match else None

        # Find all key:value or key=value pairs
        pattern = r"(\w+)[:=]([-+]?\d*\.\d+|\d+)"
        matches = re.findall(pattern, raw_data)
        
        data = {k.lower(): float(v) for k, v in matches}
        if not data:
            return None

        # Create a single consolidated result object
        result = {"type": "combined_data"}
        if timestamp: result["timestamp"] = timestamp

        # 1. Accelerometer
        if all(k in data for k in ["acc_x", "acc_y", "acc_z"]):
            result["accel"] = {"x": data["acc_x"], "y": data["acc_y"], "z": data["acc_z"]}
            # Flatten for easier React switch handling if needed, 
            # but we'll use keys to detect presence
            result["acc_x"] = data["acc_x"]
            result["acc_y"] = data["acc_y"]
            result["acc_z"] = data["acc_z"]

        # 2. Gyroscope
        if all(k in data for k in ["gyr_x", "gyr_y", "gyr_z"]):
            result["gyro"] = {"x": data["gyr_x"], "y": data["gyr_y"], "z": data["gyr_z"]}
            result["gyr_x"] = data["gyr_x"]
            result["gyr_y"] = data["gyr_y"]
            result["gyr_z"] = data["gyr_z"]

        # 3. Vitals
        vitals = ["temp", "emg", "eda", "heartrate", "ppg"]
        for key in vitals:
            if key in data:
                result[key] = data[key]
            
        return result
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

def on_connect(client, userdata, flags, reason_code, properties=None):
    if reason_code == 0:
        print(f"✅ Connected to MQTT Broker ({BROKER})")
        client.subscribe(TOPIC)
        client.subscribe(ALERT_TOPIC)
        print(f"📡 Subscribed to {TOPIC} and {ALERT_TOPIC}")
    else:
        print(f"❌ Connection failed with code {reason_code}")

def on_message(client, userdata, msg):
    try:
        payload = msg.payload.decode()
        print(f"📥 MQTT Received: {payload}")
        
        if msg.topic == ALERT_TOPIC:
            # Forward AI alerts directly
            try:
                alert_data = json.loads(payload)
                loop = userdata['loop']
                asyncio.run_coroutine_threadsafe(broadcast_data(alert_data), loop)
            except Exception as pe:
                print(f"Error parsing alert: {pe}")
            return

        # Parse sensor data into a single update
        update = parse_sensor_data(payload)
        
        # Also check for "heart rate in bpm: X"
        hr_match = re.search(r"heart rate in bpm:\s*(\d+)", payload, re.IGNORECASE)
        if hr_match:
            hr_val = float(hr_match.group(1))
            if update is None:
                update = {"type": "combined_data", "heartrate": hr_val, "ppg": hr_val}
            else:
                update["heartrate"] = hr_val
                update["ppg"] = hr_val # Use as PPG if specific waveform isn't present

        if update:
            loop = userdata['loop']
            asyncio.run_coroutine_threadsafe(broadcast_data(update), loop)
            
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
    
    # Setup MQTT Client (Updated to VERSION2)
    mqtt_client = mqtt.Client(mqtt.CallbackAPIVersion.VERSION2, userdata={'loop': loop})
    mqtt_client.on_connect = on_connect
    mqtt_client.on_message = on_message
    
    print(f"Connecting to MQTT Broker {BROKER}...")
    try:
        # Use a short timeout for initial connection test
        mqtt_client.connect(BROKER, PORT, 60)
    except Exception as e:
        print(f"\n❌ FATAL ERROR: Could not connect to MQTT Broker at '{BROKER}'")
        print(f"Details: {e}")
        return

    # Start MQTT background loop
    print("🔄 Starting MQTT loop...")
    mqtt_client.loop_start()
    
    # Optional: Keep-alive check print
    print(f"📡 Waiting for data on topic '{TOPIC}'...")
    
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
