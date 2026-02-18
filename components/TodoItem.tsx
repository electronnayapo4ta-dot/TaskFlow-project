import React from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Platform,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  runOnJS,
} from "react-native-reanimated";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import { useTheme } from "@/lib/theme";
import type { TodoItem as TodoItemType } from "@/lib/storage";

interface TodoItemProps {
  item: TodoItemType;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string) => void;
  highlightText?: string;
}

const SWIPE_THRESHOLD = -80;

export default function TodoItem({ item, onToggle, onDelete, onEdit, highlightText }: TodoItemProps) {
  const { theme } = useTheme();
  const isCompleted = item.status === "Completed";
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const itemHeight = useSharedValue(64);
  const itemOpacity = useSharedValue(1);
  const isDragging = useSharedValue(false);

  const triggerHaptic = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const triggerDelete = () => {
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    }
    itemHeight.value = withTiming(0, { duration: 250 });
    itemOpacity.value = withTiming(0, { duration: 200 }, () => {
      runOnJS(onDelete)(item.id);
    });
  };

  const handleTogglePress = () => {
    triggerHaptic();
    onToggle(item.id);
  };

  const handleEditPress = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    onEdit(item.id);
  };

  const pan = Gesture.Pan()
    .onUpdate((event: any) => {
      console.log('Pan update:', { x: event.translationX, y: event.translationY });
      
      // Handle horizontal swipe for delete (original working code)
      if (event.translationX < 0) {
        translateX.value = Math.max(event.translationX, -120);
      }
      
      // Handle vertical drag - always update
      translateY.value = event.translationY;
    })
    .onEnd(() => {
      console.log('Pan ended');
      
      // Handle horizontal swipe end (original working code)
      if (translateX.value < SWIPE_THRESHOLD) {
        translateX.value = withTiming(-120);
        runOnJS(triggerDelete)();
      } else {
        translateX.value = withSpring(0);
      }
      
      // Handle vertical drag end - reset position
      translateY.value = withSpring(0);
    });

  // Create gesture for edit/delete buttons
  const tapGesture = Gesture.Tap()
    .onStart(() => {
      console.log('Tap detected');
    });

  // Combine gestures
  const combinedGesture = Gesture.Simultaneous(pan, tapGesture);

  const animatedItemStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }, { translateY: translateY.value }],
    opacity: isDragging.value ? 0.8 : 1,
    zIndex: isDragging.value ? 1000 : 1,
  }));

  const animatedDeleteStyle = useAnimatedStyle(() => ({
    opacity: translateX.value < -20 ? withTiming(1) : withTiming(0),
  }));

  const containerStyle = useAnimatedStyle(() => ({
    height: itemHeight.value === 64 ? undefined : itemHeight.value,
    opacity: itemOpacity.value,
    overflow: "hidden" as const,
  }));

  const categoryColor = getCategoryColor(item.category);

  const renderText = () => {
    if (!highlightText || !highlightText.trim()) {
      return (
        <>
          <Text
            style={[
              { fontSize: 15, fontFamily: "Inter_500Medium", color: theme.textPrimary, marginBottom: 4 },
              isCompleted && { textDecorationLine: "line-through" as const, color: theme.textMuted },
            ]}
            numberOfLines={1}
          >
            {item.text}
          </Text>
          {item.description && (
            <Text
              style={[
                { fontSize: 13, fontFamily: "Inter_400Regular", color: theme.textSecondary, marginBottom: 4 },
                isCompleted && { textDecorationLine: "line-through" as const, color: theme.textMuted },
              ]}
              numberOfLines={2}
            >
              {item.description}
            </Text>
          )}
        </>
      );
    }

    const parts = item.text.split(new RegExp(`(${highlightText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'));
    return (
      <>
        <Text
          style={[
            { fontSize: 15, fontFamily: "Inter_500Medium", color: theme.textPrimary, marginBottom: 4 },
            isCompleted && { textDecorationLine: "line-through" as const, color: theme.textMuted },
          ]}
          numberOfLines={1}
        >
          {parts.map((part, i) =>
            part.toLowerCase() === highlightText.toLowerCase() ? (
              <Text key={i} style={{ backgroundColor: theme.teal + "30", color: theme.teal }}>
                {part}
              </Text>
            ) : (
              <Text key={i}>{part}</Text>
            )
          )}
        </Text>
        {item.description && (
          <Text
            style={[
              { fontSize: 13, fontFamily: "Inter_400Regular", color: theme.textSecondary, marginBottom: 4 },
              isCompleted && { textDecorationLine: "line-through" as const, color: theme.textMuted },
            ]}
            numberOfLines={2}
          >
            {item.description}
          </Text>
        )}
      </>
    );
  };

  const innerContent = (
    <View style={[styles.container, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      <Pressable
        onPress={handleTogglePress}
        style={styles.checkButton}
        testID={`todo-toggle-${item.id}`}
      >
        <View
          style={[
            styles.checkbox,
            { borderColor: theme.slatePale },
            isCompleted && {
              backgroundColor: theme.teal,
              borderColor: theme.teal,
            },
          ]}
        >
          {isCompleted && (
            <Feather name="check" size={14} color="#fff" />
          )}
        </View>
      </Pressable>

      <Pressable onPress={handleTogglePress} style={styles.content}>
        {renderText()}
        <View style={styles.metaRow}>
          <View
            style={[
              styles.categoryBadge,
              { backgroundColor: categoryColor + "18" },
            ]}
          >
            <View
              style={[styles.categoryDot, { backgroundColor: categoryColor }]}
            />
            <Text style={[styles.categoryText, { color: categoryColor }]}>
              {item.category}
            </Text>
          </View>
        </View>
      </Pressable>

      <Pressable
        onPress={handleEditPress}
        style={styles.editBtn}
        testID={`todo-edit-${item.id}`}
      >
        <Feather name="edit-2" size={16} color={theme.textMuted} />
      </Pressable>

      <Pressable
        onPress={() => onDelete(item.id)}
        style={styles.deleteBtn}
        testID={`todo-delete-${item.id}`}
      >
        <Feather name="x" size={16} color={theme.textMuted} />
      </Pressable>
    </View>
  );

  if (Platform.OS === "web") {
    return (
      <Animated.View style={containerStyle}>
        <View style={styles.wrapper}>
          <Animated.View style={[styles.deleteBackground, animatedDeleteStyle]}>
            <Feather name="trash-2" size={20} color="#fff" />
          </Animated.View>
          <GestureDetector gesture={combinedGesture}>
            <Animated.View style={animatedItemStyle}>
              <View style={[styles.container, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                <Pressable
                  onPress={handleTogglePress}
                  style={styles.checkButton}
                  testID={`todo-toggle-${item.id}`}
                >
                  <View
                    style={[
                      styles.checkbox,
                      { borderColor: theme.slatePale },
                      isCompleted && {
                        backgroundColor: theme.teal,
                        borderColor: theme.teal,
                      },
                    ]}
                  >
                    {isCompleted && (
                      <Feather name="check" size={14} color="#fff" />
                    )}
                  </View>
                </Pressable>

                <Pressable onPress={handleTogglePress} style={styles.content}>
                  {renderText()}
                  <View style={styles.metaRow}>
                    <View
                      style={[
                        styles.categoryBadge,
                        { backgroundColor: categoryColor + "18" },
                      ]}
                    >
                      <View
                        style={[styles.categoryDot, { backgroundColor: categoryColor }]}
                      />
                      <Text style={[styles.categoryText, { color: categoryColor }]}>
                        {item.category}
                      </Text>
                    </View>
                  </View>
                </Pressable>

                <Pressable
                  onPress={handleEditPress}
                  style={styles.editBtn}
                  testID={`todo-edit-${item.id}`}
                >
                  <Feather name="edit-2" size={16} color={theme.textMuted} />
                </Pressable>

                <Pressable
                  onPress={() => onDelete(item.id)}
                  style={styles.deleteBtn}
                  testID={`todo-delete-${item.id}`}
                >
                  <Feather name="x" size={16} color={theme.textMuted} />
                </Pressable>
              </View>
            </Animated.View>
          </GestureDetector>
        </View>
      </Animated.View>
    );
  }

  return (
    <Animated.View style={containerStyle}>
      <View style={styles.wrapper}>
        <Animated.View style={[styles.deleteBackground, animatedDeleteStyle]}>
          <Feather name="trash-2" size={20} color="#fff" />
        </Animated.View>
        <GestureDetector gesture={combinedGesture}>
          <Animated.View style={animatedItemStyle}>
            {innerContent}
          </Animated.View>
        </GestureDetector>
      </View>
    </Animated.View>
  );
}

function getCategoryColor(category: string): string {
  const map: Record<string, string> = {
    Urgent: "#F97066",
    Shopping: "#8B5CF6",
    Travel: "#3B82F6",
    Work: "#0D9488",
    Personal: "#F59E0B",
  };
  return map[category] || "#64748B";
}

const styles = StyleSheet.create({
  wrapper: {
    position: "relative",
    marginHorizontal: 16,
    marginBottom: 8,
  },
  deleteBackground: {
    position: "absolute",
    right: 0,
    top: 0,
    bottom: 0,
    width: 80,
    backgroundColor: "#EF4444",
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  container: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderWidth: 1,
  },
  checkButton: {
    marginRight: 12,
    zIndex: 10,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    flex: 1,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  categoryBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  categoryDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 5,
  },
  categoryText: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
  },
  editBtn: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 4,
  },
  deleteBtn: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 2,
  },
  webDeleteBtn: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 2,
  },
});
