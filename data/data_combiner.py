import os
import pandas as pd

# --- CONFIGURATION ---
DATA_DIR = r'C:\Users\Rohith\Desktop\Machine_Learning\Deep learning\model_imu\Armour\data'
# Exact time interval for 17Hz (1 second / 17)
SAMPLING_INTERVAL = pd.Timedelta(seconds=1/17) 

def process_and_merge(folder_name, output_filename, label_value):
    folder_path = os.path.join(DATA_DIR, folder_name)
    all_data = []
    expected_total_rows = 0  # Variable to track sum of instances

    # Check if folder exists
    if not os.path.exists(folder_path):
        print(f"Folder not found: {folder_path}")
        return

    files = [f for f in os.listdir(folder_path) if f.endswith('.csv')]
    print(f"--- Processing '{folder_name}' ({len(files)} files) ---")

    for file in files:
        file_path = os.path.join(folder_path, file)
        try:
            df = pd.read_csv(file_path)
            
            # 1. Convert timestamp
            df['timestamp'] = pd.to_datetime(df['timestamp'], unit='s')
            df = df.set_index('timestamp')

            # 2. Resample to 17Hz
            df_resampled = df[['ax', 'ay', 'az']].resample(SAMPLING_INTERVAL).mean().interpolate(method='linear')
            
            # 3. Assign Label
            df_resampled['label'] = label_value
            
            # 4. Add to list and update expected row count
            all_data.append(df_resampled)
            expected_total_rows += len(df_resampled)
            
        except Exception as e:
            print(f"Error reading {file}: {e}")

    if all_data:
        # Combine all processed files
        combined_df = pd.concat(all_data)
        
        # --- VERIFICATION STEP ---
        actual_total_rows = len(combined_df)
        
        print(f"Sum of rows from processed instances: {expected_total_rows}")
        print(f"Rows in final combined file:          {actual_total_rows}")
        
        if expected_total_rows == actual_total_rows:
            print("✅ VERIFICATION SUCCESSFUL: Counts match.")
            combined_df.to_csv(output_filename)
            print(f"Saved to '{output_filename}'")
        else:
            print("❌ CRITICAL ERROR: Row counts do not match. File not saved.")
    else:
        print(f"No valid data found in {folder_name}")
    print("-" * 30)

# --- EXECUTION ---
process_and_merge(folder_name='false', output_filename='combined_false.csv', label_value=0)
process_and_merge(folder_name='true', output_filename='combined_true.csv', label_value=1)