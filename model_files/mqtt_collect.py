import json
import paho.mqtt.client as mqtt
import re


# MQTT Broker settings
BROKER = "broker.hivemq.com"
PORT = 1883
TOPIC = "ARMOR_DATA"


def parse_sensor_data(raw_data):
    """
    Parses the sensor data string:
    EMG:1785.368042 EDA:1624.234009 TEMP:23.296875 ACC_X:0.053271 ACC_Y:0.531513 ACC_Z:9.724051
    """
    try:
        # Using regex to find key:value pairs
        pattern = r"(\w+):([-+]?\d*\.\d+|\d+)"
        matches = re.findall(pattern, raw_data)
       
        data = {}
        for key, value in matches:
            data[key.lower()] = float(value)
           
        # Group ACC data for cleaner JSON
        if all(k in data for k in ["acc_x", "acc_y", "acc_z"]):
            data["acc"] = {
                "x": data.pop("acc_x"),
                "y": data.pop("acc_y"),
                "z": data.pop("acc_z")
            }
           
        return data
    except Exception as e:
        print(f"Parsing error: {e}")
        return None


def on_connect(client, userdata, flags, rc):
    print(f"Connected to MQTT Broker ({BROKER}) with code {rc}")
    client.subscribe(TOPIC)


def on_message(client, userdata, msg):
    try:
        payload = msg.payload.decode()
        print(f"MQTT Received: {payload}")
       
        # Parse data
        parsed = parse_sensor_data(payload)
        if parsed:
            print(f"Parsed Data: {json.dumps(parsed, indent=2)}")
           
    except Exception as e:
        print(f"Error in MQTT callback: {e}")


def main():
    # Setup MQTT Client
    mqtt_client = mqtt.Client(mqtt.CallbackAPIVersion.VERSION1)
    mqtt_client.on_connect = on_connect
    mqtt_client.on_message = on_message
   
    print(f"Connecting to MQTT Broker {BROKER}...")
    mqtt_client.connect(BROKER, PORT, 60)
   
    # Start MQTT loop (blocking)
    try:
        mqtt_client.loop_forever()
    except KeyboardInterrupt:
        print("\nExiting...")
        mqtt_client.disconnect()


if __name__ == "__main__":
    main()