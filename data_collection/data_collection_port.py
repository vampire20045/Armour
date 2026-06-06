import serial
import csv
import time
import os
from datetime import datetime

# --- CONFIGURATION ---
SERIAL_PORT = 'COM7'       # CHECK YOUR PORT
BAUD_RATE = 115200
DATA_DIR = 'data'

# 0 = Normal, 1 = Seizure
CURRENT_LABEL = 0          

RECORD_DURATION = 60       # Seconds
TARGET_HZ = 100            # Target Sampling Rate
# ---------------------

# CALCULATE EXACT SAMPLES NEEDED
# 60s * 100Hz = 6000 samples exactly
TOTAL_SAMPLES_NEEDED = int(RECORD_DURATION * TARGET_HZ)
SAMPLE_INTERVAL = 1.0 / TARGET_HZ

if not os.path.exists(DATA_DIR):
    os.makedirs(DATA_DIR)

timestamp_str = datetime.now().strftime("%Y-%m-%d_%H-%M-%S")
label_str = "normal" if CURRENT_LABEL == 0 else "seizure"
filename = f"recording_{label_str}_{timestamp_str}.csv"
full_filepath = os.path.join(DATA_DIR, filename)

try:
    ser = serial.Serial(SERIAL_PORT, BAUD_RATE, timeout=1)
    time.sleep(2)
    ser.reset_input_buffer()
    print(f"Connected to {SERIAL_PORT}")
except Exception as e:
    print(f"Error: {e}")
    exit()

print(f"\n--- PREPARING: {label_str.upper()} ---")
print(f"Target: {TOTAL_SAMPLES_NEEDED} samples (Exactly {TARGET_HZ} Hz)")
for i in range(3, 0, -1):
    print(f"Starting in {i}...")
    time.sleep(1)

print("--- RECORDING STARTED ---")

start_time = time.time()
saved_count = 0

with open(full_filepath, 'w', newline='') as f:
    writer = csv.writer(f)
    writer.writerow(["timestamp", "ax", "ay", "az", "label"])

    while saved_count < TOTAL_SAMPLES_NEEDED:
        # 1. READ EVERYTHING (To keep sensor buffer empty)
        if ser.in_waiting:
            try:
                line = ser.readline().decode('utf-8', errors='ignore').strip()
                parts = line.split()
                
                # 2. CHECK IF IT IS TIME FOR THE NEXT SAMPLE
                # We calculate the Ideal Time for the NEXT sample
                # e.g., Sample 1 should be at start + 0.01s
                # e.g., Sample 2 should be at start + 0.02s
                now = time.time()
                next_sample_time = start_time + (saved_count * SAMPLE_INTERVAL)
                
                if now >= next_sample_time:
                    if len(parts) == 3:
                        ax = float(parts[0])
                        ay = float(parts[1])
                        az = float(parts[2])
                        
                        # Save the row
                        row = [now, ax, ay, az, CURRENT_LABEL]
                        writer.writerow(row)
                        
                        saved_count += 1
                        
                        # Progress Bar
                        if saved_count % 100 == 0:
                            percent = (saved_count / TOTAL_SAMPLES_NEEDED) * 100
                            print(f"Progress: {saved_count}/{TOTAL_SAMPLES_NEEDED} ({percent:.1f}%)", end='\r')
                            
            except ValueError:
                continue

# STATISTICS
end_time = time.time()
actual_duration = end_time - start_time
actual_hz = saved_count / actual_duration

print(f"\n\n--- FINISHED ---")
print(f"Total Samples: {saved_count} (Target: {TOTAL_SAMPLES_NEEDED})")
print(f"Actual Time:   {actual_duration:.4f}s")
print(f"Average Hz:    {actual_hz:.2f} Hz")
print(f"Saved to: {full_filepath}")

ser.close()
