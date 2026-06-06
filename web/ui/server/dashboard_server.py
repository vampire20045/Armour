import asyncio
import csv
import datetime
import json
import os
import re
import threading
import websockets
from http.server import BaseHTTPRequestHandler, HTTPServer
from arduino_controller import ArduinoController

try:
    import paho.mqtt.client as mqtt
    HAS_MQTT = True
except ImportError:
    HAS_MQTT = False
    print("[WARN] paho-mqtt not installed; AI seizure alerts disabled. Run: pip install paho-mqtt")

# MQTT config (matches predict.py)
MQTT_BROKER       = os.environ.get("MQTT_BROKER", "broker.hivemq.com")
MQTT_PORT         = int(os.environ.get("MQTT_PORT", "1883"))
MQTT_ALERT_TOPIC  = os.environ.get("MQTT_ALERT_TOPIC", "ARMOR_SEIZURE")

# Trigger an alert only when this many consecutive seizure windows are seen
SEIZURE_TRIGGER_COUNT = int(os.environ.get("SEIZURE_TRIGGER_COUNT", "2"))

# Matches the ARMOR_DATA topic payload:
# Publisher: Publishing 'EMG:1445.375 ACC_X:0.675 ACC_Y:0.805 ACC_Z:9.668 BODY_TEMPERATURE:27.23 EDA:1769.25' on the topic 'ARMOR_DATA'
ARMOR_DATA_RE = re.compile(
    r"EMG:(?P<emg>[-\d.]+)"
    r".*?ACC_X:(?P<acc_x>[-\d.]+)"
    r".*?ACC_Y:(?P<acc_y>[-\d.]+)"
    r".*?ACC_Z:(?P<acc_z>[-\d.]+)"
    r".*?BODY_TEMPERATURE:(?P<temp>[-\d.]+)"
    r".*?EDA:(?P<eda>[-\d.]+)"
)

# ── HTTP handler for saving recorded sessions ──────────────────────────────
class RecordingHandler(BaseHTTPRequestHandler):
    recordings_dir = "."  # overridden in start_server

    def do_OPTIONS(self):
        self.send_response(200)
        self._cors()
        self.end_headers()

    def do_POST(self):
        if self.path == "/analyze":
            self._handle_analyze()
            return
        if self.path != "/save-recording":
            self.send_response(404)
            self.end_headers()
            return

        length = int(self.headers.get("Content-Length", 0))
        body = self.rfile.read(length)
        try:
            payload = json.loads(body)
            username = payload.get("username", "unknown").strip() or "unknown"
            data = payload.get("data", [])

            # Sanitise: only word chars and hyphens allowed in filenames
            username = re.sub(r"[^\w\-]", "_", username)

            ts = datetime.datetime.now().strftime("%Y%m%d_%H%M%S")
            filename = f"{username}_{ts}.csv"
            filepath = os.path.join(self.recordings_dir, filename)

            if data:
                fields = sorted({k for row in data for k in row})
                with open(filepath, "w", newline="", encoding="utf-8") as fh:
                    writer = csv.DictWriter(fh, fieldnames=fields, extrasaction="ignore")
                    writer.writeheader()
                    writer.writerows(data)
            else:
                open(filepath, "w").close()   # empty file

            resp = json.dumps({"status": "ok", "filename": filename, "points": len(data)}).encode()
            self.send_response(200)
            self._cors()
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(resp)))
            self.end_headers()
            self.wfile.write(resp)
            print(f"[SAVE] {filepath}  ({len(data)} pts)")
        except Exception as exc:
            err = json.dumps({"status": "error", "message": str(exc)}).encode()
            self.send_response(500)
            self._cors()
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(err)))
            self.end_headers()
            self.wfile.write(err)

    def _handle_analyze(self):
        length = int(self.headers.get("Content-Length", 0))
        body = self.rfile.read(length)
        try:
            payload    = json.loads(body)
            filename   = payload.get("filename", "").strip()
            username   = payload.get("username",  "Unknown").strip() or "Unknown"
            start_time = payload.get("startTime", "")

            if filename:
                filepath = os.path.join(self.recordings_dir, filename)
            else:
                # fall back to the most-recent recording
                csvs = sorted(
                    [f for f in os.listdir(self.recordings_dir) if f.endswith(".csv")],
                    reverse=True,
                )
                if not csvs:
                    raise FileNotFoundError("No recordings found in the recordings directory")
                filepath = os.path.join(self.recordings_dir, csvs[0])

            if not os.path.isfile(filepath):
                raise FileNotFoundError(f"Recording not found: {filename}")

            from analysis_service import analyze_recording
            report = analyze_recording(filepath, username, start_time)

            resp = json.dumps({"status": "ok", "report": report}).encode()
            self.send_response(200)
            self._cors()
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(resp)))
            self.end_headers()
            self.wfile.write(resp)
            print(f"[ANALYZE] {os.path.basename(filepath)} "
                  f"→ {report['ai'].get('overall_status', '?')}")
        except Exception as exc:
            err = json.dumps({"status": "error", "message": str(exc)}).encode()
            self.send_response(500)
            self._cors()
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(err)))
            self.end_headers()
            self.wfile.write(err)

    def _cors(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")

    def log_message(self, *_):
        pass   # suppress default HTTP access log

class DashboardServer:
    def __init__(self):
        self.connected_clients = set()
        self.arduino = ArduinoController()
        self.running = False
        self.loop = None
        self.mqtt_client = None

    async def register(self, websocket):
        self.connected_clients.add(websocket)
        print(f"Client connected. Total clients: {len(self.connected_clients)}")

    async def unregister(self, websocket):
        self.connected_clients.discard(websocket)
        print(f"Client disconnected. Total clients: {len(self.connected_clients)}")

    async def broadcast(self, message: str):
        """Send message to all connected clients, removing dead ones."""
        if not self.connected_clients:
            return
        dead = set()
        for client in self.connected_clients:
            try:
                await client.send(message)
            except websockets.exceptions.ConnectionClosed:
                dead.add(client)
        self.connected_clients -= dead

    async def distribute_data(self, raw: str):
        """
        Parse one RAW line from the Arduino serial output.

        Actual format (observed):
          Publisher: Publishing 'EMG:1445.375000 ACC_X:0.675165 ACC_Y:0.805050
          ACC_Z:9.668983 BODY_TEMPERATURE:27.230469 EDA:1769.255005'
          on the topic 'ARMOR_DATA'

        Separator lines ("---...---") are silently skipped.
        """
        raw = raw.strip()
        if not raw or raw.startswith("---"):
            return

        m = ARMOR_DATA_RE.search(raw)
        if not m:
            # Not an ARMOR_DATA line – just log and ignore
            print(f"[SKIP] {raw[:80]}")
            return

        try:
            emg  = float(m.group("emg"))
            ax   = float(m.group("acc_x"))
            ay   = float(m.group("acc_y"))
            az   = float(m.group("acc_z"))
            temp = float(m.group("temp"))
            eda  = float(m.group("eda"))
        except ValueError as e:
            print(f"[PARSE ERROR] {e} — line: {raw[:80]}")
            return

        print(f"EMG:{emg:.2f}  ACC({ax:.3f},{ay:.3f},{az:.3f})  TEMP:{temp:.2f}  EDA:{eda:.2f}")

        # Build the combined_data message that App.jsx expects
        message = json.dumps({
            "type": "combined_data",
            "accel": {"x": ax, "y": ay, "z": az},
            "gyro":  {"x": 0.0, "y": 0.0, "z": 0.0},   # not in hardware yet
            "emg":   emg,
            "eda":   eda,
            "temp":  temp,
            # ppg / heartrate are not in the current payload;
            # leave them absent so App.jsx smoothing skips them gracefully
        })
        await self.broadcast(message)

    async def arduino_reader(self):
        if not self.arduino.connect():
            print("Failed to connect to Arduino")
            return

        self.running = True
        loop = asyncio.get_running_loop()
        queue: asyncio.Queue = asyncio.Queue(maxsize=500)

        def reader_thread():
            # Block on serial in a dedicated thread so we don't pay the
            # asyncio.sleep() tax between reads. readline() blocks until
            # a full line (up to the serial timeout) which is exactly
            # what we want — minimum latency, no busy-wait.
            ser = self.arduino.arduino
            while self.running and ser is not None and ser.is_open:
                try:
                    line = ser.readline().decode("utf-8", errors="ignore").strip()
                except Exception:
                    continue
                if not line:
                    continue
                try:
                    loop.call_soon_threadsafe(queue.put_nowait, line)
                except asyncio.QueueFull:
                    # Drop oldest to keep latency bounded under bursty load.
                    try:
                        queue.get_nowait()
                        loop.call_soon_threadsafe(queue.put_nowait, line)
                    except Exception:
                        pass

        t = threading.Thread(target=reader_thread, daemon=True)
        t.start()

        try:
            while self.running:
                data = await queue.get()
                await self.distribute_data(data)
        finally:
            self.running = False
            self.arduino.close()

    async def handler(self, websocket):
        await self.register(websocket)
        try:
            async for message in websocket:
                pass   # no client→server commands yet
        finally:
            await self.unregister(websocket)

    # ── MQTT bridge (predict.py → dashboard) ──
    def _on_mqtt_connect(self, client, userdata, flags, rc):
        if rc == 0:
            print(f"[MQTT] connected to {MQTT_BROKER}; subscribing to '{MQTT_ALERT_TOPIC}'")
            client.subscribe(MQTT_ALERT_TOPIC)
        else:
            print(f"[MQTT] connection failed (rc={rc})")

    def _on_mqtt_message(self, client, userdata, msg):
        try:
            payload = json.loads(msg.payload.decode(errors="replace"))
        except Exception as exc:
            print(f"[MQTT] bad payload: {exc}")
            return

        prediction        = payload.get("prediction", "normal")
        confidence        = float(payload.get("confidence", 0.0))
        consecutive_count = int(payload.get("consecutive_count", 0))
        ts                = payload.get("timestamp") or datetime.datetime.now().strftime("%H:%M:%S")

        if prediction != "seizure":
            return
        if consecutive_count < SEIZURE_TRIGGER_COUNT:
            return

        message = json.dumps({
            "type": "seizure_alert",
            "message": f"AI MODEL: Seizure activity detected ({confidence * 100:.1f}% confidence)",
            "confidence": confidence,
            "consecutive_count": consecutive_count,
            "timestamp": ts,
        })
        print(f"[ALERT] forwarding seizure_alert  conf={confidence:.2f} streak={consecutive_count}")
        if self.loop is not None:
            asyncio.run_coroutine_threadsafe(self.broadcast(message), self.loop)

    def start_mqtt_listener(self):
        if not HAS_MQTT:
            return
        try:
            client = mqtt.Client(mqtt.CallbackAPIVersion.VERSION1)
            client.on_connect = self._on_mqtt_connect
            client.on_message = self._on_mqtt_message
            client.connect(MQTT_BROKER, MQTT_PORT, keepalive=60)
            client.loop_start()
            self.mqtt_client = client
            print(f"[MQTT] listener started for topic '{MQTT_ALERT_TOPIC}'")
        except Exception as exc:
            print(f"[MQTT] failed to start listener: {exc}")

    async def start_server(self, host=None, port=None):
        bind_host = host if host is not None else os.environ.get("WS_HOST", "0.0.0.0")
        bind_port = int(port if port is not None else os.environ.get("WS_PORT", "8765"))

        self.loop = asyncio.get_running_loop()

        # ── recordings directory ──
        recordings_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "recordings")
        os.makedirs(recordings_dir, exist_ok=True)
        RecordingHandler.recordings_dir = recordings_dir

        # ── HTTP save server (separate thread) ──
        http_port = int(os.environ.get("HTTP_PORT", "8766"))
        http_srv = HTTPServer(("0.0.0.0", http_port), RecordingHandler)
        http_thread = threading.Thread(target=http_srv.serve_forever, daemon=True)
        http_thread.start()
        print(f"Recording HTTP server  → http://0.0.0.0:{http_port}/save-recording")
        print(f"Recordings saved to    → {recordings_dir}")

        # ── MQTT listener for predict.py alerts ──
        self.start_mqtt_listener()

        arduino_task = asyncio.create_task(self.arduino_reader())
        server = await websockets.serve(self.handler, bind_host, bind_port)
        print(f"WebSocket server listening on ws://{bind_host}:{bind_port}")

        try:
            await server.wait_closed()
        finally:
            self.running = False
            await arduino_task
            http_srv.shutdown()
            if self.mqtt_client is not None:
                try:
                    self.mqtt_client.loop_stop()
                    self.mqtt_client.disconnect()
                except Exception:
                    pass

if __name__ == "__main__":
    server = DashboardServer()
    asyncio.run(server.start_server())