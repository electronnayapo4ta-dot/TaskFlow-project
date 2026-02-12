import React, { useState } from "react";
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
import Colors from "@/constants/colors";

interface AddTodoSheetProps {
  visible: boolean;
  onClose: () => void;
  onAdd: (text: string, category: string) => void;
  categories: string[];
  currentCategory: string;
}

export default function AddTodoSheet({
  visible,
  onClose,
  onAdd,
  categories,
  currentCategory,
}: AddTodoSheetProps) {
  const insets = useSafeAreaInsets();
  const [text, setText] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(
    currentCategory === "All" ? "Personal" : currentCategory
  );

  const handleAdd = () => {
    if (!text.trim()) return;
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    onAdd(text.trim(), selectedCategory);
    setText("");
    setSelectedCategory(
      currentCategory === "All" ? "Personal" : currentCategory
    );
    onClose();
  };

  const handleClose = () => {
    setText("");
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.overlay}
      >
        <Pressable style={styles.backdrop} onPress={handleClose} />
        <View
          style={[
            styles.sheet,
            { paddingBottom: insets.bottom + 16 },
          ]}
        >
          <View style={styles.handle} />

          <View style={styles.header}>
            <Text style={styles.title}>New Task</Text>
            <Pressable onPress={handleClose} style={styles.closeBtn}>
              <Feather name="x" size={22} color={Colors.light.textSecondary} />
            </Pressable>
          </View>

          <TextInput
            style={styles.input}
            placeholder="What needs to be done?"
            placeholderTextColor={Colors.light.textMuted}
            value={text}
            onChangeText={setText}
            autoFocus
            returnKeyType="done"
            onSubmitEditing={handleAdd}
            testID="add-todo-input"
          />

          <Text style={styles.sectionLabel}>Category</Text>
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
                  selectedCategory === cat && styles.catChipActive,
                ]}
              >
                <Text
                  style={[
                    styles.catChipText,
                    selectedCategory === cat && styles.catChipTextActive,
                  ]}
                >
                  {cat}
                </Text>
              </Pressable>
            ))}
          </ScrollView>

          <Pressable
            onPress={handleAdd}
            style={({ pressed }) => [
              styles.addButton,
              !text.trim() && styles.addButtonDisabled,
              pressed && { opacity: 0.9 },
            ]}
            disabled={!text.trim()}
            testID="confirm-add-todo"
          >
            <Feather name="plus" size={20} color="#fff" />
            <Text style={styles.addButtonText}>Add Task</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
  },
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
  },
  sheet: {
    backgroundColor: Colors.light.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.light.slatePale,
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
    color: Colors.light.textPrimary,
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
    color: Colors.light.textPrimary,
    backgroundColor: Colors.light.surfaceHover,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: Colors.light.border,
    marginBottom: 20,
  },
  sectionLabel: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: Colors.light.textSecondary,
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
    backgroundColor: Colors.light.surfaceHover,
    borderWidth: 1,
    borderColor: Colors.light.border,
    marginRight: 8,
  },
  catChipActive: {
    backgroundColor: Colors.light.teal,
    borderColor: Colors.light.teal,
  },
  catChipText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: Colors.light.textSecondary,
  },
  catChipTextActive: {
    color: "#fff",
  },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.light.teal,
    borderRadius: 14,
    paddingVertical: 15,
    gap: 8,
  },
  addButtonDisabled: {
    backgroundColor: Colors.light.slatePale,
  },
  addButtonText: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    color: "#fff",
  },
});
