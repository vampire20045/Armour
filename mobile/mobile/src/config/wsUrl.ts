import { Platform } from "react-native";
import Constants from "expo-constants";

/**
 * Resolves the WebSocket URL for the telemetry gateway.
 *
 * **Different network than the laptop (Expo Go on cellular / other Wi‑Fi):**
 * - LAN IP (`ws://192.168.x.x:8765`) will **not** work.
 * - Use one of:
 *   1. **Tailscale** (recommended): install on laptop + phone, then set
 *      `EXPO_PUBLIC_WS_URL=ws://<laptop-tailscale-ip>:8765` (see Tailscale admin).
 *   2. **TCP tunnel**: run `ngrok tcp 8765` (or similar), set
 *      `EXPO_PUBLIC_WS_URL=ws://<host>:<port>` from the tunnel’s “Forwarding” line.
 *   3. **Same Wi‑Fi**: `EXPO_PUBLIC_WS_URL=ws://<laptop-LAN-ip>:8765`.
 *
 * Set `EXPO_PUBLIC_WS_URL` in a `.env` file in this folder, then restart Metro
 * (`npx expo start --clear`). Optional: `app.json` → `expo.extra.wsUrl` (non-secret fallback).
 *
 * **Backend:** bind with `WS_HOST=0.0.0.0` (default in Python servers in this repo) so
 * tunnels and VPN interfaces can connect—not only `localhost`.
 */
export function getDefaultWsUrl(): string {
  const fromEnv = process.env.EXPO_PUBLIC_WS_URL?.trim();
  if (fromEnv) return fromEnv;

  const extra = Constants.expoConfig?.extra as { wsUrl?: string } | undefined;
  const fromExtra = extra?.wsUrl?.trim();
  if (fromExtra) return fromExtra;

  if (__DEV__) {
    // Force localhost even on Android so adb reverse works on physical devices
    return "ws://localhost:8765";
  }

  return "ws://localhost:8765";
}

/**
 * Resolves the HTTP Backend URL (port 8766).
 */
export function getBackendUrl(): string {
  const fromEnv = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (fromEnv) return fromEnv;

  // Use the WS URL as a base if it's a domain/IP, but switch port
  const wsUrl = getDefaultWsUrl();
  try {
    const url = new URL(wsUrl.replace("ws://", "http://").replace("wss://", "https://"));
    url.port = "8766";
    return url.toString().replace(/\/$/, "");
  } catch {
    if (__DEV__) {
      // Force localhost even on Android so adb reverse works on physical devices
      return "http://localhost:8766";
    }
    return "http://localhost:8766";
  }
}
