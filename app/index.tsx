import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  View,
  Text,
  FlatList,
  Pressable,
  StyleSheet,
  Alert,
  Platform,
  ActivityIndicator,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import Colors from "@/constants/colors";
import TodoItem from "@/components/TodoItem";
import CategoryChip from "@/components/CategoryChip";
import AddTodoSheet from "@/components/AddTodoSheet";
import CategoryManager from "@/components/CategoryManager";
import {
  loadTodos,
  saveTodos,
  loadCategories,
  saveCategories,
  generateId,
  type TodoItem as TodoItemType,
} from "@/lib/storage";

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const webTopInset = Platform.OS === "web" ? 67 : 0;
  const webBottomInset = Platform.OS === "web" ? 34 : 0;

  const [todos, setTodos] = useState<TodoItemType[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [currentCategory, setCurrentCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [showAddSheet, setShowAddSheet] = useState(false);
  const [showCategoryManager, setShowCategoryManager] = useState(false);

  useEffect(() => {
    (async () => {
      const [loadedTodos, loadedCategories] = await Promise.all([
        loadTodos(),
        loadCategories(),
      ]);
      setTodos(loadedTodos);
      setCategories(loadedCategories);
      setLoading(false);
    })();
  }, []);

  const filteredTodos = useMemo(() => {
    const filtered =
      currentCategory === "All"
        ? todos
        : todos.filter((t) => t.category === currentCategory);
    return filtered.sort((a, b) => {
      if (a.status === "Completed" && b.status !== "Completed") return 1;
      if (a.status !== "Completed" && b.status === "Completed") return -1;
      return b.createdAt - a.createdAt;
    });
  }, [todos, currentCategory]);

  const stats = useMemo(() => {
    const total = filteredTodos.length;
    const completed = filteredTodos.filter(
      (t) => t.status === "Completed"
    ).length;
    return { total, completed, pending: total - completed };
  }, [filteredTodos]);

  const handleAddTodo = useCallback(
    (text: string, category: string) => {
      const newTodo: TodoItemType = {
        id: generateId(),
        text,
        status: "Pending",
        category,
        createdAt: Date.now(),
      };
      const updated = [...todos, newTodo];
      setTodos(updated);
      saveTodos(updated);
    },
    [todos]
  );

  const handleToggle = useCallback(
    (id: string) => {
      const updated = todos.map((t) =>
        t.id === id
          ? {
              ...t,
              status: (t.status === "Completed"
                ? "Pending"
                : "Completed") as "Pending" | "Completed",
            }
          : t
      );
      setTodos(updated);
      saveTodos(updated);
    },
    [todos]
  );

  const handleDelete = useCallback(
    (id: string) => {
      const updated = todos.filter((t) => t.id !== id);
      setTodos(updated);
      saveTodos(updated);
    },
    [todos]
  );

  const handleClearAll = useCallback(() => {
    if (todos.length === 0) return;
    Alert.alert("Clear All", "Remove all tasks? This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Clear All",
        style: "destructive",
        onPress: () => {
          if (Platform.OS !== "web") {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          }
          setTodos([]);
          saveTodos([]);
        },
      },
    ]);
  }, [todos]);

  const handleAddCategory = useCallback(
    (name: string) => {
      const updated = [...categories, name];
      setCategories(updated);
      saveCategories(updated);
    },
    [categories]
  );

  const handleEditCategory = useCallback(
    (oldName: string, newName: string) => {
      const updatedCats = categories.map((c) => (c === oldName ? newName : c));
      setCategories(updatedCats);
      saveCategories(updatedCats);

      const updatedTodos = todos.map((t) =>
        t.category === oldName ? { ...t, category: newName } : t
      );
      setTodos(updatedTodos);
      saveTodos(updatedTodos);

      if (currentCategory === oldName) {
        setCurrentCategory(newName);
      }
    },
    [categories, todos, currentCategory]
  );

  const handleDeleteCategory = useCallback(
    (name: string) => {
      const updatedCats = categories.filter((c) => c !== name);
      if (!updatedCats.includes("Personal")) {
        updatedCats.push("Personal");
      }
      setCategories(updatedCats);
      saveCategories(updatedCats);

      const updatedTodos = todos.map((t) =>
        t.category === name ? { ...t, category: "Personal" } : t
      );
      setTodos(updatedTodos);
      saveTodos(updatedTodos);

      if (currentCategory === name) {
        setCurrentCategory("All");
      }
    },
    [categories, todos, currentCategory]
  );

  const renderItem = useCallback(
    ({ item }: { item: TodoItemType }) => (
      <TodoItem item={item} onToggle={handleToggle} onDelete={handleDelete} />
    ),
    [handleToggle, handleDelete]
  );

  const keyExtractor = useCallback((item: TodoItemType) => item.id, []);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.light.teal} />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />

      <LinearGradient
        colors={["#E0F2F1", "#F0FDFA", Colors.light.background]}
        style={[
          styles.headerGradient,
          {
            paddingTop:
              (Platform.OS !== "web" ? insets.top : 0) + webTopInset + 12,
          },
        ]}
      >
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.greeting}>TaskFlow</Text>
            <Text style={styles.statsText}>
              {stats.total === 0
                ? "No tasks yet"
                : `${stats.pending} pending \u00B7 ${stats.completed} done`}
            </Text>
          </View>
          <View style={styles.headerActions}>
            <Pressable
              onPress={() => setShowCategoryManager(true)}
              style={styles.headerBtn}
              testID="manage-categories-btn"
            >
              <Feather name="folder" size={20} color={Colors.light.teal} />
            </Pressable>
            <Pressable
              onPress={handleClearAll}
              style={styles.headerBtn}
              testID="clear-all-btn"
            >
              <Feather
                name="trash"
                size={20}
                color={Colors.light.textMuted}
              />
            </Pressable>
          </View>
        </View>

        {stats.total > 0 && (
          <View style={styles.progressContainer}>
            <View style={styles.progressTrack}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${
                      stats.total > 0
                        ? (stats.completed / stats.total) * 100
                        : 0
                    }%`,
                  },
                ]}
              />
            </View>
          </View>
        )}
      </LinearGradient>

      <View style={styles.filterSection}>
        <FlatList
          data={["All", ...categories]}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item) => item}
          contentContainerStyle={styles.filterList}
          renderItem={({ item }) => (
            <CategoryChip
              label={item}
              isActive={currentCategory === item}
              onPress={() => setCurrentCategory(item)}
            />
          )}
        />
      </View>

      <FlatList
        data={filteredTodos}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: (Platform.OS !== "web" ? insets.bottom : 0) + webBottomInset + 90 },
        ]}
        showsVerticalScrollIndicator={false}
        scrollEnabled={filteredTodos.length > 0}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Feather
              name="check-circle"
              size={48}
              color={Colors.light.slatePale}
            />
            <Text style={styles.emptyTitle}>
              {currentCategory === "All"
                ? "All clear!"
                : `No ${currentCategory} tasks`}
            </Text>
            <Text style={styles.emptySubtitle}>
              Tap the + button to add a new task
            </Text>
          </View>
        }
      />

      <View
        style={[
          styles.fabContainer,
          {
            bottom: (Platform.OS !== "web" ? insets.bottom : 0) + webBottomInset + 24,
          },
        ]}
      >
        <Pressable
          onPress={() => {
            if (Platform.OS !== "web") {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            }
            setShowAddSheet(true);
          }}
          style={({ pressed }) => [
            styles.fab,
            pressed && { transform: [{ scale: 0.94 }] },
          ]}
          testID="add-todo-fab"
        >
          <Feather name="plus" size={26} color="#fff" />
        </Pressable>
      </View>

      <AddTodoSheet
        visible={showAddSheet}
        onClose={() => setShowAddSheet(false)}
        onAdd={handleAddTodo}
        categories={categories}
        currentCategory={currentCategory}
      />

      <CategoryManager
        visible={showCategoryManager}
        onClose={() => setShowCategoryManager(false)}
        categories={categories}
        onAddCategory={handleAddCategory}
        onEditCategory={handleEditCategory}
        onDeleteCategory={handleDeleteCategory}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.light.background,
  },
  headerGradient: {
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  greeting: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    color: Colors.light.textPrimary,
    marginBottom: 4,
  },
  statsText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textSecondary,
  },
  headerActions: {
    flexDirection: "row",
    gap: 4,
  },
  headerBtn: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    backgroundColor: "rgba(13,148,136,0.08)",
  },
  progressContainer: {
    marginTop: 14,
  },
  progressTrack: {
    height: 5,
    backgroundColor: "rgba(13,148,136,0.12)",
    borderRadius: 3,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: Colors.light.teal,
    borderRadius: 3,
  },
  filterSection: {
    paddingVertical: 8,
  },
  filterList: {
    paddingHorizontal: 16,
  },
  listContent: {
    paddingTop: 4,
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 80,
    gap: 10,
  },
  emptyTitle: {
    fontSize: 18,
    fontFamily: "Inter_600SemiBold",
    color: Colors.light.textSecondary,
  },
  emptySubtitle: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textMuted,
  },
  fabContainer: {
    position: "absolute",
    right: 20,
  },
  fab: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: Colors.light.teal,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: Colors.light.teal,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 6,
  },
});
