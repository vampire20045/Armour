import { Slot } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { ArmourDataProvider } from "@/context/ArmourDataContext";

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ArmourDataProvider>
        <StatusBar style="light" />
        <Slot />
      </ArmourDataProvider>
    </SafeAreaProvider>
  );
}
