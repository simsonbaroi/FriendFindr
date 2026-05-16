import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { Avatar } from "./Avatar";
import { UserProfile } from "@/context/AuthContext";

interface UserCardProps {
  user: UserProfile;
  onPress: () => void;
  rightElement?: React.ReactNode;
}

export function UserCard({ user, onPress, rightElement }: UserCardProps) {
  const colors = useColors();

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={onPress}
      activeOpacity={0.75}
    >
      <Avatar uri={user.photoURL} name={user.displayName} size={50} />
      <View style={styles.info}>
        <Text style={[styles.name, { color: colors.foreground }]} numberOfLines={1}>
          {user.displayName}
        </Text>
        <Text style={[styles.username, { color: colors.mutedForeground }]} numberOfLines={1}>
          @{user.username}
        </Text>
        {!!user.bio && (
          <Text style={[styles.bio, { color: colors.mutedForeground }]} numberOfLines={1}>
            {user.bio}
          </Text>
        )}
        {!!user.profession && (
          <View style={styles.tagRow}>
            <View style={[styles.tag, { backgroundColor: colors.secondary }]}>
              <Text style={[styles.tagText, { color: colors.primary }]}>{user.profession}</Text>
            </View>
          </View>
        )}
      </View>
      {rightElement ?? (
        <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
    gap: 12,
  },
  info: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  username: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  bio: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    marginTop: 1,
  },
  tagRow: {
    flexDirection: "row",
    marginTop: 4,
  },
  tag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
  },
  tagText: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
  },
});
