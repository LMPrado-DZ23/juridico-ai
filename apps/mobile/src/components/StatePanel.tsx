import { Pressable, StyleSheet, Text, View } from "react-native";

import { colors, spacing, typography } from "../theme/tokens";

type StatePanelProps = {
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  tone?: "neutral" | "warning" | "danger";
};

export function StatePanel({
  title,
  message,
  actionLabel,
  onAction,
  tone = "neutral",
}: StatePanelProps) {
  return (
    <View
      accessible
      accessibilityRole={tone === "danger" ? "alert" : undefined}
      accessibilityLiveRegion="polite"
      style={[
        styles.panel,
        tone === "warning"
          ? styles.warning
          : tone === "danger"
            ? styles.danger
            : styles.neutral,
      ]}
    >
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
      {actionLabel && onAction ? (
        <Pressable
          accessibilityRole="button"
          onPress={onAction}
          style={styles.action}
        >
          <Text style={styles.actionLabel}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    borderLeftWidth: 4,
    padding: spacing.lg,
    borderRadius: 8,
    gap: spacing.sm,
    backgroundColor: colors.surface,
  },
  neutral: { borderLeftColor: colors.primary },
  warning: { borderLeftColor: colors.warning },
  danger: { borderLeftColor: colors.danger },
  title: { ...typography.body, color: colors.foreground, fontWeight: "700" },
  message: { ...typography.body, color: colors.muted },
  action: {
    alignSelf: "flex-start",
    borderRadius: 8,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    minHeight: 44,
    justifyContent: "center",
  },
  actionLabel: {
    ...typography.caption,
    color: colors.onPrimary,
    fontWeight: "700",
  },
});
