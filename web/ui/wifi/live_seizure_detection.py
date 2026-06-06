import paho.mqtt.client as mqtt
import numpy as np
import time
import re
from collections import deque

# --- CONFIGURATION ---
BROKER = "broker.hivemq.com"
PORT = 1883
TOPIC = "ARMOR_DATA"

SAMPLING_RATE = 17       # Hz
WINDOW_SECONDS = 6       # seconds
WINDOW_SIZE = int(SAMPLING_RATE * WINDOW_SECONDS) # 102 samples
THRESHOLD_G = 4.0
THRESHOLD_MAG = THRESHOLD_G * 9.80665 # 39.2266 m/s^2

# --- STATE ---
magnitude_buffer = deque(maxlen=WINDOW_SIZE)

def parse_sensor_data(raw_data):
    """
    Parses the sensor data string:
    EMG:1785.368042 EDA:1624.234009 TEMP:23.296875 ACC_X:0.053271 ACC_Y:0.531513 ACC_Z:9.724051
    """
    try:
        pattern = r"(\w+):([-+]?\d*\.\d+|\d+)"
        matches = re.findall(pattern, raw_data)
        
        data = {}
        for key, value in matches:
            data[key.lower()] = float(value)
            
        return data
    except Exception as e:
        return None

def on_connect(client, userdata, flags, reason_code, properties):
    if reason_code == 0:
        print(f"Connected to MQTT Broker ({BROKER})")
        client.subscribe(TOPIC)
        print(f"Subscribed to topic: {TOPIC}")
        print(f"Seizure detection active. Threshold: {THRESHOLD_G}g ({THRESHOLD_MAG:.2f} m/s^2)")
        print(f"Window size: {WINDOW_SECONDS} seconds ({WINDOW_SIZE} samples)")
    else:
        print(f"Connection failed with reasoning code {reason_code}")

def on_message(client, userdata, msg):
    try:
        payload = msg.payload.decode()
        parsed = parse_sensor_data(payload)
        print(f"Received: {payload}") # Debug: uncomment to see raw data
        
        if parsed and all(k in parsed for k in ["acc_x", "acc_y", "acc_z"]):
            ax = parsed["acc_x"]
            ay = parsed["acc_y"]
            az = parsed["acc_z"]
            
            # Calculate current magnitude
            magnitude = np.sqrt(ax**2 + ay**2 + az**2)
            magnitude_buffer.append(magnitude)
            
            # If buffer is full, check for seizure
            if len(magnitude_buffer) == WINDOW_SIZE:
                avg_magnitude = sum(magnitude_buffer) / WINDOW_SIZE
                
                if avg_magnitude > THRESHOLD_MAG:
                    print(f"!!! SEIZURE DETECTED !!! | Avg Magnitude: {avg_magnitude:.2f} m/s^2 | Time: {time.ctime()}")
                else:
                    # Optional: Print status for debug
                    # print(f"Normal | Avg Magnitude: {avg_magnitude:.2f} m/s^2", end='\r')
                    pass
        
    except Exception as e:
        print(f"Error in MQTT callback: {e}")

def main():
    mqtt_client = mqtt.Client(mqtt.CallbackAPIVersion.VERSION2)
    mqtt_client.on_connect = on_connect
    mqtt_client.on_message = on_message
    
    print(f"Connecting to {BROKER}...")
    try:
        mqtt_client.connect(BROKER, PORT, 60)
        mqtt_client.loop_forever()
    except KeyboardInterrupt:
        print("\nExiting detection...")
    finally:
        mqtt_client.disconnect()

if __name__ == "__main__":
    main()
