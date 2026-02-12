import React from "react";
import { Pressable, Text, StyleSheet, Platform } from "react-native";
import * as Haptics from "expo-haptics";
import { useTheme } from "@/lib/theme";

interface CategoryChipProps {
  label: string;
  isActive: boolean;
  onPress: () => void;
}

export default function CategoryChip({
  label,
  isActive,
  onPress,
}: CategoryChipProps) {
  const { theme } = useTheme();

  return (
    <Pressable
      onPress={() => {
        if (Platform.OS !== "web") {
          Haptics.selectionAsync();
        }
        onPress();
      }}
      style={[
        styles.chip,
        { backgroundColor: theme.surfaceHover, borderColor: theme.border },
        isActive && { backgroundColor: theme.teal, borderColor: theme.teal },
      ]}
      testID={`category-chip-${label}`}
    >
      <Text
        style={[
          styles.label,
          { color: theme.textSecondary },
          isActive && styles.labelActive,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 8,
  },
  label: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  labelActive: {
    color: "#fff",
  },
});
