import subprocess
import paho.mqtt.publish as publish
import time

# MQTT Broker settings
BROKER = "10.193.162.94"
TOPIC = "ledstatus"

def get_command_output(command):
    """Run a command and capture its output."""
    try:
        # Use subprocess.run with capture_output=True for modern Python
        result = subprocess.run(command, capture_output=True, text=True, shell=True, check=True)
        return result.stdout
    except subprocess.CalledProcessError as e:
        return f"Error executing command: {e.stderr}"

# Example command: "dir" for Windows, or "ls -l" for Linux/macOS
cmd = "dir"
output = get_command_output(cmd)

if output:
    print(f"Publishing output of '{cmd}' to topic '{TOPIC}' on broker '{BROKER}'")
    # Publish the output as a single message
    publish.single(TOPIC, payload=output, hostname=BROKER)
    print("Message published.")
else:
    print("No output or an error occurred.")

