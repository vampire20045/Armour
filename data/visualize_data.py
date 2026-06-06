import pandas as pd
import matplotlib.pyplot as plt
import matplotlib.dates as mdates
import os
import glob
import sys

def plot_file(file_path, output_dir):
    if not os.path.exists(file_path):
        print(f"File not found: {file_path}")
        return

    try:
        print(f"Plotting {file_path}...")
        df = pd.read_csv(file_path)
        
        # Check columns
        required_cols = ['timestamp', 'ax', 'ay', 'az']
        if not all(col in df.columns for col in required_cols):
            print(f"Columns missing in {file_path}. Found: {df.columns}")
            return

        # Convert timestamp to datetime
        if 'timestamp' in df.columns:
            # Check if timestamp is likely seconds (unix epoch)
            if df['timestamp'].iloc[0] > 1000000000: 
                df['datetime'] = pd.to_datetime(df['timestamp'], unit='s')
            else:
                # Assume strictly relative seconds if small numbers, though less likely for "timestamp"
                df['datetime'] = pd.to_datetime(df['timestamp'], unit='s') # Fallback
                
            x_axis = df['datetime']
        else:
            x_axis = range(len(df))

        fig = plt.figure(figsize=(16, 10))
        
        # Plot X, Y, Z
        ax1 = plt.subplot(2, 1, 1)
        ax1.plot(x_axis, df['ax'], label='Acc X', alpha=0.7, linewidth=1)
        ax1.plot(x_axis, df['ay'], label='Acc Y', alpha=0.7, linewidth=1)
        ax1.plot(x_axis, df['az'], label='Acc Z', alpha=0.7, linewidth=1)
        ax1.set_title(f'Accelerometer Data: {os.path.basename(file_path)}')
        ax1.set_ylabel('Acceleration (m/s^2)')
        ax1.legend(loc='upper right')
        ax1.grid(True)
        # Format Date/Time on X-axis
        ax1.xaxis.set_major_formatter(mdates.DateFormatter('%H:%M:%S'))
        
        # Plot Magnitude
        import numpy as np
        mag = np.sqrt(df['ax']**2 + df['ay']**2 + df['az']**2)
        
        ax2 = plt.subplot(2, 1, 2, sharex=ax1) # Share X axis so zooming locks
        ax2.plot(x_axis, mag, label='Magnitude', color='black', alpha=0.8, linewidth=1.5)
        ax2.axhline(y=np.mean(mag), color='r', linestyle='--', label=f'Mean: {np.mean(mag):.2f}')
        ax2.set_title('Acceleration Magnitude vector')
        ax2.set_xlabel('Time')
        ax2.set_ylabel('Magnitude')
        ax2.legend(loc='upper right')
        ax2.grid(True)
        ax2.xaxis.set_major_formatter(mdates.DateFormatter('%H:%M:%S.%f'))

        plt.xticks(rotation=45)
        plt.tight_layout()
        
        # Save plot
        label_dir = os.path.basename(os.path.dirname(file_path)) # 'true' or 'false'
        save_dir = os.path.join(output_dir, label_dir)
        if not os.path.exists(save_dir):
            os.makedirs(save_dir)
            
        filename = os.path.basename(file_path).replace('.csv', '.png')
        save_path = os.path.join(save_dir, filename)
        
        plt.savefig(save_path, dpi=100)
        plt.close(fig) # Close memory
        print(f"Saved: {save_path}")
            
    except Exception as e:
        print(f"Error plotting {file_path}: {e}")

if __name__ == "__main__":
    base_dir = r'c:\Users\GuptaAr\Documents\NEW\Armour\data'
    output_dir = os.path.join(base_dir, 'plots')
    
    if not os.path.exists(output_dir):
        os.makedirs(output_dir)
        
    # Process both True and False directories
    categories = ['true', 'false']
    
    total_files = 0
    for cat in categories:
        search_path = os.path.join(base_dir, cat, "*.csv")
        files = glob.glob(search_path)
        print(f"Found {len(files)} files in {cat}...")
        
        for f in files:
            plot_file(f, output_dir)
            total_files += 1
            
    print(f"Done! Generated {total_files} plots in {output_dir}")
