import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
  Platform,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { useAuth } from "@/context/AuthContext";
import {
  getIncomingRequests,
  getSentRequests,
  approveRequest,
  rejectRequest,
  cancelRequest,
  ContactRequest,
} from "@/services/requestService";
import { getUserProfile } from "@/services/userService";
import { UserProfile } from "@/context/AuthContext";
import { Avatar } from "@/components/Avatar";

interface RequestItem {
  request: ContactRequest;
  user: UserProfile | null;
}

export default function RequestsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();

  const [incoming, setIncoming] = useState<RequestItem[]>([]);
  const [sent, setSent] = useState<RequestItem[]>([]);
  const [tab, setTab] = useState<"incoming" | "sent">("incoming");
  const [loading, setLoading] = useState(true);

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const loadRequests = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [inc, snt] = await Promise.all([
        getIncomingRequests(user.uid),
        getSentRequests(user.uid),
      ]);
      const [incWithUsers, sntWithUsers] = await Promise.all([
        Promise.all(
          inc.map(async (r) => ({
            request: r,
            user: await getUserProfile(r.fromUid),
          }))
        ),
        Promise.all(
          snt.map(async (r) => ({
            request: r,
            user: await getUserProfile(r.toUid),
          }))
        ),
      ]);
      setIncoming(incWithUsers);
      setSent(sntWithUsers);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, [user]);

  const handleApprove = async (req: ContactRequest) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await approveRequest(req.fromUid, req.toUid);
    await loadRequests();
  };

  const handleReject = async (req: ContactRequest) => {
    Alert.alert("Reject request?", "This will remove the request.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Reject",
        style: "destructive",
        onPress: async () => {
          await rejectRequest(req.fromUid, req.toUid);
          await loadRequests();
        },
      },
    ]);
  };

  const handleCancel = async (req: ContactRequest) => {
    Alert.alert("Cancel request?", "You can resend it later.", [
      { text: "Keep", style: "cancel" },
      {
        text: "Cancel Request",
        style: "destructive",
        onPress: async () => {
          await cancelRequest(req.fromUid, req.toUid);
          await loadRequests();
        },
      },
    ]);
  };

  const items = tab === "incoming" ? incoming : sent;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 16, borderBottomColor: colors.border, backgroundColor: colors.background }]}>
        <Text style={[styles.title, { color: colors.foreground }]}>Requests</Text>
        <View style={[styles.tabRow, { backgroundColor: colors.muted }]}>
          {(["incoming", "sent"] as const).map((t) => (
            <TouchableOpacity
              key={t}
              style={[
                styles.tabBtn,
                tab === t && { backgroundColor: colors.card },
              ]}
              onPress={() => setTab(t)}
            >
              <Text
                style={[
                  styles.tabText,
                  {
                    color: tab === t ? colors.primary : colors.mutedForeground,
                    fontFamily: tab === t ? "Inter_600SemiBold" : "Inter_400Regular",
                  },
                ]}
              >
                {t === "incoming" ? `Incoming (${incoming.length})` : `Sent (${sent.length})`}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.request.id}
          contentContainerStyle={styles.list}
          scrollEnabled={!!items.length}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Feather name="inbox" size={40} color={colors.mutedForeground} />
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                No {tab} requests
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <TouchableOpacity
                style={styles.cardLeft}
                onPress={() =>
                  item.user &&
                  router.push({ pathname: "/profile/[uid]", params: { uid: item.user.uid } })
                }
              >
                <Avatar
                  uri={item.user?.photoURL}
                  name={item.user?.displayName ?? "?"}
                  size={48}
                />
                <View style={styles.cardInfo}>
                  <Text style={[styles.cardName, { color: colors.foreground }]}>
                    {item.user?.displayName ?? "Unknown"}
                  </Text>
                  <Text style={[styles.cardSub, { color: colors.mutedForeground }]}>
                    @{item.user?.username ?? "…"}
                  </Text>
                  {item.user?.profession ? (
                    <Text style={[styles.cardSub, { color: colors.mutedForeground }]}>
                      {item.user.profession}
                    </Text>
                  ) : null}
                </View>
              </TouchableOpacity>

              {tab === "incoming" ? (
                <View style={styles.actionRow}>
                  <TouchableOpacity
                    style={[styles.actionBtn, { backgroundColor: colors.primary }]}
                    onPress={() => handleApprove(item.request)}
                  >
                    <Feather name="check" size={16} color="#fff" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.actionBtn, { backgroundColor: colors.muted }]}
                    onPress={() => handleReject(item.request)}
                  >
                    <Feather name="x" size={16} color={colors.destructive} />
                  </TouchableOpacity>
                </View>
              ) : (
                <TouchableOpacity onPress={() => handleCancel(item.request)}>
                  <Text style={[styles.cancelText, { color: colors.destructive }]}>Cancel</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    gap: 14,
  },
  title: { fontSize: 22, fontFamily: "Inter_700Bold" },
  tabRow: {
    flexDirection: "row",
    borderRadius: 12,
    padding: 3,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 8,
    alignItems: "center",
    borderRadius: 10,
  },
  tabText: { fontSize: 14 },
  list: { padding: 16, paddingBottom: 100 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  emptyBox: { alignItems: "center", paddingTop: 80, gap: 12 },
  emptyText: { fontSize: 15, fontFamily: "Inter_400Regular" },
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
  },
  cardLeft: { flexDirection: "row", alignItems: "center", flex: 1, gap: 12 },
  cardInfo: { flex: 1, gap: 2 },
  cardName: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  cardSub: { fontSize: 13, fontFamily: "Inter_400Regular" },
  actionRow: { flexDirection: "row", gap: 8 },
  actionBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelText: { fontSize: 13, fontFamily: "Inter_500Medium" },
});
