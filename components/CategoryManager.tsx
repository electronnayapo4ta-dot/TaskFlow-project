import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  Modal,
  Alert,
  Platform,
  FlatList,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "@/constants/colors";

interface CategoryManagerProps {
  visible: boolean;
  onClose: () => void;
  categories: string[];
  onAddCategory: (name: string) => void;
  onEditCategory: (oldName: string, newName: string) => void;
  onDeleteCategory: (name: string) => void;
}

export default function CategoryManager({
  visible,
  onClose,
  categories,
  onAddCategory,
  onEditCategory,
  onDeleteCategory,
}: CategoryManagerProps) {
  const insets = useSafeAreaInsets();
  const [newCategoryName, setNewCategoryName] = useState("");
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [editText, setEditText] = useState("");

  const handleAdd = () => {
    const name = newCategoryName.trim();
    if (!name) return;
    if (categories.includes(name)) {
      Alert.alert("Exists", "This category already exists.");
      return;
    }
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    onAddCategory(name);
    setNewCategoryName("");
  };

  const handleEdit = (cat: string) => {
    setEditingCategory(cat);
    setEditText(cat);
  };

  const handleSaveEdit = () => {
    if (!editingCategory) return;
    const name = editText.trim();
    if (!name) return;
    if (name !== editingCategory && categories.includes(name)) {
      Alert.alert("Exists", "This category already exists.");
      return;
    }
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    onEditCategory(editingCategory, name);
    setEditingCategory(null);
    setEditText("");
  };

  const handleDelete = (cat: string) => {
    Alert.alert(
      "Delete Category",
      `Delete "${cat}"? Items will be moved to Personal.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            if (Platform.OS !== "web") {
              Haptics.notificationAsync(
                Haptics.NotificationFeedbackType.Warning
              );
            }
            onDeleteCategory(cat);
          },
        },
      ]
    );
  };

  const renderCategoryItem = ({ item: cat }: { item: string }) => {
    if (editingCategory === cat) {
      return (
        <View style={styles.editRow}>
          <TextInput
            style={styles.editInput}
            value={editText}
            onChangeText={setEditText}
            autoFocus
            onSubmitEditing={handleSaveEdit}
            returnKeyType="done"
          />
          <Pressable onPress={handleSaveEdit} style={styles.iconBtn}>
            <Feather name="check" size={18} color={Colors.light.teal} />
          </Pressable>
          <Pressable
            onPress={() => setEditingCategory(null)}
            style={styles.iconBtn}
          >
            <Feather
              name="x"
              size={18}
              color={Colors.light.textSecondary}
            />
          </Pressable>
        </View>
      );
    }

    return (
      <View style={styles.catRow}>
        <View style={styles.catInfo}>
          <View
            style={[
              styles.dot,
              { backgroundColor: getCategoryColor(cat) },
            ]}
          />
          <Text style={styles.catName}>{cat}</Text>
        </View>
        <View style={styles.catActions}>
          <Pressable onPress={() => handleEdit(cat)} style={styles.iconBtn}>
            <Feather
              name="edit-2"
              size={16}
              color={Colors.light.textMuted}
            />
          </Pressable>
          <Pressable onPress={() => handleDelete(cat)} style={styles.iconBtn}>
            <Feather name="trash-2" size={16} color={Colors.light.coral} />
          </Pressable>
        </View>
      </View>
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        <View
          style={[styles.sheet, { paddingBottom: insets.bottom + 16 }]}
        >
          <View style={styles.handle} />
          <View style={styles.header}>
            <Text style={styles.title}>Manage Categories</Text>
            <Pressable onPress={onClose} style={styles.closeBtn}>
              <Feather name="x" size={22} color={Colors.light.textSecondary} />
            </Pressable>
          </View>

          <View style={styles.addRow}>
            <TextInput
              style={styles.addInput}
              placeholder="New category..."
              placeholderTextColor={Colors.light.textMuted}
              value={newCategoryName}
              onChangeText={setNewCategoryName}
              returnKeyType="done"
              onSubmitEditing={handleAdd}
              testID="new-category-input"
            />
            <Pressable
              onPress={handleAdd}
              style={[
                styles.addBtn,
                !newCategoryName.trim() && styles.addBtnDisabled,
              ]}
              disabled={!newCategoryName.trim()}
              testID="add-category-btn"
            >
              <Feather name="plus" size={20} color="#fff" />
            </Pressable>
          </View>

          <FlatList
            data={categories}
            keyExtractor={(item) => item}
            renderItem={renderCategoryItem}
            style={styles.list}
            showsVerticalScrollIndicator={false}
            scrollEnabled={categories.length > 6}
          />
        </View>
      </View>
    </Modal>
  );
}

function getCategoryColor(category: string): string {
  const map: Record<string, string> = {
    Urgent: Colors.light.coral,
    Shopping: "#8B5CF6",
    Travel: "#3B82F6",
    Work: Colors.light.teal,
    Personal: "#F59E0B",
  };
  return map[category] || Colors.light.slate;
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
    maxHeight: "70%",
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
  addRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
    gap: 10,
  },
  addInput: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textPrimary,
    backgroundColor: Colors.light.surfaceHover,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  addBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: Colors.light.teal,
    alignItems: "center",
    justifyContent: "center",
  },
  addBtnDisabled: {
    backgroundColor: Colors.light.slatePale,
  },
  list: {
    flex: 1,
  },
  catRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.borderLight,
  },
  catInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 12,
  },
  catName: {
    fontSize: 15,
    fontFamily: "Inter_500Medium",
    color: Colors.light.textPrimary,
  },
  catActions: {
    flexDirection: "row",
    gap: 4,
  },
  iconBtn: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  editRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.borderLight,
    gap: 4,
  },
  editInput: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textPrimary,
    backgroundColor: Colors.light.surfaceHover,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: Colors.light.teal,
  },
});
