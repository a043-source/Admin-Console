import React, { PropsWithChildren, useEffect, useRef } from "react";
import { Animated, Pressable, ScrollView, StyleSheet, Text, TextInput, View, ViewStyle } from "react-native";

export const colors = {
  background: "#ffffff",
  card: "#ffffff",
  text: "#000000",
  muted: "#667085",
  border: "#e4e7ec",
  accent: "#000000",
  accentSoft: "#eef2ff",
  danger: "#d31e11",
  success: "#067647",
  borders: "#e2e2e2",
};

export function Screen({ children }: PropsWithChildren) {
  return <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">{children}</ScrollView>;
}

export function Heading({ title, subtitle }: { title: string; subtitle?: string }) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(3)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 180, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: 0, duration: 180, useNativeDriver: true }),
    ]).start();
  }, [opacity, translateY]);

  return <Animated.View style={[styles.heading, { opacity, transform: [{ translateY }] }]}><Text style={styles.title}>{title}</Text>{subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}</Animated.View>;
}

export function Card({ children, style }: PropsWithChildren<{ style?: ViewStyle }>) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(4)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 220, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: 0, duration: 220, useNativeDriver: true }),
    ]).start();
  }, [opacity, translateY]);

  return <Animated.View style={[styles.card, style, { opacity, transform: [{ translateY }] }]}>{children}</Animated.View>;
}

export function Button({ title, onPress, secondary, disabled }: { title: string; onPress: () => void; secondary?: boolean; disabled?: boolean }) {
  const scale = useRef(new Animated.Value(1)).current;

  const animateScale = (toValue: number) => {
    if (disabled) return;
    Animated.timing(scale, { toValue, duration: 70, useNativeDriver: true }).start();
  };

  return <Animated.View style={{ transform: [{ scale }] }}>
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      onPressIn={() => animateScale(0.97)}
      onPressOut={() => animateScale(1)}
      style={[styles.button, secondary && styles.buttonSecondary, disabled && styles.buttonDisabled]}
    >
      <Text style={[styles.buttonText, secondary && styles.buttonTextSecondary]}>{title}</Text>
    </Pressable>
  </Animated.View>;
}

export function FieldInput({ value, onChangeText, placeholder, secureTextEntry, keyboardType }: {
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  secureTextEntry?: boolean;
  keyboardType?: "default" | "numeric" | "decimal-pad";
}) {
  return <TextInput value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor="#98a2b3" secureTextEntry={secureTextEntry} keyboardType={keyboardType} autoCapitalize="none" style={styles.input} />;
}

export function Message({ children, error }: PropsWithChildren<{ error?: boolean }>) {
  if (!children) return null;
  return <Text accessibilityRole="alert" style={[styles.message, error ? styles.error : styles.note]}>{children}</Text>;
}

export function Label({ children }: PropsWithChildren) {
  return <Text style={styles.label}>{children}</Text>;
}

export const rowStyle = { flexDirection: "row", alignItems: "center", justifyContent: "space-between" } as const;

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, paddingBottom: 44, gap: 16 },
  heading: { gap: 6, marginTop: 8, marginBottom: 4 },
  title: { color: colors.text, fontSize: 27, fontWeight: "700" },
  subtitle: { color: colors.muted, fontSize: 15, lineHeight: 22 },
  card: { backgroundColor: colors.card, borderRadius: 14, borderColor: colors.border, borderWidth: 1, padding: 16, gap: 12 },
  button: { minHeight: 48, borderRadius: 10, paddingHorizontal: 16, alignItems: "center", justifyContent: "center", backgroundColor: colors.accent },
  buttonSecondary: { backgroundColor: colors.accentSoft, borderColor: colors.borders, borderWidth: 1 },
  buttonDisabled: { opacity: 0.55 },
  buttonText: { color: "white", fontWeight: "700", fontSize: 15 },
  buttonTextSecondary: { color: colors.accent },
  input: { minHeight: 48, borderRadius: 10, borderWidth: 1, borderColor: colors.border, backgroundColor: "white", color: colors.text, paddingHorizontal: 12, fontSize: 16 },
  label: { color: colors.text, fontWeight: "600", fontSize: 14 },
  message: { borderRadius: 9, padding: 12, fontSize: 14, lineHeight: 20 },
  error: { color: colors.danger, backgroundColor: "#fef3f2" },
  note: { color: colors.muted, backgroundColor: "#f2f4f7" },
});
