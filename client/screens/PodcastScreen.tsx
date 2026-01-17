import React, { useState, useCallback, useRef, useEffect } from "react";
import {
  View,
  ScrollView,
  StyleSheet,
  Pressable,
  Image,
  ActivityIndicator,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as Speech from "expo-speech";
import Animated, { FadeInDown, FadeIn } from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Typography } from "@/constants/theme";
import { useDocuments } from "@/hooks/useDocuments";
import { usePodcast, useGeneratePodcast } from "@/hooks/usePodcast";

import emptyPodcastImage from "../../assets/images/empty-podcast.png";

interface TranscriptSegment {
  speaker: "Alex" | "Sam";
  text: string;
}

function EmptyState({
  onGenerate,
  hasDocuments,
  isGenerating,
}: {
  onGenerate: () => void;
  hasDocuments: boolean;
  isGenerating: boolean;
}) {
  const { theme } = useTheme();

  return (
    <View style={styles.emptyContainer}>
      <Image source={emptyPodcastImage} style={styles.emptyImage} />
      <ThemedText type="h2" style={styles.emptyTitle}>
        Generate a Podcast
      </ThemedText>
      <ThemedText
        style={[styles.emptySubtitle, { color: theme.textSecondary }]}
      >
        {hasDocuments
          ? "Turn your documents into an engaging audio conversation"
          : "Upload documents first to generate a podcast"}
      </ThemedText>
      <Pressable
        onPress={onGenerate}
        disabled={!hasDocuments || isGenerating}
        style={[
          styles.generateButton,
          {
            backgroundColor: hasDocuments ? theme.link : theme.backgroundTertiary,
            opacity: isGenerating ? 0.7 : 1,
          },
        ]}
      >
        {isGenerating ? (
          <>
            <ActivityIndicator size="small" color="#FFFFFF" />
            <ThemedText style={styles.generateButtonText}>
              Generating...
            </ThemedText>
          </>
        ) : (
          <>
            <Feather name="mic" size={20} color="#FFFFFF" />
            <ThemedText style={styles.generateButtonText}>
              Generate Podcast
            </ThemedText>
          </>
        )}
      </Pressable>
    </View>
  );
}

function AudioPlayer({
  isPlaying,
  onPlayPause,
  onStop,
  progress,
}: {
  isPlaying: boolean;
  onPlayPause: () => void;
  onStop: () => void;
  progress: number;
}) {
  const { theme } = useTheme();

  return (
    <Animated.View
      entering={FadeIn.springify()}
      style={[
        styles.playerCard,
        {
          backgroundColor: theme.backgroundDefault,
          borderColor: theme.border,
        },
      ]}
    >
      <View style={styles.hostLabels}>
        <View style={styles.hostLabel}>
          <View
            style={[styles.hostDot, { backgroundColor: theme.hostAlex }]}
          />
          <ThemedText style={styles.hostName}>Alex</ThemedText>
        </View>
        <View style={styles.hostLabel}>
          <View style={[styles.hostDot, { backgroundColor: theme.hostSam }]} />
          <ThemedText style={styles.hostName}>Sam</ThemedText>
        </View>
      </View>

      <View style={styles.waveformContainer}>
        {Array.from({ length: 20 }).map((_, i) => (
          <View
            key={i}
            style={[
              styles.waveformBar,
              {
                backgroundColor: i < progress * 20 ? theme.link : theme.border,
                height: 8 + Math.sin(i * 0.5) * 20 + (isPlaying ? Math.random() * 10 : 0),
              },
            ]}
          />
        ))}
      </View>

      <View style={styles.playerControls}>
        <Pressable
          onPress={onStop}
          style={[styles.controlButton, { backgroundColor: theme.backgroundTertiary }]}
        >
          <Feather name="square" size={20} color={theme.text} />
        </Pressable>
        <Pressable
          onPress={onPlayPause}
          style={[styles.playButton, { backgroundColor: theme.link }]}
        >
          <Feather
            name={isPlaying ? "pause" : "play"}
            size={28}
            color="#FFFFFF"
          />
        </Pressable>
        <View style={styles.controlButton} />
      </View>
    </Animated.View>
  );
}

function TranscriptItem({
  segment,
  index,
  isActive,
}: {
  segment: TranscriptSegment;
  index: number;
  isActive: boolean;
}) {
  const { theme } = useTheme();
  const isAlex = segment.speaker === "Alex";

  return (
    <Animated.View
      entering={FadeInDown.delay(index * 50).springify()}
      style={[
        styles.transcriptItem,
        {
          backgroundColor: isActive
            ? theme.backgroundTertiary
            : "transparent",
          borderLeftColor: isAlex ? theme.hostAlex : theme.hostSam,
        },
      ]}
    >
      <ThemedText
        style={[
          styles.speakerName,
          { color: isAlex ? theme.hostAlex : theme.hostSam },
        ]}
      >
        {segment.speaker}
      </ThemedText>
      <ThemedText style={styles.transcriptText}>{segment.text}</ThemedText>
    </Animated.View>
  );
}

export default function PodcastScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const scrollRef = useRef<ScrollView>(null);

  const { data: documents = [] } = useDocuments();
  const { data: podcast } = usePodcast();
  const generateMutation = useGeneratePodcast();

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSegmentIndex, setCurrentSegmentIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);

  const hasDocuments = documents.length > 0;
  const hasPodcast = podcast && podcast.transcript;

  const parseTranscript = useCallback((transcript: string): TranscriptSegment[] => {
    const lines = transcript.split("\n").filter((line) => line.trim());
    const segments: TranscriptSegment[] = [];

    for (const line of lines) {
      const alexMatch = line.match(/^Alex:\s*(.+)/i);
      const samMatch = line.match(/^Sam:\s*(.+)/i);

      if (alexMatch) {
        segments.push({ speaker: "Alex", text: alexMatch[1].trim() });
      } else if (samMatch) {
        segments.push({ speaker: "Sam", text: samMatch[1].trim() });
      }
    }

    return segments;
  }, []);

  const transcriptSegments = hasPodcast
    ? parseTranscript(podcast.transcript)
    : [];

  const handleGenerate = useCallback(async () => {
    if (!hasDocuments || isGenerating) return;

    setIsGenerating(true);
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }

    try {
      await generateMutation.mutateAsync();
      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    } catch (error) {
      console.error("Generate error:", error);
      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }
    } finally {
      setIsGenerating(false);
    }
  }, [hasDocuments, isGenerating, generateMutation]);

  const speakSegment = useCallback(
    async (index: number) => {
      if (index >= transcriptSegments.length) {
        setIsPlaying(false);
        setCurrentSegmentIndex(0);
        setProgress(0);
        return;
      }

      const segment = transcriptSegments[index];
      setCurrentSegmentIndex(index);
      setProgress((index + 1) / transcriptSegments.length);

      const voice = segment.speaker === "Alex" ? "com.apple.ttsbundle.Daniel-compact" : "com.apple.ttsbundle.Samantha-compact";

      Speech.speak(segment.text, {
        voice: Platform.OS === "ios" ? voice : undefined,
        rate: 0.9,
        pitch: segment.speaker === "Alex" ? 0.9 : 1.1,
        onDone: () => {
          if (isPlaying) {
            speakSegment(index + 1);
          }
        },
      });
    },
    [transcriptSegments, isPlaying]
  );

  const handlePlayPause = useCallback(() => {
    if (isPlaying) {
      Speech.stop();
      setIsPlaying(false);
    } else {
      setIsPlaying(true);
      if (Platform.OS !== "web") {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
      speakSegment(currentSegmentIndex);
    }
  }, [isPlaying, currentSegmentIndex, speakSegment]);

  const handleStop = useCallback(() => {
    Speech.stop();
    setIsPlaying(false);
    setCurrentSegmentIndex(0);
    setProgress(0);
  }, []);

  useEffect(() => {
    return () => {
      Speech.stop();
    };
  }, []);

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: headerHeight + Spacing.xl,
            paddingBottom: tabBarHeight + Spacing.xl,
          },
          !hasPodcast && styles.emptyScrollContent,
        ]}
        scrollIndicatorInsets={{ bottom: insets.bottom }}
      >
        {hasPodcast ? (
          <>
            <AudioPlayer
              isPlaying={isPlaying}
              onPlayPause={handlePlayPause}
              onStop={handleStop}
              progress={progress}
            />

            <View style={styles.transcriptContainer}>
              <ThemedText type="h3" style={styles.transcriptTitle}>
                Transcript
              </ThemedText>
              {transcriptSegments.map((segment, index) => (
                <TranscriptItem
                  key={index}
                  segment={segment}
                  index={index}
                  isActive={index === currentSegmentIndex && isPlaying}
                />
              ))}
            </View>

            <Pressable
              onPress={handleGenerate}
              disabled={isGenerating}
              style={[
                styles.regenerateButton,
                { borderColor: theme.border },
              ]}
            >
              <Feather name="refresh-cw" size={18} color={theme.link} />
              <ThemedText style={[styles.regenerateText, { color: theme.link }]}>
                Regenerate Podcast
              </ThemedText>
            </Pressable>
          </>
        ) : (
          <EmptyState
            onGenerate={handleGenerate}
            hasDocuments={hasDocuments}
            isGenerating={isGenerating}
          />
        )}
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
  },
  emptyScrollContent: {
    flex: 1,
    justifyContent: "center",
  },
  emptyContainer: {
    alignItems: "center",
    paddingHorizontal: Spacing["2xl"],
  },
  emptyImage: {
    width: 200,
    height: 200,
    marginBottom: Spacing.xl,
  },
  emptyTitle: {
    textAlign: "center",
    marginBottom: Spacing.sm,
  },
  emptySubtitle: {
    ...Typography.body,
    textAlign: "center",
    marginBottom: Spacing["2xl"],
  },
  generateButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
    borderRadius: BorderRadius.full,
    gap: Spacing.sm,
  },
  generateButtonText: {
    color: "#FFFFFF",
    ...Typography.h4,
  },
  playerCard: {
    padding: Spacing.xl,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    marginBottom: Spacing.xl,
  },
  hostLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: Spacing.lg,
  },
  hostLabel: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  hostDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  hostName: {
    ...Typography.small,
    fontWeight: "600",
  },
  waveformContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    height: 60,
    marginBottom: Spacing.lg,
  },
  waveformBar: {
    width: 4,
    borderRadius: 2,
  },
  playerControls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.xl,
  },
  controlButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  playButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  transcriptContainer: {
    marginBottom: Spacing.xl,
  },
  transcriptTitle: {
    marginBottom: Spacing.lg,
  },
  transcriptItem: {
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderLeftWidth: 3,
    marginBottom: Spacing.sm,
    borderRadius: BorderRadius.xs,
  },
  speakerName: {
    ...Typography.small,
    fontWeight: "700",
    marginBottom: Spacing.xs,
  },
  transcriptText: {
    ...Typography.body,
  },
  regenerateButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    gap: Spacing.sm,
  },
  regenerateText: {
    ...Typography.body,
    fontWeight: "600",
  },
});
