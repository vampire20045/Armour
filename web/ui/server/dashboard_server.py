import asyncio
import websockets
import json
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
            
            if "Accelerometer:" in data:
                self.current_sensor = "accelerometer"
                print("\nAccelerometer:")
            elif "Gyroscope:" in data:
                self.current_sensor = "gyroscope"
            elif "Orientation =" in data:
                # Format: Orientation = ORIENTATION_UP
                try:
                    orientation = data.split("=")[1].strip()
                    message = json.dumps({
                        "type": "orientation",
                        "value": orientation
                    })
                    # Assuming Accel comes after Orientation in the loop
                    self.current_sensor = "accelerometer"
                    print("\nAccelerometer: (next)")
                except IndexError:
                    pass
            elif "x:" in data and hasattr(self, 'current_sensor'):
                # Format: x:-0.138864, y:-0.395642, z: 9.849746
                try:
                    parts = data.split(",")
                    x = float(parts[0].split(":")[1])
                    y = float(parts[1].split(":")[1])
                    z = float(parts[2].split(":")[1])
                    
                    if self.current_sensor == "accelerometer":
                        print(f"x: {x:.6f}, y: {y:.6f}, z: {z:.6f}")

                    message = json.dumps({
                        "type": self.current_sensor,
                        "x": x,
                        "y": y,
                        "z": z
                    })
                except (ValueError, IndexError):
                    pass
                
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
                data = self.arduino.read_data()
                if data:
                    print(f"RAW DATA: '{data}'") # Debug: Print exactly what we get
                    await self.distribute_data(data)
                await asyncio.sleep(0.1)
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
            
    async def start_server(self, host="localhost", port=8765):
        arduino_task = asyncio.create_task(self.arduino_reader())
        server = await websockets.serve(self.handler, host, port)
        print(f"WebSocket server started at ws://{host}:{port}")
        
        try:
            await server.wait_closed()
        finally:
            self.running = False
            await arduino_task

# Main execution
if __name__ == "__main__":
    server = DashboardServer()
    asyncio.run(server.start_server())