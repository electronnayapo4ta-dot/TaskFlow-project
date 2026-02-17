import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  View,
  Text,
  TextInput,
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
import { useTheme } from "@/lib/theme";
import TodoItem from "@/components/TodoItem";
import CategoryChip from "@/components/CategoryChip";
import AddTodoSheet from "@/components/AddTodoSheet";
import EditTodoSheet from "@/components/EditTodoSheet";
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
  const { theme, isDark, toggleTheme } = useTheme();
  const webTopInset = Platform.OS === "web" ? 67 : 0;
  const webBottomInset = Platform.OS === "web" ? 34 : 0;

  const [todos, setTodos] = useState<TodoItemType[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [currentCategory, setCurrentCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [showAddSheet, setShowAddSheet] = useState(false);
  const [showEditSheet, setShowEditSheet] = useState(false);
  const [editingItem, setEditingItem] = useState<TodoItemType | null>(null);
  const [showCategoryManager, setShowCategoryManager] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchActive, setSearchActive] = useState(false);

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
    let filtered =
      currentCategory === "All"
        ? todos
        : todos.filter((t) => t.category === currentCategory);

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      filtered = filtered.filter(
        (t) =>
          t.text.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q)
      );
    }

    return filtered.sort((a, b) => {
      if (a.status === "Completed" && b.status !== "Completed") return 1;
      if (a.status !== "Completed" && b.status === "Completed") return -1;
      return b.createdAt - a.createdAt;
    });
  }, [todos, currentCategory, searchQuery]);

  const stats = useMemo(() => {
    const categoryFiltered =
      currentCategory === "All"
        ? todos
        : todos.filter((t) => t.category === currentCategory);
    const total = categoryFiltered.length;
    const completed = categoryFiltered.filter(
      (t) => t.status === "Completed"
    ).length;
    return { total, completed, pending: total - completed };
  }, [todos, currentCategory]);

  const handleAddTodo = useCallback(
    (text: string, description: string, category: string) => {
      const newTodo: TodoItemType = {
        id: generateId(),
        text,
        description: description.trim() || undefined,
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

  const handleEditTodo = useCallback(
    (id: string) => {
      const item = todos.find((t) => t.id === id);
      if (item) {
        setEditingItem(item);
        setShowEditSheet(true);
      }
    },
    [todos]
  );

  const handleSaveEdit = useCallback(
    (id: string, text: string, description: string, category: string) => {
      const updated = todos.map((t) =>
        t.id === id ? { ...t, text, description: description.trim() || undefined, category } : t
      );
      setTodos(updated);
      saveTodos(updated);
      setShowEditSheet(false);
      setEditingItem(null);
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
      <TodoItem
        item={item}
        onToggle={handleToggle}
        onDelete={handleDelete}
        onEdit={handleEditTodo}
        highlightText={searchQuery.trim()}
      />
    ),
    [handleToggle, handleDelete, handleEditTodo, searchQuery]
  );

  const keyExtractor = useCallback((item: TodoItemType) => item.id, []);

  const handleOpenSearch = () => {
    if (Platform.OS !== "web") {
      Haptics.selectionAsync();
    }
    setSearchActive(true);
  };

  const handleCloseSearch = () => {
    setSearchQuery("");
    setSearchActive(false);
  };

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="large" color={theme.teal} />
      </View>
    );
  }

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <StatusBar style={theme.statusBarStyle} />

      <LinearGradient
        colors={theme.headerGradient}
        style={[
          styles.headerGradient,
          {
            paddingTop:
              (Platform.OS !== "web" ? insets.top : 0) + webTopInset + 12,
          },
        ]}
      >
        <View style={styles.headerRow}>
          <View style={styles.headerTitleArea}>
            <Text style={[styles.greeting, { color: theme.textPrimary }]}>
              TaskFlow
            </Text>
            <Text style={[styles.statsText, { color: theme.textSecondary }]}>
              {stats.total === 0
                ? "No tasks yet"
                : `${stats.pending} pending \u00B7 ${stats.completed} done`}
            </Text>
          </View>
          <View style={styles.headerActions}>
            <Pressable
              onPress={handleOpenSearch}
              style={[styles.headerBtn, { backgroundColor: theme.headerBtnBg }]}
              testID="search-btn"
            >
              <Feather name="search" size={20} color={theme.teal} />
            </Pressable>
            <Pressable
              onPress={() => {
                if (Platform.OS !== "web") {
                  Haptics.selectionAsync();
                }
                toggleTheme();
              }}
              style={[styles.headerBtn, { backgroundColor: theme.headerBtnBg }]}
              testID="theme-toggle-btn"
            >
              <Feather
                name={isDark ? "sun" : "moon"}
                size={20}
                color={theme.teal}
              />
            </Pressable>
            <Pressable
              onPress={() => setShowCategoryManager(true)}
              style={[styles.headerBtn, { backgroundColor: theme.headerBtnBg }]}
              testID="manage-categories-btn"
            >
              <Feather name="folder" size={20} color={theme.teal} />
            </Pressable>
            <Pressable
              onPress={handleClearAll}
              style={[styles.headerBtn, { backgroundColor: theme.headerBtnBg }]}
              testID="clear-all-btn"
            >
              <Feather name="trash" size={20} color={theme.textMuted} />
            </Pressable>
          </View>
        </View>

        {stats.total > 0 && !searchActive && (
          <View style={styles.progressContainer}>
            <View style={[styles.progressTrack, { backgroundColor: theme.progressTrackBg }]}>
              <View
                style={[
                  styles.progressFill,
                  {
                    backgroundColor: theme.teal,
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

        {searchActive && (
          <View
            style={[
              styles.searchBar,
              { backgroundColor: theme.searchBg, borderColor: theme.border },
            ]}
          >
            <Feather name="search" size={18} color={theme.textMuted} />
            <TextInput
              style={[styles.searchInput, { color: theme.textPrimary }]}
              placeholder="Search tasks..."
              placeholderTextColor={theme.textMuted}
              value={searchQuery}
              onChangeText={setSearchQuery}
              autoFocus
              returnKeyType="search"
              testID="search-input"
            />
            {!!searchQuery && (
              <Pressable onPress={() => setSearchQuery("")}>
                <Feather name="x-circle" size={18} color={theme.textMuted} />
              </Pressable>
            )}
            <Pressable onPress={handleCloseSearch} style={styles.searchCloseBtn}>
              <Text style={[styles.searchCloseText, { color: theme.teal }]}>
                Cancel
              </Text>
            </Pressable>
          </View>
        )}
      </LinearGradient>

      {!searchActive && (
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
      )}

      {searchActive && searchQuery.trim() !== "" && (
        <View style={styles.searchResultsHeader}>
          <Text style={[styles.searchResultsText, { color: theme.textSecondary }]}>
            {filteredTodos.length === 0
              ? "No results found"
              : `${filteredTodos.length} result${filteredTodos.length === 1 ? "" : "s"}`}
          </Text>
        </View>
      )}

      <FlatList
        data={filteredTodos}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        contentContainerStyle={[
          styles.listContent,
          {
            paddingBottom:
              (Platform.OS !== "web" ? insets.bottom : 0) +
              webBottomInset +
              90,
          },
        ]}
        showsVerticalScrollIndicator={false}
        scrollEnabled={filteredTodos.length > 0}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Feather
              name={searchActive ? "search" : "check-circle"}
              size={48}
              color={theme.slatePale}
            />
            <Text style={[styles.emptyTitle, { color: theme.textSecondary }]}>
              {searchActive
                ? "No matches"
                : currentCategory === "All"
                ? "All clear!"
                : `No ${currentCategory} tasks`}
            </Text>
            <Text style={[styles.emptySubtitle, { color: theme.textMuted }]}>
              {searchActive
                ? "Try a different search term"
                : "Tap the + button to add a new task"}
            </Text>
          </View>
        }
      />

      <View
        style={[
          styles.fabContainer,
          {
            bottom:
              (Platform.OS !== "web" ? insets.bottom : 0) +
              webBottomInset +
              24,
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
            { backgroundColor: theme.teal, shadowColor: theme.teal },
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

      <EditTodoSheet
        visible={showEditSheet}
        onClose={() => setShowEditSheet(false)}
        onSave={handleSaveEdit}
        categories={categories}
        item={editingItem}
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
  },
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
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
  headerTitleArea: {
    flex: 1,
    marginRight: 8,
  },
  greeting: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    marginBottom: 4,
  },
  statsText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  headerActions: {
    flexDirection: "row",
    gap: 4,
    flexWrap: "wrap",
    justifyContent: "flex-end",
    maxWidth: 180,
  },
  headerBtn: {
    width: 38,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
  },
  progressContainer: {
    marginTop: 14,
  },
  progressTrack: {
    height: 5,
    borderRadius: 3,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 3,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 14,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    paddingVertical: 0,
  },
  searchCloseBtn: {
    marginLeft: 4,
  },
  searchCloseText: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  filterSection: {
    paddingVertical: 8,
  },
  filterList: {
    paddingHorizontal: 16,
  },
  searchResultsHeader: {
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  searchResultsText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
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
  },
  emptySubtitle: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  fabContainer: {
    position: "absolute",
    right: 20,
  },
  fab: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: "center",
    justifyContent: "center",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 6,
  },
});
