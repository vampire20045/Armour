import { Platform, StyleSheet } from "react-native";
import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "@/theme/colors";
import { font } from "@/theme/tokens";

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textDim,
        tabBarStyle: {
          backgroundColor: colors.tabBar,
          borderTopColor: colors.tabBarBorder,
          borderTopWidth: StyleSheet.hairlineWidth,
          height: Platform.OS === "ios" ? 88 : 64,
          paddingTop: 6,
          paddingBottom: Platform.OS === "ios" ? 28 : 10,
        },
        tabBarLabelStyle: {
          fontSize: font.overline,
          fontWeight: "700",
          letterSpacing: 0.35,
          marginBottom: 2,
        },
        tabBarItemStyle: { paddingTop: 4 },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="grid-outline" color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="accelerometer"
        options={{
          title: "Accel",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="analytics-outline" color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="gyroscope"
        options={{
          title: "Gyro",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="sync-outline" color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="emg"
        options={{
          title: "EMG",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="pulse-outline" color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="eda"
        options={{
          title: "EDA",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="git-network-outline" color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="ppg"
        options={{
          title: "PPG",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="heart-outline" color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="temperature"
        options={{
          title: "Temp",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="thermometer-outline" color={color} size={size} />
          ),
        }}
      />
    </Tabs>
  );
}
