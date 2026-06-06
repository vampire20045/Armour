import asyncio
import json
import os
import websockets
from arduino_controller import ArduinoController

class DashboardServer:
    def __init__(self):
        self.connected_clients = set()
        self.arduino = ArduinoController()
        self.running = False
        
    async def register(self, websocket):
        self.connected_clients.add(websocket)
        print(f"Client connected. Total clients: {len(self.connected_clients)}")
        
    async def unregister(self, websocket):
        self.connected_clients.remove(websocket)
        print(f"Client disconnected. Total clients: {len(self.connected_clients)}")
        
    async def distribute_data(self, data):
        if not self.connected_clients:
            return
            
        # Parse the data into a structured format
        try:
            message = None
            data = data.strip()
            
            # Detect sensor type headers (case-insensitive, with flexible matching)
            if "Accelerometer" in data or "accelerometer" in data or "ACCELEROMETER" in data:
                self.current_sensor = "accelerometer"
                print(f"[SENSOR] Switched to: accelerometer")
            elif "Gyroscope" in data or "gyroscope" in data or "GYROSCOPE" in data:
                self.current_sensor = "gyroscope"
                print(f"[SENSOR] Switched to: gyroscope")
            elif data.startswith("Orientation =") or "Orientation" in data:
                # Format: Orientation = ORIENTATION_UP
                if "=" in data:
                    orientation = data.split("=")[1].strip()
                    message = json.dumps({
                        "type": "orientation",
                        "value": orientation
                    })
            elif ("x:" in data.lower() or "x=" in data.lower()) and hasattr(self, 'current_sensor'):
                # Format: x:-0.138864, y:-0.395642, z: 9.849746 (flexible parsing)
                try:
                    parts = data.replace("=", ":").split(",")
                    x = float(parts[0].split(":")[1].strip())
                    y = float(parts[1].split(":")[1].strip())
                    z = float(parts[2].split(":")[1].strip())
                    
                    message = json.dumps({
                        "type": self.current_sensor,
                        "x": x,
                        "y": y,
                        "z": z
                    })
                    print(f"[DATA] {self.current_sensor}: x={x:.3f}, y={y:.3f}, z={z:.3f}")
                except (IndexError, ValueError) as parse_err:
                    print(f"[PARSE ERROR] Could not parse: {data} - {parse_err}")
                
            if message:
                await asyncio.gather(
                    *[client.send(message) for client in self.connected_clients]
                )
                
        except Exception as e:
            print(f"Error parsing data: {e}")
        
    async def arduino_reader(self):
        if not self.arduino.connect():
            print("Failed to connect to Arduino")
            return
            
        self.running = True
        try:
            while self.running:
                # DRAIN ALL PENDING DATA IN BUFFER
                while self.arduino.arduino and self.arduino.arduino.in_waiting > 0:
                    data = self.arduino.read_data()
                    if data:
                        print(f"Arduino data: {data}")  # Debug: re-enabled for troubleshooting
                        await self.distribute_data(data)
                
                # Tiny sleep to yield control but maintain high frequency
                await asyncio.sleep(0.001)
        finally:
            self.arduino.close()
        
    async def handler(self, websocket):
        # Removed the path parameter to match newer websockets library
        await self.register(websocket)
        try:
            async for message in websocket:
                # Handle client messages if needed
                pass
        finally:
            await self.unregister(websocket)
            
    async def start_server(self, host=None, port=None):
        bind_host = host if host is not None else os.environ.get("WS_HOST", "0.0.0.0")
        bind_port = int(port if port is not None else os.environ.get("WS_PORT", "8765"))
        arduino_task = asyncio.create_task(self.arduino_reader())
        server = await websockets.serve(self.handler, bind_host, bind_port)
        print(f"WebSocket server listening on ws://{bind_host}:{bind_port} (all interfaces if 0.0.0.0)")
        
        try:
            await server.wait_closed()
        finally:
            self.running = False
            await arduino_task

# Main execution
if __name__ == "__main__":
    server = DashboardServer()
    asyncio.run(server.start_server())