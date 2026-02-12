import React from "react";
import { Pressable, Text, StyleSheet, Platform } from "react-native";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";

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
  return (
    <Pressable
      onPress={() => {
        if (Platform.OS !== "web") {
          Haptics.selectionAsync();
        }
        onPress();
      }}
      style={[styles.chip, isActive && styles.chipActive]}
      testID={`category-chip-${label}`}
    >
      <Text style={[styles.label, isActive && styles.labelActive]}>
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
    backgroundColor: Colors.light.surfaceHover,
    borderWidth: 1,
    borderColor: Colors.light.border,
    marginRight: 8,
  },
  chipActive: {
    backgroundColor: Colors.light.teal,
    borderColor: Colors.light.teal,
  },
  label: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: Colors.light.textSecondary,
  },
  labelActive: {
    color: "#fff",
  },
});
