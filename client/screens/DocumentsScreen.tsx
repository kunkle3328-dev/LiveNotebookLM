import React, { useState, useCallback } from "react";
import {
  View,
  FlatList,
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
import * as DocumentPicker from "expo-document-picker";
import * as Haptics from "expo-haptics";
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";

import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Typography } from "@/constants/theme";
import { useDocuments, useUploadDocument, useDeleteDocument } from "@/hooks/useDocuments";
import { DocumentsStackParamList } from "@/navigation/DocumentsStackNavigator";

import emptyDocumentsImage from "../../assets/images/empty-documents.png";

type NavigationProp = NativeStackNavigationProp<DocumentsStackParamList>;

interface DocumentItem {
  id: number;
  name: string;
  fileType: string;
  fileSize: number;
  createdAt: string;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function getFileIcon(fileType: string): string {
  switch (fileType.toLowerCase()) {
    case "pdf":
      return "file-text";
    case "docx":
    case "doc":
      return "file";
    case "txt":
      return "file-minus";
    default:
      return "file";
  }
}

function DocumentCard({
  item,
  onDelete,
  index,
}: {
  item: DocumentItem;
  onDelete: (id: number) => void;
  index: number;
}) {
  const { theme } = useTheme();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.98, { damping: 15 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15 });
  };

  const handleDelete = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    onDelete(item.id);
  };

  return (
    <Animated.View
      entering={FadeInDown.delay(index * 50).springify()}
      style={animatedStyle}
    >
      <Pressable
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[
          styles.documentCard,
          {
            backgroundColor: theme.backgroundDefault,
            borderColor: theme.border,
          },
        ]}
      >
        <View
          style={[
            styles.fileIconContainer,
            { backgroundColor: theme.backgroundTertiary },
          ]}
        >
          <Feather
            name={getFileIcon(item.fileType) as any}
            size={24}
            color={theme.link}
          />
        </View>
        <View style={styles.documentInfo}>
          <ThemedText style={styles.documentName} numberOfLines={1}>
            {item.name}
          </ThemedText>
          <ThemedText
            style={[styles.documentMeta, { color: theme.textSecondary }]}
          >
            {formatFileSize(item.fileSize)} - {formatDate(item.createdAt)}
          </ThemedText>
        </View>
        <Pressable
          onPress={handleDelete}
          hitSlop={12}
          style={styles.deleteButton}
        >
          <Feather name="trash-2" size={18} color={theme.error} />
        </Pressable>
      </Pressable>
    </Animated.View>
  );
}

function EmptyState({ onUpload, isUploading }: { onUpload: () => void; isUploading: boolean }) {
  const { theme } = useTheme();

  return (
    <View style={styles.emptyContainer}>
      <Image source={emptyDocumentsImage} style={styles.emptyImage} resizeMode="contain" />
      <ThemedText type="h2" style={styles.emptyTitle}>
        No Documents Yet
      </ThemedText>
      <ThemedText
        style={[styles.emptySubtitle, { color: theme.textSecondary }]}
      >
        Upload text files to get started
      </ThemedText>
      <Pressable
        onPress={onUpload}
        disabled={isUploading}
        style={[styles.uploadButton, { backgroundColor: theme.link, opacity: isUploading ? 0.7 : 1 }]}
      >
        {isUploading ? (
          <ActivityIndicator size="small" color="#FFFFFF" />
        ) : (
          <Feather name="upload" size={20} color="#FFFFFF" />
        )}
        <ThemedText style={styles.uploadButtonText}>
          {isUploading ? "Uploading..." : "Upload Document"}
        </ThemedText>
      </Pressable>
    </View>
  );
}

async function readFileContent(file: DocumentPicker.DocumentPickerAsset): Promise<string> {
  if (Platform.OS === "web") {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        resolve(result);
      };
      reader.onerror = () => reject(reader.error);
      
      if (file.file) {
        reader.readAsText(file.file);
      } else {
        fetch(file.uri)
          .then(res => res.text())
          .then(resolve)
          .catch(reject);
      }
    });
  } else {
    const FileSystem = await import("expo-file-system");
    return FileSystem.readAsStringAsync(file.uri);
  }
}

export default function DocumentsScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProp>();

  const { data: documents = [], isLoading, refetch } = useDocuments();
  const uploadMutation = useUploadDocument();
  const deleteMutation = useDeleteDocument();

  const [isUploading, setIsUploading] = useState(false);

  const handleUpload = useCallback(async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ["text/plain", "text/*"],
        copyToCacheDirectory: true,
      });

      if (result.canceled) return;

      const file = result.assets[0];
      setIsUploading(true);

      if (Platform.OS !== "web") {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }

      const content = await readFileContent(file);
      const fileType = file.name.split(".").pop() || "txt";

      await uploadMutation.mutateAsync({
        name: file.name,
        content,
        fileType,
        fileSize: file.size || content.length,
      });

      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    } catch (error) {
      console.error("Upload error:", error);
      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }
    } finally {
      setIsUploading(false);
    }
  }, [uploadMutation]);

  const handleDelete = useCallback(
    (id: number) => {
      deleteMutation.mutate(id);
    },
    [deleteMutation]
  );

  const navigateToSettings = () => {
    navigation.navigate("Settings");
  };

  React.useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <Pressable onPress={navigateToSettings} hitSlop={12}>
          <Feather name="settings" size={22} color={theme.text} />
        </Pressable>
      ),
    });
  }, [navigation, theme]);

  if (isLoading) {
    return (
      <ThemedView style={[styles.container, styles.centerContent]}>
        <ActivityIndicator size="large" color={theme.link} />
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <FlatList
        data={documents}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item, index }) => (
          <DocumentCard item={item} onDelete={handleDelete} index={index} />
        )}
        contentContainerStyle={[
          styles.listContent,
          {
            paddingTop: headerHeight + Spacing.xl,
            paddingBottom: tabBarHeight + Spacing.xl + 80,
          },
          documents.length === 0 ? styles.emptyListContent : null,
        ]}
        scrollIndicatorInsets={{ bottom: insets.bottom }}
        ListEmptyComponent={<EmptyState onUpload={handleUpload} isUploading={isUploading} />}
        refreshing={false}
        onRefresh={refetch}
      />

      {documents.length > 0 ? (
        <Pressable
          onPress={handleUpload}
          disabled={isUploading}
          style={[
            styles.fab,
            {
              backgroundColor: theme.link,
              bottom: tabBarHeight + Spacing.xl,
            },
          ]}
        >
          {isUploading ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Feather name="plus" size={28} color="#FFFFFF" />
          )}
        </Pressable>
      ) : null}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centerContent: {
    justifyContent: "center",
    alignItems: "center",
  },
  listContent: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
    flexGrow: 1,
  },
  emptyListContent: {
    justifyContent: "center",
  },
  documentCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
  },
  fileIconContainer: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.xs,
    alignItems: "center",
    justifyContent: "center",
  },
  documentInfo: {
    flex: 1,
    marginLeft: Spacing.md,
  },
  documentName: {
    ...Typography.h4,
    marginBottom: Spacing.xs,
  },
  documentMeta: {
    ...Typography.small,
  },
  deleteButton: {
    padding: Spacing.sm,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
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
  uploadButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
    borderRadius: BorderRadius.full,
    gap: Spacing.sm,
  },
  uploadButtonText: {
    color: "#FFFFFF",
    ...Typography.h4,
  },
  fab: {
    position: "absolute",
    right: Spacing.xl,
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
});
