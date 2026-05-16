import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Platform,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { useAuth } from "@/context/AuthContext";
import { Avatar } from "@/components/Avatar";

function SettingRow({
  icon,
  label,
  onPress,
  danger,
}: {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  onPress: () => void;
  danger?: boolean;
}) {
  const colors = useColors();
  return (
    <TouchableOpacity
      style={[styles.settingRow, { borderBottomColor: colors.border }]}
      onPress={onPress}
    >
      <View style={[styles.settingIcon, { backgroundColor: danger ? colors.destructive + "15" : colors.secondary }]}>
        <Feather name={icon} size={18} color={danger ? colors.destructive : colors.primary} />
      </View>
      <Text
        style={[
          styles.settingLabel,
          { color: danger ? colors.destructive : colors.foreground },
        ]}
      >
        {label}
      </Text>
      <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
    </TouchableOpacity>
  );
}

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { profile, logout } = useAuth();

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const botPad = Platform.OS === "web" ? 34 : insets.bottom;

  const handleLogout = () => {
    Alert.alert("Sign out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      { text: "Sign Out", style: "destructive", onPress: logout },
    ]);
  };

  if (!profile) return null;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingBottom: botPad + 100 }}
    >
      {/* Profile hero */}
      <View style={[styles.hero, { paddingTop: topPad + 16, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <View style={styles.heroRow}>
          <Avatar uri={profile.photoURL} name={profile.displayName} size={72} />
          <View style={styles.heroInfo}>
            <Text style={[styles.heroName, { color: colors.foreground }]}>{profile.displayName}</Text>
            <Text style={[styles.heroUsername, { color: colors.mutedForeground }]}>
              @{profile.username}
            </Text>
            {!!profile.profession && (
              <Text style={[styles.heroProfession, { color: colors.primary }]}>
                {profile.profession}
              </Text>
            )}
          </View>
          <TouchableOpacity
            onPress={() => router.push("/edit-profile")}
            style={[styles.editBtn, { borderColor: colors.border }]}
          >
            <Feather name="edit-2" size={16} color={colors.primary} />
          </TouchableOpacity>
        </View>
        {!!profile.bio && (
          <Text style={[styles.heroBio, { color: colors.mutedForeground }]}>{profile.bio}</Text>
        )}
        {profile.tags?.length > 0 && (
          <View style={styles.tagsRow}>
            {profile.tags.map((t) => (
              <View key={t} style={[styles.tag, { backgroundColor: colors.secondary }]}>
                <Text style={[styles.tagText, { color: colors.primary }]}>{t}</Text>
              </View>
            ))}
          </View>
        )}
        {!!profile.country && (
          <View style={styles.locationRow}>
            <Feather name="map-pin" size={14} color={colors.mutedForeground} />
            <Text style={[styles.locationText, { color: colors.mutedForeground }]}>{profile.country}</Text>
          </View>
        )}
      </View>

      {/* Privacy badge */}
      <View style={[styles.privacyBadge, { backgroundColor: colors.success + "15", borderColor: colors.success + "30" }]}>
        <Feather name="shield" size={16} color={colors.success} />
        <Text style={[styles.privacyText, { color: colors.success }]}>
          Your email and phone are always private
        </Text>
      </View>

      {/* Settings */}
      <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>Account</Text>
        <SettingRow icon="edit-2" label="Edit Profile" onPress={() => router.push("/edit-profile")} />
        <SettingRow icon="shield" label="Privacy Settings" onPress={() => router.push("/privacy-settings")} />
        <SettingRow icon="settings" label="Settings" onPress={() => router.push("/settings")} />
      </View>

      <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border, marginTop: 12 }]}>
        <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>Danger</Text>
        <SettingRow icon="log-out" label="Sign Out" onPress={handleLogout} danger />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  hero: {
    padding: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    gap: 14,
  },
  heroRow: { flexDirection: "row", alignItems: "center", gap: 16 },
  heroInfo: { flex: 1, gap: 3 },
  heroName: { fontSize: 20, fontFamily: "Inter_700Bold" },
  heroUsername: { fontSize: 14, fontFamily: "Inter_400Regular" },
  heroProfession: { fontSize: 13, fontFamily: "Inter_500Medium" },
  editBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  heroBio: { fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 20 },
  tagsRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  tag: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  tagText: { fontSize: 12, fontFamily: "Inter_500Medium" },
  locationRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  locationText: { fontSize: 13, fontFamily: "Inter_400Regular" },
  privacyBadge: {
    margin: 16,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  privacyText: { fontSize: 13, fontFamily: "Inter_500Medium", flex: 1 },
  section: {
    marginHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
    paddingTop: 4,
  },
  sectionTitle: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.5,
    textTransform: "uppercase",
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    gap: 12,
  },
  settingIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  settingLabel: { flex: 1, fontSize: 15, fontFamily: "Inter_500Medium" },
});
