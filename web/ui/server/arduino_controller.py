import serial
import time
import serial.tools.list_ports

class ArduinoController:
    def __init__(self, port=None, baudrate=115200):
        self.port = port or self.find_arduino_port()
        self.baudrate = baudrate
        self.arduino = None
        
    def find_arduino_port(self):
        ports = serial.tools.list_ports.comports()
        print("Available ports:")
        for port in ports:
            print(f"- {port.device}: {port.description}")
            if any(x in port.description for x in ['Arduino', 'KitProg', 'Cypress', 'Infineon', 'USB Serial']):
                return port.device
        return None
    
    def connect(self):
        try:
            self.arduino = serial.Serial(self.port, self.baudrate, timeout=1)
            time.sleep(2)  # Wait for Arduino to reset
            print(f"Connected to Arduino on {self.port}")
            return True
        except serial.SerialException as e:
            print(f"Error connecting to Arduino: {e}")
            return False
    
    def send_data(self, data):
        if self.arduino and self.arduino.is_open:
            self.arduino.write(f"{data}\n".encode())
    
    def read_data(self):
        if self.arduino and self.arduino.is_open and self.arduino.in_waiting > 0:
            try:
                return self.arduino.readline().decode('utf-8', errors='ignore').strip()
            except Exception:
                return None
        return None
    
    def close(self):
        if self.arduino and self.arduino.is_open:
            self.arduino.close()
            print("Arduino connection closed")

# For testing the ArduinoController in isolation
if __name__ == "__main__":
    controller = ArduinoController()
    if controller.connect():
        controller.send_data("LED_ON")
        
        try:
            while True:
                data = controller.read_data()
                if data:
                    print(f"Arduino says: {data}")
                #time.sleep(0.5)
        except KeyboardInterrupt:
            print("\nExiting...")
        finally:
            controller.close()