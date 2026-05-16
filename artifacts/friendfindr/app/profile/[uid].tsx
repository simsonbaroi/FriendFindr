import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
  Platform,
} from "react-native";
import { useLocalSearchParams, router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { useAuth } from "@/context/AuthContext";
import { getUserProfile } from "@/services/userService";
import {
  getRequestStatus,
  sendRequest,
  cancelRequest,
  approveRequest,
  rejectRequest,
  RequestStatus,
} from "@/services/requestService";
import { chatIdFor } from "@/services/chatService";
import { UserProfile } from "@/context/AuthContext";
import { Avatar } from "@/components/Avatar";
import { PrimaryButton } from "@/components/PrimaryButton";

export default function UserProfileScreen() {
  const { uid } = useLocalSearchParams<{ uid: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user: currentUser } = useAuth();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [reqStatus, setReqStatus] = useState<RequestStatus | null>(null);
  const [reqDirection, setReqDirection] = useState<"sent" | "received" | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const load = async () => {
    if (!uid || !currentUser) return;
    setLoading(true);
    const [p, status] = await Promise.all([
      getUserProfile(uid),
      getRequestStatus(currentUser.uid, uid),
    ]);
    setProfile(p);
    setReqStatus(status.status);
    setReqDirection(status.direction);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, [uid]);

  const handleSendRequest = async () => {
    if (!currentUser || !uid) return;
    setActionLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await sendRequest(currentUser.uid, uid);
    await load();
    setActionLoading(false);
  };

  const handleCancel = async () => {
    if (!currentUser || !uid) return;
    setActionLoading(true);
    await cancelRequest(currentUser.uid, uid);
    await load();
    setActionLoading(false);
  };

  const handleApprove = async () => {
    if (!currentUser || !uid) return;
    setActionLoading(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    await approveRequest(uid, currentUser.uid);
    await load();
    setActionLoading(false);
  };

  const handleOpenChat = () => {
    if (!currentUser || !uid) return;
    const chatId = chatIdFor(currentUser.uid, uid);
    router.push({ pathname: "/chat/[chatId]", params: { chatId } });
  };

  const renderAction = () => {
    if (!currentUser || uid === currentUser.uid) return null;

    if (reqStatus === "approved") {
      return (
        <PrimaryButton label="Open Chat" onPress={handleOpenChat} />
      );
    }
    if (reqStatus === "pending" && reqDirection === "sent") {
      return (
        <PrimaryButton
          label="Cancel Request"
          onPress={handleCancel}
          loading={actionLoading}
          variant="ghost"
        />
      );
    }
    if (reqStatus === "pending" && reqDirection === "received") {
      return (
        <View style={{ gap: 10 }}>
          <PrimaryButton label="Accept Request" onPress={handleApprove} loading={actionLoading} />
          <PrimaryButton
            label="Decline"
            onPress={async () => {
              await rejectRequest(uid, currentUser.uid);
              load();
            }}
            variant="ghost"
          />
        </View>
      );
    }
    return (
      <PrimaryButton
        label="Send Connection Request"
        onPress={handleSendRequest}
        loading={actionLoading}
      />
    );
  };

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  if (!profile) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.mutedForeground }}>User not found</Text>
      </View>
    );
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Back */}
      <TouchableOpacity
        style={[styles.backBtn, { top: topPad + 8 }]}
        onPress={() => router.back()}
      >
        <Feather name="arrow-left" size={22} color={colors.foreground} />
      </TouchableOpacity>

      <View style={[styles.hero, { paddingTop: topPad + 56, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <Avatar uri={profile.photoURL} name={profile.displayName} size={88} />
        <Text style={[styles.name, { color: colors.foreground }]}>{profile.displayName}</Text>
        <Text style={[styles.username, { color: colors.mutedForeground }]}>@{profile.username}</Text>
        {!!profile.profession && (
          <View style={[styles.profTag, { backgroundColor: colors.primary + "18" }]}>
            <Text style={[styles.profText, { color: colors.primary }]}>{profile.profession}</Text>
          </View>
        )}
      </View>

      <View style={styles.body}>
        {/* Privacy badge */}
        <View style={[styles.privacyRow, { backgroundColor: colors.success + "12", borderColor: colors.success + "25" }]}>
          <Feather name="shield" size={14} color={colors.success} />
          <Text style={[styles.privacyText, { color: colors.success }]}>
            Contact info stays private until you both connect
          </Text>
        </View>

        {!!profile.bio && (
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.cardLabel, { color: colors.mutedForeground }]}>About</Text>
            <Text style={[styles.cardText, { color: colors.foreground }]}>{profile.bio}</Text>
          </View>
        )}

        {profile.tags?.length > 0 && (
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.cardLabel, { color: colors.mutedForeground }]}>Interests</Text>
            <View style={styles.tagsRow}>
              {profile.tags.map((t) => (
                <View key={t} style={[styles.tag, { backgroundColor: colors.secondary }]}>
                  <Text style={[styles.tagText, { color: colors.primary }]}>{t}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {!!profile.country && (
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.cardLabel, { color: colors.mutedForeground }]}>Location</Text>
            <View style={styles.row}>
              <Feather name="map-pin" size={14} color={colors.mutedForeground} />
              <Text style={[styles.cardText, { color: colors.foreground }]}>{profile.country}</Text>
            </View>
          </View>
        )}

        {renderAction()}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  backBtn: { position: "absolute", left: 16, zIndex: 10, padding: 8 },
  hero: {
    alignItems: "center",
    paddingBottom: 24,
    borderBottomWidth: 1,
    gap: 8,
  },
  name: { fontSize: 22, fontFamily: "Inter_700Bold" },
  username: { fontSize: 14, fontFamily: "Inter_400Regular" },
  profTag: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20 },
  profText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  body: { padding: 20, gap: 14 },
  privacyRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    gap: 8,
  },
  privacyText: { fontSize: 12, fontFamily: "Inter_500Medium", flex: 1 },
  card: { padding: 16, borderRadius: 14, borderWidth: 1, gap: 8 },
  cardLabel: { fontSize: 12, fontFamily: "Inter_600SemiBold", textTransform: "uppercase", letterSpacing: 0.5 },
  cardText: { fontSize: 15, fontFamily: "Inter_400Regular", lineHeight: 22 },
  tagsRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  tag: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 },
  tagText: { fontSize: 12, fontFamily: "Inter_500Medium" },
  row: { flexDirection: "row", alignItems: "center", gap: 6 },
});
