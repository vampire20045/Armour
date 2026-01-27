import json
import paho.mqtt.client as mqtt
import re
import numpy as np
import tensorflow as tf
from collections import deque
from scipy import signal
import time

# --- CONFIGURATION ---
BROKER = "broker.hivemq.com"
PORT = 1883
TOPIC = "ARMOR_DATA"
MODEL_PATH = r'C:\Users\Rohith\Desktop\Machine_Learning\Deep learning\model_imu\Armour\model_files\seizure_fft_model.h5' 
SAMPLING_RATE = 17
WINDOW_SECONDS = 6
WINDOW_SIZE = int(SAMPLING_RATE * WINDOW_SECONDS) # 102

# Filter Settings (Must match training!)
LOW_CUT = 1.0
HIGH_CUT = 8.0

# --- GLOBAL STATE ---
data_buffer = deque(maxlen=WINDOW_SIZE)
model = None

# --- PREPROCESSING FUNCTIONS ---
def butter_bandpass_filter(data, lowcut, highcut, fs, order=4):
    nyq = 0.5 * fs
    low = lowcut / nyq
    high = highcut / nyq
    b, a = signal.butter(order, [low, high], btype='band')
    y = signal.lfilter(b, a, data)
    return y

def extract_live_features(raw_window_array):
    # 1. Magnitude
    mag = np.sqrt(np.sum(raw_window_array**2, axis=1))
    
    # 2. Filter
    filtered_mag = butter_bandpass_filter(mag, LOW_CUT, HIGH_CUT, SAMPLING_RATE)
    
    # 3. FFT
    fft_coeffs = np.abs(np.fft.rfft(filtered_mag))
    
    # 4. Normalize
    fft_coeffs = fft_coeffs / (np.max(fft_coeffs) + 1e-9)
    
    # 5. Reshape for model (1, 52)
    return fft_coeffs.reshape(1, -1)

# --- MQTT FUNCTIONS ---
def load_inference_model():
    global model
    try:
        print(f"Loading model from {MODEL_PATH}...")
        model = tf.keras.models.load_model(MODEL_PATH)
        print(f"✅ Model loaded!")
    except Exception as e:
        print(f"❌ Error loading model: {e}")
        exit(1)

def parse_sensor_data(raw_data):
    try:
        pattern = r"(\w+):([-+]?\d*\.\d+|\d+)"
        matches = re.findall(pattern, raw_data)
        data = {key.lower(): float(value) for key, value in matches}
        if all(k in data for k in ["acc_x", "acc_y", "acc_z"]):
            return [data["acc_x"], data["acc_y"], data["acc_z"]]
        return None
    except Exception:
        return None

def on_connect(client, userdata, flags, rc, properties):
    if hasattr(rc, "value"):
        print(f"Connected to Broker ({BROKER}) Code: {rc.value}")
    else:
        print(f"Connected to Broker ({BROKER}) Code: {rc}")
    client.subscribe(TOPIC)

def on_message(client, userdata, msg):
    global data_buffer
    
    try:
        payload = msg.payload.decode()
        sensor_values = parse_sensor_data(payload)
        
        if sensor_values:
            data_buffer.append(sensor_values)
            
            # Check if we have 6 seconds of data
            if len(data_buffer) == WINDOW_SIZE:
                
                # 1. Prepare Data
                raw_window = np.array(data_buffer)
                
                # 2. Extract FFT Features (Same as training)
                input_features = extract_live_features(raw_window)
                
                # 3. Predict
                prediction_score = model.predict(input_features, verbose=0)[0][0]
                
                timestamp = time.strftime("%H:%M:%S")
                if prediction_score > 0.7: 
                    print(f"[{timestamp}] ⚠️ SEIZURE DETECTED! (Conf: {prediction_score:.2f})")
                else:
                    print(f"[{timestamp}] ✅ Normal (Conf: {prediction_score:.2f})")
                
                # 4. Clear buffer (Wait for next fresh window)
                data_buffer.clear()
            
            else:
                 print(f"Collecting data... {len(data_buffer)}/{WINDOW_SIZE}", end='\r')

    except Exception as e:
        print(f"Error: {e}")

def main():
    load_inference_model()
    
    mqtt_client = mqtt.Client(mqtt.CallbackAPIVersion.VERSION2)
    mqtt_client.on_connect = on_connect
    mqtt_client.on_message = on_message
    
    print(f"Connecting to MQTT Broker {BROKER}...")
    mqtt_client.connect(BROKER, PORT, 60)
    
    try:
        mqtt_client.loop_forever()
    except KeyboardInterrupt:
        print("\nExiting...")
        mqtt_client.disconnect()

if __name__ == "__main__":
    main()