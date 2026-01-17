import React, { useCallback } from "react";
import {
  View,
  StyleSheet,
  Pressable,
  Platform,
  Linking,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Animated, { FadeInDown } from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Typography } from "@/constants/theme";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { useClearData } from "@/hooks/useClearData";

interface SettingsItemProps {
  icon: string;
  title: string;
  subtitle?: string;
  onPress?: () => void;
  isDestructive?: boolean;
  index: number;
}

function SettingsItem({
  icon,
  title,
  subtitle,
  onPress,
  isDestructive,
  index,
}: SettingsItemProps) {
  const { theme } = useTheme();

  return (
    <Animated.View entering={FadeInDown.delay(index * 50).springify()}>
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [
          styles.settingsItem,
          {
            backgroundColor: pressed
              ? theme.backgroundTertiary
              : theme.backgroundDefault,
            borderColor: theme.border,
          },
        ]}
      >
        <View
          style={[
            styles.iconContainer,
            {
              backgroundColor: isDestructive
                ? theme.error + "20"
                : theme.backgroundTertiary,
            },
          ]}
        >
          <Feather
            name={icon as any}
            size={20}
            color={isDestructive ? theme.error : theme.link}
          />
        </View>
        <View style={styles.itemContent}>
          <ThemedText
            style={[
              styles.itemTitle,
              isDestructive && { color: theme.error },
            ]}
          >
            {title}
          </ThemedText>
          {subtitle ? (
            <ThemedText
              style={[styles.itemSubtitle, { color: theme.textSecondary }]}
            >
              {subtitle}
            </ThemedText>
          ) : null}
        </View>
        <Feather name="chevron-right" size={20} color={theme.textSecondary} />
      </Pressable>
    </Animated.View>
  );
}

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();

  const clearDataMutation = useClearData();

  const handleClearData = useCallback(async () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    }
    try {
      await clearDataMutation.mutateAsync();
      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    } catch (error) {
      console.error("Clear data error:", error);
    }
  }, [clearDataMutation]);

  const handleOpenPrivacy = useCallback(() => {
    Linking.openURL("https://replit.com/site/privacy");
  }, []);

  const handleOpenTerms = useCallback(() => {
    Linking.openURL("https://replit.com/site/terms");
  }, []);

  return (
    <KeyboardAwareScrollViewCompat
      style={{ flex: 1, backgroundColor: theme.backgroundRoot }}
      contentContainerStyle={[
        styles.container,
        {
          paddingTop: headerHeight + Spacing.xl,
          paddingBottom: insets.bottom + Spacing.xl,
        },
      ]}
    >
      <View style={styles.section}>
        <ThemedText
          style={[styles.sectionTitle, { color: theme.textSecondary }]}
        >
          DATA
        </ThemedText>
        <SettingsItem
          icon="trash-2"
          title="Clear All Data"
          subtitle="Remove all documents, chats, and podcasts"
          onPress={handleClearData}
          isDestructive
          index={0}
        />
      </View>

      <View style={styles.section}>
        <ThemedText
          style={[styles.sectionTitle, { color: theme.textSecondary }]}
        >
          ABOUT
        </ThemedText>
        <SettingsItem
          icon="shield"
          title="Privacy Policy"
          onPress={handleOpenPrivacy}
          index={1}
        />
        <SettingsItem
          icon="file-text"
          title="Terms of Service"
          onPress={handleOpenTerms}
          index={2}
        />
        <SettingsItem
          icon="info"
          title="Version"
          subtitle="1.0.0"
          index={3}
        />
      </View>

      <View style={styles.footer}>
        <ThemedText style={[styles.footerText, { color: theme.textSecondary }]}>
          NotebookLM Clone
        </ThemedText>
        <ThemedText
          style={[styles.footerSubtext, { color: theme.textSecondary }]}
        >
          Powered by Claude AI
        </ThemedText>
      </View>
    </KeyboardAwareScrollViewCompat>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.lg,
  },
  section: {
    marginBottom: Spacing["2xl"],
  },
  sectionTitle: {
    ...Typography.caption,
    fontWeight: "600",
    marginBottom: Spacing.sm,
    marginLeft: Spacing.xs,
  },
  settingsItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    marginBottom: Spacing.sm,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.xs,
    alignItems: "center",
    justifyContent: "center",
  },
  itemContent: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  itemTitle: {
    ...Typography.body,
    fontWeight: "500",
  },
  itemSubtitle: {
    ...Typography.small,
    marginTop: Spacing.xs,
  },
  footer: {
    alignItems: "center",
    marginTop: Spacing["3xl"],
  },
  footerText: {
    ...Typography.body,
    fontWeight: "500",
  },
  footerSubtext: {
    ...Typography.small,
    marginTop: Spacing.xs,
  },
});
