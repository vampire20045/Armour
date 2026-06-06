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
        if "Body Temperature=" in data:
            try:
                temp = data.split("Body Temperature=")[1].split("'c/")[0]
                gsr = data.split("GSR Count=")[1].split("/")[0]
                emg = data.split("EMG Data = ")[1]
                
                parsed_data = {
                    "temperature": float(temp),
                    "gsr": int(gsr),
                    "emg": int(emg)
                }
                
                message = json.dumps(parsed_data)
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
                    print(f"Arduino data: {data}")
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