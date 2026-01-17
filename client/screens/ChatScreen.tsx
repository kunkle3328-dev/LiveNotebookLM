import React, { useState, useCallback, useRef } from "react";
import {
  View,
  FlatList,
  TextInput,
  StyleSheet,
  Pressable,
  Image,
  Platform,
  ActivityIndicator,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Animated, { FadeInUp, FadeInDown } from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Typography } from "@/constants/theme";
import { useDocuments } from "@/hooks/useDocuments";
import { useChatMessages, useSendMessage } from "@/hooks/useChat";

import emptyChatImage from "../../assets/images/empty-chat.png";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

const SUGGESTED_QUESTIONS = [
  "What are the key points?",
  "Summarize the content",
  "What are the main topics?",
];

function MessageBubble({ message, index }: { message: Message; index: number }) {
  const { theme } = useTheme();
  const isUser = message.role === "user";

  return (
    <Animated.View
      entering={FadeInUp.delay(index * 30).springify()}
      style={[
        styles.messageBubble,
        isUser ? styles.userBubble : styles.aiBubble,
        {
          backgroundColor: isUser ? theme.userBubble : theme.aiBubble,
          borderColor: isUser ? "transparent" : theme.border,
        },
      ]}
    >
      {!isUser && (
        <View style={styles.aiHeader}>
          <Feather name="cpu" size={14} color={theme.link} />
          <ThemedText style={[styles.aiLabel, { color: theme.link }]}>
            NotebookLM
          </ThemedText>
        </View>
      )}
      <ThemedText
        style={[
          styles.messageText,
          { color: isUser ? "#FFFFFF" : theme.text },
        ]}
      >
        {message.content}
      </ThemedText>
    </Animated.View>
  );
}

function TypingIndicator() {
  const { theme } = useTheme();

  return (
    <Animated.View
      entering={FadeInUp.springify()}
      style={[
        styles.messageBubble,
        styles.aiBubble,
        {
          backgroundColor: theme.aiBubble,
          borderColor: theme.border,
        },
      ]}
    >
      <View style={styles.typingContainer}>
        <View style={[styles.typingDot, { backgroundColor: theme.textSecondary }]} />
        <View style={[styles.typingDot, { backgroundColor: theme.textSecondary }]} />
        <View style={[styles.typingDot, { backgroundColor: theme.textSecondary }]} />
      </View>
    </Animated.View>
  );
}

function EmptyState({
  onSuggestedQuestion,
  hasDocuments,
}: {
  onSuggestedQuestion: (question: string) => void;
  hasDocuments: boolean;
}) {
  const { theme } = useTheme();

  return (
    <View style={styles.emptyContainer}>
      <Image source={emptyChatImage} style={styles.emptyImage} />
      <ThemedText type="h2" style={styles.emptyTitle}>
        Start a Conversation
      </ThemedText>
      <ThemedText
        style={[styles.emptySubtitle, { color: theme.textSecondary }]}
      >
        {hasDocuments
          ? "Ask questions about your uploaded documents"
          : "Upload documents first to start chatting"}
      </ThemedText>
      {hasDocuments && (
        <View style={styles.suggestionsContainer}>
          {SUGGESTED_QUESTIONS.map((question, index) => (
            <Animated.View
              key={question}
              entering={FadeInDown.delay(index * 100).springify()}
            >
              <Pressable
                onPress={() => onSuggestedQuestion(question)}
                style={[
                  styles.suggestionChip,
                  {
                    backgroundColor: theme.backgroundDefault,
                    borderColor: theme.border,
                  },
                ]}
              >
                <ThemedText style={styles.suggestionText}>{question}</ThemedText>
              </Pressable>
            </Animated.View>
          ))}
        </View>
      )}
    </View>
  );
}

export default function ChatScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const flatListRef = useRef<FlatList>(null);

  const { data: documents = [] } = useDocuments();
  const { data: messages = [], refetch } = useChatMessages();
  const sendMessageMutation = useSendMessage();

  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  const hasDocuments = documents.length > 0;

  const handleSend = useCallback(async () => {
    if (!inputText.trim() || !hasDocuments || isTyping) return;

    const text = inputText.trim();
    setInputText("");
    setIsTyping(true);

    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }

    try {
      await sendMessageMutation.mutateAsync(text);
      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    } catch (error) {
      console.error("Send error:", error);
      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }
    } finally {
      setIsTyping(false);
    }
  }, [inputText, hasDocuments, isTyping, sendMessageMutation]);

  const handleSuggestedQuestion = useCallback((question: string) => {
    setInputText(question);
  }, []);

  const displayMessages = messages.map((msg, idx) => ({
    id: msg.id?.toString() || idx.toString(),
    role: msg.role as "user" | "assistant",
    content: msg.content,
  }));

  return (
    <ThemedView style={styles.container}>
      <FlatList
        ref={flatListRef}
        data={displayMessages.length > 0 ? displayMessages.toReversed() : []}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => (
          <MessageBubble message={item} index={index} />
        )}
        inverted={displayMessages.length > 0}
        contentContainerStyle={[
          styles.listContent,
          {
            paddingTop: headerHeight + Spacing.lg,
            paddingBottom: Spacing.lg,
          },
          displayMessages.length === 0 && styles.emptyListContent,
        ]}
        scrollIndicatorInsets={{ bottom: insets.bottom }}
        ListEmptyComponent={
          <EmptyState
            onSuggestedQuestion={handleSuggestedQuestion}
            hasDocuments={hasDocuments}
          />
        }
        ListHeaderComponent={isTyping ? <TypingIndicator /> : null}
      />

      <View
        style={[
          styles.inputContainer,
          {
            backgroundColor: theme.backgroundRoot,
            borderTopColor: theme.border,
            paddingBottom: tabBarHeight + Spacing.sm,
          },
        ]}
      >
        <View
          style={[
            styles.inputWrapper,
            {
              backgroundColor: theme.backgroundDefault,
              borderColor: theme.border,
            },
          ]}
        >
          <TextInput
            style={[styles.input, { color: theme.text }]}
            placeholder={
              hasDocuments
                ? "Ask about your documents..."
                : "Upload documents to start"
            }
            placeholderTextColor={theme.textSecondary}
            value={inputText}
            onChangeText={setInputText}
            multiline
            maxLength={2000}
            editable={hasDocuments && !isTyping}
            onSubmitEditing={handleSend}
          />
          <Pressable
            onPress={handleSend}
            disabled={!inputText.trim() || !hasDocuments || isTyping}
            style={[
              styles.sendButton,
              {
                backgroundColor:
                  inputText.trim() && hasDocuments && !isTyping
                    ? theme.link
                    : theme.backgroundTertiary,
              },
            ]}
          >
            {isTyping ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Feather name="send" size={18} color="#FFFFFF" />
            )}
          </Pressable>
        </View>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
  },
  emptyListContent: {
    flex: 1,
    justifyContent: "center",
  },
  messageBubble: {
    maxWidth: "85%",
    padding: Spacing.md,
    borderRadius: BorderRadius.chatBubble,
    borderWidth: 1,
  },
  userBubble: {
    alignSelf: "flex-end",
    borderBottomRightRadius: Spacing.xs,
  },
  aiBubble: {
    alignSelf: "flex-start",
    borderBottomLeftRadius: Spacing.xs,
  },
  aiHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.xs,
    gap: Spacing.xs,
  },
  aiLabel: {
    ...Typography.caption,
    fontWeight: "600",
  },
  messageText: {
    ...Typography.body,
  },
  typingContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
    padding: Spacing.sm,
  },
  typingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    opacity: 0.6,
  },
  emptyContainer: {
    alignItems: "center",
    paddingHorizontal: Spacing["2xl"],
  },
  emptyImage: {
    width: 180,
    height: 180,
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
  suggestionsContainer: {
    gap: Spacing.sm,
    width: "100%",
  },
  suggestionChip: {
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    alignItems: "center",
  },
  suggestionText: {
    ...Typography.body,
  },
  inputContainer: {
    paddingTop: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    borderTopWidth: 1,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "flex-end",
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    paddingLeft: Spacing.md,
    paddingRight: Spacing.xs,
    paddingVertical: Spacing.xs,
  },
  input: {
    flex: 1,
    ...Typography.body,
    maxHeight: 100,
    paddingVertical: Spacing.sm,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
});
