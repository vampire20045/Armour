import { useState } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Modal,
  FlatList,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useArmourData } from "@/context/ArmourDataContext";
import { colors } from "@/theme/colors";
import { font, radius, space } from "@/theme/tokens";
import type { NotificationItem } from "@/types/armour";

function notifIconName(type: NotificationItem["type"]): keyof typeof Ionicons.glyphMap {
  if (type === "danger") return "alert-circle";
  if (type === "warning") return "alert";
  return "information-circle-outline";
}

export function NotificationsBell() {
  const {
    notifications,
    markAllNotificationsRead,
    seizureDetected,
  } = useArmourData();
  const [open, setOpen] = useState(false);

  const unread = notifications.filter((n) => !n.read).length;
  const hasCritical =
    seizureDetected || notifications.some((n) => n.type === "danger" && !n.read);

  const renderItem = ({ item }: { item: NotificationItem }) => (
    <View style={[styles.notifRow, !item.read && styles.notifUnread]}>
      <View
        style={[
          styles.notifIconWrap,
          item.type === "danger" && styles.notifIconDanger,
          item.type === "warning" && styles.notifIconWarn,
        ]}
      >
        <Ionicons name={notifIconName(item.type)} size={18} color={colors.text} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.notifMsg}>{item.message}</Text>
        <Text style={styles.notifTime}>{item.time}</Text>
      </View>
    </View>
  );

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Open notifications"
        onPress={() => setOpen(true)}
        style={({ pressed }) => [styles.bell, pressed && { opacity: 0.88 }]}
      >
        <Ionicons name="notifications-outline" size={22} color={colors.textSecondary} />
        {(unread > 0 || seizureDetected) && (
          <View
            style={[
              styles.badge,
              hasCritical ? styles.badgeDanger : styles.badgeWarn,
            ]}
          />
        )}
      </Pressable>

      <Modal visible={open} animationType="slide" transparent>
        <Pressable style={styles.modalBackdrop} onPress={() => setOpen(false)}>
          <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
            <View style={styles.sheetGrab} />
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Notifications</Text>
              {unread > 0 ? (
                <Pressable onPress={markAllNotificationsRead} hitSlop={8}>
                  <Text style={styles.markRead}>Clear unread</Text>
                </Pressable>
              ) : null}
            </View>
            <FlatList
              data={notifications}
              keyExtractor={(item) => String(item.id)}
              renderItem={renderItem}
              ListEmptyComponent={
                <Text style={styles.empty}>No notifications yet.</Text>
              }
            />
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  bell: {
    width: 46,
    height: 46,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  badge: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: colors.bg,
  },
  badgeDanger: { backgroundColor: colors.dangerStrong },
  badgeWarn: { backgroundColor: colors.warning },
  modalBackdrop: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: "flex-end",
  },
  sheet: {
    maxHeight: "72%",
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    paddingHorizontal: space.lg,
    paddingTop: space.sm,
    paddingBottom: space.xxl,
    borderTopWidth: 1,
    borderColor: colors.borderStrong,
  },
  sheetGrab: {
    alignSelf: "center",
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.borderStrong,
    marginBottom: space.md,
  },
  sheetHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: space.md,
  },
  sheetTitle: { color: colors.text, fontSize: font.titleLg, fontWeight: "700" },
  markRead: { color: colors.accent, fontWeight: "700", fontSize: font.caption },
  notifRow: {
    flexDirection: "row",
    gap: space.md,
    paddingVertical: space.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  notifUnread: { backgroundColor: colors.accentMuted },
  notifIconWrap: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: colors.bgSubtle,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.border,
    marginTop: 2,
  },
  notifIconDanger: {
    borderColor: colors.dangerBorder,
    backgroundColor: colors.dangerSurface,
  },
  notifIconWarn: {
    borderColor: "rgba(251, 191, 36, 0.35)",
    backgroundColor: "rgba(251, 191, 36, 0.1)",
  },
  notifMsg: { color: colors.text, fontSize: font.body, lineHeight: 21, fontWeight: "500" },
  notifTime: { color: colors.textDim, fontSize: font.overline, marginTop: 4, fontWeight: "600" },
  empty: {
    color: colors.textMuted,
    textAlign: "center",
    paddingVertical: space.xxl,
    fontSize: font.body,
  },
});
