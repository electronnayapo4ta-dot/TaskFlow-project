import AsyncStorage from "@react-native-async-storage/async-storage";

const TODOS_KEY = "@taskflow_todos";
const CATEGORIES_KEY = "@taskflow_categories";

export interface TodoItem {
  id: string;
  text: string;
  description?: string;
  status: "Pending" | "Completed";
  category: string;
  createdAt: number;
}

const DEFAULT_CATEGORIES = ["Urgent", "Shopping", "Travel", "Work", "Personal"];

function generateId(): string {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

export async function loadTodos(): Promise<TodoItem[]> {
  try {
    const data = await AsyncStorage.getItem(TODOS_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export async function saveTodos(todos: TodoItem[]): Promise<void> {
  try {
    await AsyncStorage.setItem(TODOS_KEY, JSON.stringify(todos));
  } catch (e) {
    console.error("Failed to save todos:", e);
  }
}

export async function loadCategories(): Promise<string[]> {
  try {
    const data = await AsyncStorage.getItem(CATEGORIES_KEY);
    if (data) {
      const cats: string[] = JSON.parse(data);
      return cats;
    }
    return [...DEFAULT_CATEGORIES];
  } catch {
    return [...DEFAULT_CATEGORIES];
  }
}

export async function saveCategories(categories: string[]): Promise<void> {
  try {
    await AsyncStorage.setItem(CATEGORIES_KEY, JSON.stringify(categories));
  } catch (e) {
    console.error("Failed to save categories:", e);
  }
}

export { generateId };
