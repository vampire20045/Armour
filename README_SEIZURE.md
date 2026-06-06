# Seizure Detection Device — Problem Statement

## Overview
This project builds an on-body seizure detection system using a wearable watch that samples multiple sensors, performs on-device (edge) inference with machine learning models, and predicts early seizures to enable timely alerts and interventions.

## Problem Statement
Epileptic seizures can be sudden and life-threatening. Continuous monitoring with clinical devices is expensive and intrusive. We aim to develop a low-cost, wrist-worn system that:
- Collects multimodal physiological and motion sensor data.
- Runs an optimized ML model locally on the watch (edge inference).
- Detects seizures and, where possible, predicts an early onset (pre-ictal) to provide timely alerts.

## Device & Sensors
The wearable watch collects synchronized sensor streams, typically including:
- Accelerometer (3-axis) — for movement and convulsion detection
- Gyroscope (3-axis) — orientation and motion dynamics
- EDA (electrodermal activity / GSR) — sympathetic nervous system arousal
- EMG (electromyography) — muscle activity useful for convulsion detection
- PPG / optical sensor — heart rate and pulse waveform
- (Optional) ECG or dry-electrode signals — cardiac and electrical activity
- Ambient sensors (optional) — temperature, proximity

Sensor sampling rates, power budgets, and synchronization are configured to balance detection performance and battery life. In this project we prioritize EDA and EMG signals to reduce or eliminate dependence on EEG sensors while still detecting and predicting seizures and convulsive events.

## On-Device ML (Edge)
- Models: lightweight architectures (e.g., small CNNs, 1D-CNN, temporal convs, LSTM/GRU with pruning, or quantized transformers) trained on preprocessed time-series features (raw windows, FFT, spectrograms, statistical features).
- Optimizations: quantization (int8), pruning, model distillation, and use of inference runtimes (TensorFlow Lite, ONNX Runtime Mobile) to fit constrained memory and CPU budgets.
- Latency target: real-time or near-real-time inference (sub-second to a few seconds) depending on window size.

## Early Seizure Prediction
- Objective: identify pre-ictal patterns minutes to seconds before clinical seizure onset.
- Approach: sliding-window analysis with overlapping windows, ensembled outputs, and temporal smoothing to reduce false alarms.
- Evaluation: measure prediction horizon, sensitivity (true positive rate), false alarm rate per hour, precision, and detection latency.

## Data Pipeline
- Data collection: synchronized CSV recordings from watch sensors (see `data/`), labeled with seizure/no-seizure and timestamps.
- Preprocessing: filtering, resampling, windowing, artifact removal, and feature extraction (FFT, band power, HRV metrics).
- Training: split by subject/session to avoid leakage; cross-validation to estimate generalization.
- Model artifacts: stored under `model_files/` (trained weights, quantized artifacts).

## Evaluation Metrics
- Sensitivity (recall) and specificity
- Precision and F1-score
- False alarms per 24 hours (or per hour)
- ROC-AUC where applicable
- Prediction lead time (how early seizures are predicted)
- On-device inference time and memory footprint

## Deployment Constraints
- Battery life and duty cycling
- On-device compute limits (CPU, memory)
- Robustness to motion artifacts and varying placement
- Privacy: data minimization and secure transfer for cloud uploads

## Integration & Alerts
- Local alerts (vibration, sound) on the watch
- Optional uplink: send event summaries or short clips to a paired phone or cloud server for clinician review
- MQTT/data collector scripts exist in `model_files/` and `mobile/` for telemetry and model testing

## Next Steps / Experiments
- Collect more labeled pre-ictal data and expand dataset diversity (age, seizure types)
- Try model compression techniques (quantization-aware training, pruning)
- Implement a calibration routine per user to reduce false positives
- Add adaptive thresholding and contextual filters (sleep vs awake)

## Where to Look in This Repo
- Data collection tools: `data_collection/`
- Data processing & visualization: `data/visualize_data.py`, `data/data_combiner.py`
- Models and training utilities: `model_files/` (models, training/testing scripts)
- Dashboard & edge integration: `dashboard/`, `mobile/`

## Contact / Notes
This README summarizes the problem and technical approach for building an edge-capable, wearable seizure detection and early-prediction system. Update sections with dataset statistics, model names, and specific benchmarks as experiments proceed.
