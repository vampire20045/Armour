import pandas as pd
import numpy as np
from scipy import stats, signal
from sklearn.model_selection import train_test_split
import tensorflow as tf
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import Dense, Dropout, BatchNormalization
from tensorflow.keras.optimizers import Adam
import matplotlib.pyplot as plt
from sklearn.utils.class_weight import compute_class_weight

# --- CONFIGURATION ---
SAMPLING_RATE = 17       # 17 Hz
WINDOW_SECONDS = 6       # 6 seconds
WINDOW_SIZE = int(SAMPLING_RATE * WINDOW_SECONDS) # 102 samples
STEP_SIZE = int(SAMPLING_RATE * 1) # 1 second overlap

# Filter Configuration (1Hz to 8Hz - The "Tremor" Range)
# We stop at 8Hz because your 17Hz sensor cannot see faster than 8.5Hz (Nyquist)
LOW_CUT = 1.0 
HIGH_CUT = 8.0 

def butter_bandpass_filter(data, lowcut, highcut, fs, order=4):
    nyq = 0.5 * fs
    low = lowcut / nyq
    high = highcut / nyq
    b, a = signal.butter(order, [low, high], btype='band')
    y = signal.lfilter(b, a, data)
    return y

def extract_fft_features(window_data):
    """
    Takes a window of (102, 3) raw accelerometer data.
    Returns the Frequency Spectrum (FFT) of the Magnitude.
    """
    # 1. Calculate Magnitude
    mag = np.sqrt(np.sum(window_data**2, axis=1))
    
    # 2. Bandpass Filter (Removes Gravity & High Freq Noise)
    filtered_mag = butter_bandpass_filter(mag, LOW_CUT, HIGH_CUT, SAMPLING_RATE)
    
    # 3. Compute FFT
    # We use rfft (Real FFT) which returns only the positive frequencies
    fft_coeffs = np.abs(np.fft.rfft(filtered_mag))
    
    # Normalize FFT (so signal strength doesn't matter, only shape)
    fft_coeffs = fft_coeffs / (np.max(fft_coeffs) + 1e-9)
    
    return fft_coeffs

def extract_combined_features(window_data):
    """
    Combines frequency-domain (FFT) + time-domain statistical features
    for better seizure pattern detection
    """
    # Calculate Magnitude
    mag = np.sqrt(np.sum(window_data**2, axis=1))
    
    # Bandpass Filter (1-8Hz tremor range)
    filtered_mag = butter_bandpass_filter(mag, LOW_CUT, HIGH_CUT, SAMPLING_RATE)
    
    # === FREQUENCY FEATURES (FFT) ===
    fft_coeffs = np.abs(np.fft.rfft(filtered_mag))
    fft_coeffs = fft_coeffs / (np.max(fft_coeffs) + 1e-9)
    
    # === TIME-DOMAIN FEATURES ===
    time_features = []
    
    # Statistical moments
    time_features.append(np.mean(filtered_mag))           # Mean amplitude
    time_features.append(np.std(filtered_mag))            # Standard deviation
    time_features.append(np.var(filtered_mag))            # Variance
    time_features.append(np.max(filtered_mag))            # Peak amplitude
    time_features.append(np.min(filtered_mag))            # Minimum
    time_features.append(np.ptp(filtered_mag))            # Peak-to-peak range
    
    # Percentiles (distribution shape)
    time_features.append(np.percentile(filtered_mag, 25)) # Q1
    time_features.append(np.percentile(filtered_mag, 50)) # Median
    time_features.append(np.percentile(filtered_mag, 75)) # Q3
    time_features.append(np.percentile(filtered_mag, 75) - np.percentile(filtered_mag, 25))  # IQR
    
    # Higher-order statistics
    time_features.append(stats.skew(filtered_mag))        # Skewness (asymmetry)
    time_features.append(stats.kurtosis(filtered_mag))    # Kurtosis (peakedness)
    
    # Signal energy
    time_features.append(np.sum(filtered_mag**2))         # Total energy
    
    # Zero-crossing rate (oscillation measure)
    zero_crossings = np.sum(np.diff(np.sign(filtered_mag)) != 0)
    time_features.append(zero_crossings / len(filtered_mag))
    
    # === COMBINE ALL FEATURES ===
    combined = np.concatenate([fft_coeffs, time_features])
    return combined

def create_dataset(df, window_size, step_size):
    X = []
    y = []
    data = df[['ax', 'ay', 'az']].values
    labels = df['label'].values
    
    for i in range(0, len(df) - window_size, step_size):
        raw_window = data[i : i + window_size]
        
        # Extract COMBINED Features (FFT + Time-domain)
        features = extract_combined_features(raw_window)  # Changed here
        
        X.append(features)
        
        # Get Label
        label = stats.mode(labels[i : i + window_size], axis=None, keepdims=False)[0]
        y.append(label)
        
    return np.array(X), np.array(y)

# --- 1. LOAD DATA ---
print("Loading data...")
df_false = pd.read_csv(r'C:\Users\YadavPaidimu\Desktop\bitbucket--\i2i_model\Armour\model_files\combined_false.csv')
df_true = pd.read_csv(r'C:\Users\YadavPaidimu\Desktop\bitbucket--\i2i_model\Armour\model_files\combined_true.csv')

print("Processing windows & computing FFT...")
X_false, y_false = create_dataset(df_false, WINDOW_SIZE, STEP_SIZE)
X_true, y_true = create_dataset(df_true, WINDOW_SIZE, STEP_SIZE)

X = np.concatenate([X_false, X_true])
y = np.concatenate([y_false, y_true])

print(f"Total Windows: {X.shape[0]}")
print(f"Feature Vector Length: {X.shape[1]}") # Should be ~66 now (52 FFT + 14 time)

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# --- DATA DIAGNOSTICS ---
print("\n" + "="*50)
print("DATA ANALYSIS:")
print("="*50)
print(f"Total samples: {len(X)}")
print(f"Training samples: {len(X_train)}")
print(f"Test samples: {len(X_test)}")
print(f"\nClass distribution (overall):")
print(f"  Normal (0): {np.sum(y == 0)} ({100*np.sum(y == 0)/len(y):.1f}%)")
print(f"  Seizure (1): {np.sum(y == 1)} ({100*np.sum(y == 1)/len(y):.1f}%)")
print(f"\nClass distribution (training):")
print(f"  Normal (0): {np.sum(y_train == 0)} ({100*np.sum(y_train == 0)/len(y_train):.1f}%)")
print(f"  Seizure (1): {np.sum(y_train == 1)} ({100*np.sum(y_train == 1)/len(y_train):.1f}%)")
print(f"\nFeature vector shape: {X.shape}")
print("="*50 + "\n")

# Check for class imbalance - if severe, use class weights
class_ratio = np.sum(y == 0) / np.sum(y == 1)
if class_ratio > 2 or class_ratio < 0.5:
    print(f"⚠️ WARNING: Class imbalance detected (ratio: {class_ratio:.2f})")
    print("   Consider using class_weight in model.fit()")

# Calculate class weights
class_weights = compute_class_weight(
    'balanced',
    classes=np.unique(y_train),
    y=y_train
)
class_weight_dict = {i: class_weights[i] for i in range(len(class_weights))}

print(f"Using class weights: {class_weight_dict}\n")

# --- 2. BUILD MODEL ---
model = Sequential()

# First layer - Increased capacity for more features
model.add(Dense(256, activation='relu', input_shape=(X.shape[1],)))  # Increased from 128
model.add(BatchNormalization())
model.add(Dropout(0.3))

# Second layer
model.add(Dense(128, activation='relu'))  # Increased from 64
model.add(BatchNormalization())
model.add(Dropout(0.2))

# Third layer
model.add(Dense(64, activation='relu'))  # Increased from 32
model.add(BatchNormalization())
model.add(Dropout(0.1))

# Fourth layer (NEW - deeper network)
model.add(Dense(32, activation='relu'))
model.add(Dropout(0.1))

# Output layer
model.add(Dense(1, activation='sigmoid'))

# Use a learning rate scheduler
from tensorflow.keras.callbacks import ReduceLROnPlateau, EarlyStopping

reduce_lr = ReduceLROnPlateau(
    monitor='val_loss',
    factor=0.5,
    patience=8,      # Increased from 5
    min_lr=1e-7,     # Lower minimum
    verbose=1
)

early_stop = EarlyStopping(
    monitor='val_loss',
    patience=15,     # Increased from 10
    restore_best_weights=True,
    verbose=1
)

model.compile(
    optimizer=Adam(learning_rate=0.001),
    loss='binary_crossentropy',
    metrics=['accuracy']
)
model.summary()

# --- 3. TRAIN ---
history = model.fit(
    X_train, y_train,
    epochs=100,      # Increased from 50
    batch_size=32,   # Larger batch for stability
    validation_data=(X_test, y_test),
    callbacks=[reduce_lr, early_stop],  # Added callbacks
    class_weight=class_weight_dict,  # Added class weights
    verbose=1
)

model.save('seizure_fft_model.h5')
print("✅ FFT-based Model Saved as 'seizure_fft_model.h5'")

# --- 4. PLOT LEARNING CURVES ---
# Create figure with 2 subplots
fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(14, 5))

# Plot 1: Loss over epochs
ax1.plot(history.history['loss'], label='Training Loss', linewidth=2)
ax1.plot(history.history['val_loss'], label='Validation Loss', linewidth=2)
ax1.set_xlabel('Epoch', fontsize=12)
ax1.set_ylabel('Loss', fontsize=12)
ax1.set_title('Model Loss Over Epochs', fontsize=14, fontweight='bold')
ax1.legend(fontsize=10)
ax1.grid(True, alpha=0.3)

# Plot 2: Accuracy over epochs
ax2.plot(history.history['accuracy'], label='Training Accuracy', linewidth=2)
ax2.plot(history.history['val_accuracy'], label='Validation Accuracy', linewidth=2)
ax2.set_xlabel('Epoch', fontsize=12)
ax2.set_ylabel('Accuracy', fontsize=12)
ax2.set_title('Model Accuracy Over Epochs', fontsize=14, fontweight='bold')
ax2.legend(fontsize=10)
ax2.grid(True, alpha=0.3)

plt.tight_layout()
plt.savefig('training_history.png', dpi=300, bbox_inches='tight')
print("📊 Training plots saved as 'training_history.png'")

# Print final metrics
print("\n" + "="*50)
print("FINAL METRICS:")
print("="*50)
print(f"Training Accuracy: {history.history['accuracy'][-1]:.4f}")
print(f"Validation Accuracy: {history.history['val_accuracy'][-1]:.4f}")
print(f"Training Loss: {history.history['loss'][-1]:.4f}")
print(f"Validation Loss: {history.history['val_loss'][-1]:.4f}")
print("="*50)

# Show plot
plt.show()