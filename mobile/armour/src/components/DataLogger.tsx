import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useArmourData } from "@/context/ArmourDataContext";
import { colors } from "@/theme/colors";
import { font, radius, space } from "@/theme/tokens";

export function DataLogger() {
  const {
    isRecording,
    startRecording,
    stopRecording,
    recordingProgress,
    recordingElapsed,
    recordingUsername,
    lastRecordingMeta,
    isAnalyzing,
    runAnalysis,
    analysisReport,
  } = useArmourData();

  const [showNaming, setShowNaming] = useState(false);
  const [username, setUsername] = useState("");

  const handleStart = () => {
    if (!username.trim()) return;
    startRecording(username.trim());
    setShowNaming(false);
  };

  const handleStop = () => {
    stopRecording();
  };

  const secondsLeft = Math.max(0, 60 - Math.round(recordingElapsed));

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        {/* Record Button */}
        <TouchableOpacity
          style={[styles.btn, isRecording && styles.btnActive]}
          onPress={() => (isRecording ? handleStop() : setShowNaming(true))}
          disabled={isAnalyzing}
        >
          <View style={[styles.dot, isRecording && styles.dotPulse]} />
          <Text style={styles.btnText}>
            {isRecording ? `Recording (${secondsLeft}s)` : "Record"}
          </Text>
        </TouchableOpacity>

        {/* AI Analysis Button */}
        <TouchableOpacity
          style={[
            styles.btn,
            styles.btnAi,
            (!lastRecordingMeta || isAnalyzing) && styles.btnDisabled,
          ]}
          onPress={runAnalysis}
          disabled={!lastRecordingMeta || isAnalyzing}
        >
          {isAnalyzing ? (
            <Ionicons name="sync" size={16} color={colors.text} style={styles.spinner} />
          ) : (
            <Ionicons name="analytics" size={16} color={colors.text} />
          )}
          <Text style={styles.btnText}>
            {isAnalyzing ? "Analyzing..." : "AI Analysis"}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Recording Status Bar */}
      {isRecording && (
        <View style={styles.statusBox}>
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${recordingProgress}%` }]} />
          </View>
          <Text style={styles.statusText}>
            Logging {recordingUsername} • {recordingProgress.toFixed(0)}%
          </Text>
        </View>
      )}

      {/* Naming Modal */}
      <Modal
        visible={showNaming}
        transparent
        animationType="fade"
        onRequestClose={() => setShowNaming(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.overlay}
        >
          <View style={styles.modal}>
            <View style={styles.modalIcon}>
              <Ionicons name="videocam" size={32} color={colors.accent} />
            </View>
            <Text style={styles.modalTitle}>New Recording Session</Text>
            <Text style={styles.modalSub}>
              Enter the participant name. Data will be logged for 60 seconds then saved.
            </Text>
            <TextInput
              style={styles.input}
              placeholder="Participant name..."
              placeholderTextColor={colors.textDim}
              value={username}
              onChangeText={setUsername}
              autoFocus
              maxLength={50}
            />
            <View style={styles.modalBtns}>
              <TouchableOpacity
                style={[styles.modalBtn, styles.btnCancel]}
                onPress={() => setShowNaming(false)}
              >
                <Text style={styles.modalBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, styles.btnStart]}
                onPress={handleStart}
                disabled={!username.trim()}
              >
                <Text style={styles.modalBtnText}>Start Recording</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: space.sm,
  },
  row: {
    flexDirection: "row",
    gap: space.md,
  },
  btn: {
    flex: 1,
    height: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    gap: space.sm,
  },
  btnActive: {
    borderColor: colors.danger,
    backgroundColor: colors.dangerSurface,
  },
  btnAi: {
    backgroundColor: colors.accentMuted,
    borderColor: colors.accent,
  },
  btnDisabled: {
    opacity: 0.5,
    backgroundColor: colors.surface,
    borderColor: colors.border,
  },
  btnText: {
    color: colors.text,
    fontSize: font.caption,
    fontWeight: "700",
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.danger,
  },
  dotPulse: {
    backgroundColor: colors.dangerStrong,
  },
  statusBox: {
    marginTop: space.md,
    backgroundColor: colors.surface,
    padding: space.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  track: {
    height: 4,
    backgroundColor: colors.bg,
    borderRadius: 2,
    overflow: "hidden",
    marginBottom: space.sm,
  },
  fill: {
    height: "100%",
    backgroundColor: colors.accent,
  },
  statusText: {
    color: colors.textSecondary,
    fontSize: font.overline,
    fontWeight: "600",
    textAlign: "center",
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.8)",
    justifyContent: "center",
    padding: space.xl,
  },
  modal: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: space.xl,
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  modalIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.bgSubtle,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: space.lg,
  },
  modalTitle: {
    color: colors.text,
    fontSize: font.title,
    fontWeight: "800",
    marginBottom: space.sm,
  },
  modalSub: {
    color: colors.textSecondary,
    fontSize: font.caption,
    textAlign: "center",
    marginBottom: space.xl,
    lineHeight: 18,
  },
  input: {
    width: "100%",
    height: 50,
    backgroundColor: colors.bgSubtle,
    borderRadius: radius.md,
    paddingHorizontal: space.lg,
    color: colors.text,
    fontSize: font.body,
    marginBottom: space.xl,
    borderWidth: 1,
    borderColor: colors.border,
  },
  modalBtns: {
    flexDirection: "row",
    gap: space.md,
  },
  modalBtn: {
    flex: 1,
    height: 48,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  btnCancel: {
    backgroundColor: colors.bgSubtle,
  },
  btnStart: {
    backgroundColor: colors.accent,
  },
  modalBtnText: {
    color: colors.text,
    fontSize: font.body,
    fontWeight: "700",
  },
  spinner: {
    // Rotation would need Reanimated or Animated API
  },
});
