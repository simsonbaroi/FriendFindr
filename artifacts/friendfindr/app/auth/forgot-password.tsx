import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useAuth } from "@/context/AuthContext";
import { InputField } from "@/components/InputField";
import { PrimaryButton } from "@/components/PrimaryButton";

export default function ForgotPasswordScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { resetPassword } = useAuth();

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleReset = async () => {
    if (!email.trim()) return;
    setLoading(true);
    try {
      await resetPassword(email.trim());
      setSent(true);
    } catch (err: any) {
      Alert.alert("Error", err.message ?? "Could not send reset email.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View
        style={[
          styles.container,
          { paddingTop: insets.top + 40, paddingHorizontal: 24 },
        ]}
      >
        {sent ? (
          <View style={styles.sentBox}>
            <View style={[styles.iconCircle, { backgroundColor: colors.success + "20" }]}>
              <Text style={{ fontSize: 32 }}>✓</Text>
            </View>
            <Text style={[styles.title, { color: colors.foreground }]}>Email sent</Text>
            <Text style={[styles.body, { color: colors.mutedForeground }]}>
              Check your inbox for a password reset link.
            </Text>
            <PrimaryButton label="Back to Sign In" onPress={() => router.back()} />
          </View>
        ) : (
          <View style={styles.form}>
            <Text style={[styles.title, { color: colors.foreground }]}>Reset password</Text>
            <Text style={[styles.body, { color: colors.mutedForeground }]}>
              Enter your email and we'll send you a reset link.
            </Text>
            <InputField
              label="Email"
              placeholder="you@example.com"
              value={email}
              onChangeText={setEmail}
              leftIcon="mail"
              keyboardType="email-address"
            />
            <PrimaryButton label="Send Reset Link" onPress={handleReset} loading={loading} />
            <PrimaryButton label="Back" onPress={() => router.back()} variant="ghost" />
          </View>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  form: { gap: 16 },
  sentBox: { alignItems: "center", gap: 20, paddingTop: 40 },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { fontSize: 26, fontFamily: "Inter_700Bold" },
  body: { fontSize: 15, fontFamily: "Inter_400Regular" },
});
