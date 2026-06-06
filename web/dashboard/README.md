# Arduino Heart Rate Dashboard

This project displays real-time heart rate data from an Arduino sensor on a web dashboard.

## Prerequisites

To run this project on a new laptop, you will need:

1.  **Python 3.7+**: Make sure Python is installed and added to your system PATH.
2.  **Arduino**: An Arduino with the PPG sensor connected and running the code that outputs heart rate data via Serial.
3.  **Internet Connection**: Required for loading the Chart.js library for the dashboard (unless you download it locally).

## Installation

1.  **Copy the Files**: Transfer this folder to the new laptop.
2.  **Install Dependencies**:
    Open a terminal/command prompt in this folder and run:
    ```bash
    pip install -r requirements.txt
    ```
    This will install `pyserial` (for Arduino communication) and `websockets` (for the dashboard server).

## Running the Dashboard

1.  **Connect the Arduino**: Plug your Arduino into the USB port.
2.  **Start the Server**:
    Run the following command in the terminal:
    ```bash
    python dashboard_server.py
    ```
    The server will automatically detect the Arduino port and start listening.
3.  **Open the Dashboard**:
    Open `dashboard.html` in your web browser (double-click the file).

## Troubleshooting

-   **Connection Failed**: Ensure the Arduino is not being used by another program (like the Arduino IDE Serial Monitor). The server needs exclusive access to the serial port.
-   **No Data**: Check if the Arduino is outputting data in the expected format: `Heart Rate (avg, bpm): <value>`.
