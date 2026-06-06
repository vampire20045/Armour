import paho.mqtt.client as mqtt
import time

# MQTT Broker settings
BROKER = "broker.hivemq.com"
PORT = 1883
TOPIC = "ledstatus"

def on_connect(client, userdata, flags, rc):
    """Callback for when the client connects."""
    if rc == 0:
        print("Connected to MQTT Broker!")
        client.subscribe(TOPIC)
    else:
        print(f"Failed to connect, return code {rc}")

def on_message(client, userdata, msg):
    """Callback for when a message is received."""
    try:
        payload = msg.payload.decode()
        print(f"\n--- Data Received on topic '{msg.topic}' ---")
        print(f"Payload: {payload}")
        
        # If payload is JSON-like, we could parse it here
        # import json
        # try:
        #     data = json.loads(payload)
        #     print(f"Parsed JSON: {data}")
        # except:
        #     pass
            
        print("---------------------------------------------------\n")
    except Exception as e:
        print(f"Error processing message: {e}")

client = mqtt.Client(mqtt.CallbackAPIVersion.VERSION1) # Use VERSION1 for older Paho versions
client.on_connect = on_connect
client.on_message = on_message

client.connect(BROKER, PORT, 60)

# Start the loop to process network traffic, including receiving messages
client.loop_forever()
