import json
import paho.mqtt.client as mqtt
import csv
import time
import os
from datetime import datetime
import re

# --- CONFIGURATION ---
BROKER = "broker.hivemq.com"
PORT = 1883
TOPIC = "ARMOR_DATA"
DATA_DIR = r'C:\Users\Rohith\Desktop\Machine_Learning\Deep learning\model_imu\Armour\data\false'

# 0 = Normal, 1 = Seizure
CURRENT_LABEL = 0      

RECORD_DURATION = 60       # Seconds
TARGET_HZ = 17            # Target Sampling Rate
# ---------------------

# CALCULATE EXACT SAMPLES NEEDED
TOTAL_SAMPLES_NEEDED = int(RECORD_DURATION * TARGET_HZ)
SAMPLE_INTERVAL = 1.0 / TARGET_HZ

if not os.path.exists(DATA_DIR):
    os.makedirs(DATA_DIR)

timestamp_str = datetime.now().strftime("%Y-%m-%d_%H-%M-%S")
label_str = "normal" if CURRENT_LABEL == 0 else "seizure"
filename = f"recording_{label_str}_{timestamp_str}.csv"
full_filepath = os.path.join(DATA_DIR, filename)

# Global variables for data collection
saved_count = 0
start_time = None
csv_file = None
csv_writer = None
last_sample_time = 0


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
        print(f"Parsing error: {e}")
        return None


def on_connect(client, userdata, flags, rc):
    print(f"Connected to MQTT Broker ({BROKER}) with code {rc}")
    client.subscribe(TOPIC)
    print(f"\n--- PREPARING: {label_str.upper()} ---")
    print(f"Target: {TOTAL_SAMPLES_NEEDED} samples (Exactly {TARGET_HZ} Hz)")
    print("--- RECORDING STARTED ---")


def on_message(client, userdata, msg):
    global saved_count, start_time, csv_writer, last_sample_time
    
    if saved_count >= TOTAL_SAMPLES_NEEDED:
        return
    
    try:
        payload = msg.payload.decode()
        parsed = parse_sensor_data(payload)
        
        if parsed and all(k in parsed for k in ["acc_x", "acc_y", "acc_z"]):
            now = time.time()
            
            # Initialize start time on first message
            if start_time is None:
                start_time = now
            
            # Check if it's time for the next sample
            next_sample_time = start_time + (saved_count * SAMPLE_INTERVAL)
            
            if now >= next_sample_time:
                ax = parsed["acc_x"]
                ay = parsed["acc_y"]
                az = parsed["acc_z"]
                
                # Save the row
                row = [now, ax, ay, az, CURRENT_LABEL]
                csv_writer.writerow(row)
                
                saved_count += 1
                
                # Progress Bar
                if saved_count % 100 == 0:
                    percent = (saved_count / TOTAL_SAMPLES_NEEDED) * 100
                    print(f"Progress: {saved_count}/{TOTAL_SAMPLES_NEEDED} ({percent:.1f}%)", end='\r')
                
                # Stop when target reached
                if saved_count >= TOTAL_SAMPLES_NEEDED:
                    end_time = time.time()
                    actual_duration = end_time - start_time
                    actual_hz = saved_count / actual_duration
                    
                    print(f"\n\n--- FINISHED ---")
                    print(f"Total Samples: {saved_count} (Target: {TOTAL_SAMPLES_NEEDED})")
                    print(f"Actual Time:   {actual_duration:.4f}s")
                    print(f"Average Hz:    {actual_hz:.2f} Hz")
                    print(f"Saved to: {full_filepath}")
                    
                    client.disconnect()
                    
    except Exception as e:
        print(f"Error in MQTT callback: {e}")


def main():
    global csv_file, csv_writer
    
    # Open CSV file
    csv_file = open(full_filepath, 'w', newline='')
    csv_writer = csv.writer(csv_file)
    csv_writer.writerow(["timestamp", "ax", "ay", "az", "label"])
    
    # Setup MQTT Client
    mqtt_client = mqtt.Client(mqtt.CallbackAPIVersion.VERSION1)
    mqtt_client.on_connect = on_connect
    mqtt_client.on_message = on_message
    
    print(f"Connecting to MQTT Broker {BROKER}...")
    mqtt_client.connect(BROKER, PORT, 60)
    
    # Start MQTT loop (blocking)
    try:
        mqtt_client.loop_forever()
    except KeyboardInterrupt:
        print("\nExiting...")
    finally:
        if csv_file:
            csv_file.close()
        mqtt_client.disconnect()


if __name__ == "__main__":
    main()