import json
import paho.mqtt.client as mqtt
import re
import numpy as np
import tensorflow as tf
from collections import deque
from scipy import signal, stats
import time
from pathlib import Path

# --- CONFIGURATION ---
BROKER = "broker.hivemq.com"
PORT = 1883
TOPIC = "ARMOR_DATA"
ALERT_TOPIC = "ARMOR_ALERTS"
# Resolve model path relative to this file's directory
MODEL_PATH = r"C:\Users\GuptaAr\Documents\NEW\Armour\model_files\seizure_fft_model_71.h5"
SAMPLING_RATE = 17
WINDOW_SECONDS = 6
WINDOW_SIZE = int(SAMPLING_RATE * WINDOW_SECONDS) # 102

# Filter Settings (Must match training!)
LOW_CUT = 1.0
HIGH_CUT = 8.0

# --- GLOBAL STATE ---
data_buffer = deque(maxlen=WINDOW_SIZE)
model = None
consecutive_seizure_count = 0
REQUIRED_CONSECUTIVE_SEIZURES = 2

# --- PREPROCESSING FUNCTIONS ---
def butter_bandpass_filter(data, lowcut, highcut, fs, order=4):
    nyq = 0.5 * fs
    low = lowcut / nyq
    high = highcut / nyq
    b, a = signal.butter(order, [low, high], btype='band')
    y = signal.lfilter(b, a, data)
    return y

def extract_live_features(raw_window_array):
    """
    MUST MATCH TRAINING: Extract combined FFT + time-domain features
    """
    # 1. Magnitude
    mag = np.sqrt(np.sum(raw_window_array**2, axis=1))
    
    # 2. Filter
    filtered_mag = butter_bandpass_filter(mag, LOW_CUT, HIGH_CUT, SAMPLING_RATE)
    
    # === FREQUENCY FEATURES (FFT) ===
    fft_coeffs = np.abs(np.fft.rfft(filtered_mag))
    fft_coeffs = fft_coeffs / (np.max(fft_coeffs) + 1e-9)
    
    # === TIME-DOMAIN FEATURES (ADDED - MUST MATCH TRAINING) ===
    time_features = []
    
    # Statistical moments
    time_features.append(np.mean(filtered_mag))
    time_features.append(np.std(filtered_mag))
    time_features.append(np.var(filtered_mag))
    time_features.append(np.max(filtered_mag))
    time_features.append(np.min(filtered_mag))
    time_features.append(np.ptp(filtered_mag))
    
    # Percentiles
    time_features.append(np.percentile(filtered_mag, 25))
    time_features.append(np.percentile(filtered_mag, 50))
    time_features.append(np.percentile(filtered_mag, 75))
    time_features.append(np.percentile(filtered_mag, 75) - np.percentile(filtered_mag, 25))
    
    # Higher-order statistics
    time_features.append(stats.skew(filtered_mag))
    time_features.append(stats.kurtosis(filtered_mag))
    
    # Signal energy
    time_features.append(np.sum(filtered_mag**2))
    
    # Zero-crossing rate
    zero_crossings = np.sum(np.diff(np.sign(filtered_mag)) != 0)
    time_features.append(zero_crossings / len(filtered_mag))
    
    # === COMBINE ALL FEATURES ===
    combined = np.concatenate([fft_coeffs, time_features])
    
    # Reshape for model (1, total_features)
    return combined.reshape(1, -1)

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
                
                # 2. Extract Combined Features (Same as training)
                input_features = extract_live_features(raw_window)
                
                # 3. Predict
                prediction_score = model.predict(input_features, verbose=0)[0][0]
                
                timestamp = time.strftime("%H:%M:%S")
                global consecutive_seizure_count
                
                if prediction_score > 0.5:
                    consecutive_seizure_count += 1
                    print(f"[{timestamp}] ⚠️ SEIZURE DETECTED! (Conf: {prediction_score:.2f}) [Count: {consecutive_seizure_count}/{REQUIRED_CONSECUTIVE_SEIZURES}]")
                    
                    if consecutive_seizure_count >= REQUIRED_CONSECUTIVE_SEIZURES:
                        print(f"🚨 ALERT TRIGGERED: {consecutive_seizure_count} consecutive seizures detected!")
                        alert_payload = {
                            "type": "seizure_alert",
                            "confidence": float(prediction_score),
                            "timestamp": timestamp,
                            "consecutive_count": consecutive_seizure_count,
                            "message": f"AI Model detected {consecutive_seizure_count} consecutive seizures with {prediction_score*100:.1f}% confidence."
                        }
                        client.publish(ALERT_TOPIC, json.dumps(alert_payload))
                else:
                    if consecutive_seizure_count > 0:
                        print(f"[{timestamp}] ✅ Normal (Conf: {prediction_score:.2f}) - Resetting seizure counter (was {consecutive_seizure_count})")
                    else:
                        print(f"[{timestamp}] ✅ Normal (Conf: {prediction_score:.2f})")
                    consecutive_seizure_count = 0
                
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