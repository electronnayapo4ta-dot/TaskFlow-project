import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  Modal,
  Platform,
  ScrollView,
  KeyboardAvoidingView,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "@/lib/theme";
import type { TodoItem } from "@/lib/storage";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  runOnJS,
} from "react-native-reanimated";
import { GestureDetector, Gesture, GestureHandlerRootView } from "react-native-gesture-handler";

interface EditTodoSheetProps {
  visible: boolean;
  onClose: () => void;
  onSave: (id: string, text: string, description: string, category: string) => void;
  categories: string[];
  item: TodoItem | null;
}

export default function EditTodoSheet({
  visible,
  onClose,
  onSave,
  categories,
  item,
}: EditTodoSheetProps) {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const [text, setText] = useState("");
  const [description, setDescription] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Personal");

  const translateY = useSharedValue(0);
  const context = useSharedValue({ y: 0 });

  useEffect(() => {
    if (item) {
      setText(item.text);
      setDescription(item.description || "");
      setSelectedCategory(item.category);
    }
  }, [item]);

  useEffect(() => {
    if (visible) {
      translateY.value = 0;
    }
  }, [visible]);

  const handleSave = () => {
    if (!text.trim() || !item) return;
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    onSave(item.id, text.trim(), description.trim(), selectedCategory);
    onClose();
  };

  const handleClose = () => {
    onClose();
  };

  const panGesture = Gesture.Pan()
    .onStart(() => {
      context.value = { y: translateY.value };
    })
    .onUpdate((event) => {
      translateY.value = event.translationY + context.value.y;
    })
    .onEnd((event) => {
      if (event.translationY > 150) {
        runOnJS(handleClose)();
      }
    });

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateY: translateY.value }],
    };
  });

  const hasChanges =
    item && (
      text.trim() !== item.text || 
      description.trim() !== (item.description || "") || 
      selectedCategory !== item.category
    );

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={handleClose}
    >
      <GestureHandlerRootView style={styles.modalRoot}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.overlay}
        >
          <Pressable
            style={[styles.backdrop, { backgroundColor: theme.backdropBg }]}
            onPress={handleClose}
          />
          <GestureDetector gesture={panGesture}>
            <Animated.View
              style={[
                styles.sheet,
                {
                  backgroundColor: theme.surface,
                  paddingBottom: insets.bottom + 16,
                },
                animatedStyle,
              ]}
            >
              <View style={[styles.handle, { backgroundColor: theme.slatePale }]} />

              <View style={styles.header}>
                <Text style={[styles.title, { color: theme.textPrimary }]}>
                  Edit Task
                </Text>
                <Pressable onPress={handleClose} style={styles.closeBtn}>
                  <Feather name="x" size={22} color={theme.textSecondary} />
                </Pressable>
              </View>

              <TextInput
                style={[
                  styles.input,
                  {
                    color: theme.textPrimary,
                    backgroundColor: theme.surfaceHover,
                    borderColor: theme.border,
                  },
                ]}
                placeholder="Task name"
                placeholderTextColor={theme.textMuted}
                value={text}
                onChangeText={setText}
                autoFocus
                returnKeyType="next"
                onSubmitEditing={handleSave}
                testID="edit-todo-input"
              />

              <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>
                Description (optional)
              </Text>
              <TextInput
                style={[
                  styles.descriptionInput,
                  {
                    color: theme.textPrimary,
                    backgroundColor: theme.surfaceHover,
                    borderColor: theme.border,
                  },
                ]}
                placeholder="Add more details..."
                placeholderTextColor={theme.textMuted}
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
                returnKeyType="done"
                onSubmitEditing={handleSave}
                testID="edit-todo-description"
              />

              <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>
                Category
              </Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.categoryRow}
              >
                {categories.map((cat) => (
                  <Pressable
                    key={cat}
                    onPress={() => {
                      if (Platform.OS !== "web") {
                        Haptics.selectionAsync();
                      }
                      setSelectedCategory(cat);
                    }}
                    style={[
                      styles.catChip,
                      {
                        backgroundColor: theme.surfaceHover,
                        borderColor: theme.border,
                      },
                      selectedCategory === cat && {
                        backgroundColor: theme.teal,
                        borderColor: theme.teal,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.catChipText,
                        { color: theme.textSecondary },
                        selectedCategory === cat && { color: "#fff" },
                      ]}
                    >
                      {cat}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>

              <Pressable
                onPress={handleSave}
                style={({ pressed }) => [
                  styles.saveButton,
                  { backgroundColor: theme.teal },
                  (!text.trim() || !hasChanges) && {
                    backgroundColor: theme.slatePale,
                  },
                  pressed && { opacity: 0.9 },
                ]}
                disabled={!text.trim() || !hasChanges}
                testID="confirm-edit-todo"
              >
                <Feather name="check" size={20} color="#fff" />
                <Text style={styles.saveButtonText}>Save Changes</Text>
              </Pressable>
            </Animated.View>
          </GestureDetector>
        </KeyboardAvoidingView>
      </GestureHandlerRootView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalRoot: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 16,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  title: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
  },
  closeBtn: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  input: {
    fontSize: 16,
    fontFamily: "Inter_400Regular",
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1,
    marginBottom: 20,
  },
  descriptionInput: {
    fontSize: 16,
    fontFamily: "Inter_400Regular",
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    marginBottom: 20,
    height: 80,
  },
  sectionLabel: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    marginBottom: 10,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  categoryRow: {
    paddingBottom: 20,
  },
  catChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 18,
    borderWidth: 1,
    marginRight: 8,
  },
  catChipText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  saveButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 14,
    paddingVertical: 15,
    gap: 8,
  },
  saveButtonText: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    color: "#fff",
  },
});
