import pandas as pd
import numpy as np
from scipy import stats, signal
from sklearn.model_selection import train_test_split
import tensorflow as tf
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import Dense, Dropout, BatchNormalization
from tensorflow.keras.optimizers import Adam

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

def create_dataset(df, window_size, step_size):
    X = []
    y = []
    data = df[['ax', 'ay', 'az']].values
    labels = df['label'].values
    
    for i in range(0, len(df) - window_size, step_size):
        raw_window = data[i : i + window_size]
        
        # Extract Frequency Features
        features = extract_fft_features(raw_window)
        
        X.append(features)
        
        # Get Label
        label = stats.mode(labels[i : i + window_size], axis=None, keepdims=False)[0]
        y.append(label)
        
    return np.array(X), np.array(y)

# --- 1. LOAD DATA ---
print("Loading data...")
df_false = pd.read_csv('Armour\model_files\combined_false.csv')
df_true = pd.read_csv('Armour\model_files\combined_true.csv')

print("Processing windows & computing FFT...")
X_false, y_false = create_dataset(df_false, WINDOW_SIZE, STEP_SIZE)
X_true, y_true = create_dataset(df_true, WINDOW_SIZE, STEP_SIZE)

X = np.concatenate([X_false, X_true])
y = np.concatenate([y_false, y_true])

print(f"Total Windows: {X.shape[0]}")
print(f"Feature Vector Length: {X.shape[1]}") # Should be ~52 (Nyquist frequency bins)

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

# --- 2. BUILD MODEL ---
# Since input is now a 1D Frequency Spectrum (not a time sequence), 
# we use a Dense Neural Network (DNN) instead of LSTM.
model = Sequential()

model.add(Dense(64, activation='relu', input_shape=(X.shape[1],)))
model.add(BatchNormalization())
model.add(Dropout(0.3))

model.add(Dense(32, activation='relu'))
model.add(BatchNormalization())
model.add(Dropout(0.3))

model.add(Dense(1, activation='sigmoid'))

model.compile(optimizer=Adam(learning_rate=0.001), loss='binary_crossentropy', metrics=['accuracy'])
model.summary()

# --- 3. TRAIN ---
history = model.fit(
    X_train, y_train,
    epochs=30,
    batch_size=16,
    validation_data=(X_test, y_test),
    verbose=1
)

model.save('seizure_fft_model.h5')
print("✅ FFT-based Model Saved as 'seizure_fft_model.h5'")