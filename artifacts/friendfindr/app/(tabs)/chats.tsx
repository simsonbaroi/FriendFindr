import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { useAuth } from "@/context/AuthContext";
import { subscribeToChats, Chat } from "@/services/chatService";
import { getUserProfile } from "@/services/userService";
import { UserProfile } from "@/context/AuthContext";
import { Avatar } from "@/components/Avatar";

interface ChatItem {
  chat: Chat;
  otherUser: UserProfile | null;
}

function formatTime(ts: any): string {
  if (!ts) return "";
  const date = ts.toDate ? ts.toDate() : new Date(ts);
  const now = new Date();
  const diffDays = Math.floor((now.getTime() - date.getTime()) / 86400000);
  if (diffDays === 0) {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  } else if (diffDays === 1) {
    return "Yesterday";
  }
  return date.toLocaleDateString([], { month: "short", day: "numeric" });
}

export default function ChatsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();

  const [chatItems, setChatItems] = useState<ChatItem[]>([]);
  const [loading, setLoading] = useState(true);

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  useEffect(() => {
    if (!user) return;
    const unsub = subscribeToChats(user.uid, async (chats) => {
      const items = await Promise.all(
        chats.map(async (chat) => {
          const otherUid = chat.participants.find((p) => p !== user.uid) ?? "";
          const otherUser = otherUid ? await getUserProfile(otherUid) : null;
          return { chat, otherUser };
        })
      );
      setChatItems(items);
      setLoading(false);
    });
    return unsub;
  }, [user]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          { paddingTop: topPad + 16, borderBottomColor: colors.border, backgroundColor: colors.background },
        ]}
      >
        <Text style={[styles.title, { color: colors.foreground }]}>Messages</Text>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={chatItems}
          keyExtractor={(item) => item.chat.id}
          contentContainerStyle={styles.list}
          scrollEnabled={!!chatItems.length}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Feather name="message-circle" size={44} color={colors.primary + "44"} />
              <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No messages yet</Text>
              <Text style={[styles.emptySub, { color: colors.mutedForeground }]}>
                Approve a connection request to start chatting
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.chatRow, { backgroundColor: colors.card, borderColor: colors.border }]}
              onPress={() =>
                router.push({ pathname: "/chat/[chatId]", params: { chatId: item.chat.id } })
              }
              activeOpacity={0.75}
            >
              <Avatar
                uri={item.otherUser?.photoURL}
                name={item.otherUser?.displayName ?? "?"}
                size={52}
              />
              <View style={styles.chatInfo}>
                <View style={styles.chatTopRow}>
                  <Text style={[styles.chatName, { color: colors.foreground }]} numberOfLines={1}>
                    {item.otherUser?.displayName ?? "Unknown"}
                  </Text>
                  <Text style={[styles.chatTime, { color: colors.mutedForeground }]}>
                    {formatTime(item.chat.lastMessageAt)}
                  </Text>
                </View>
                <Text style={[styles.lastMsg, { color: colors.mutedForeground }]} numberOfLines={1}>
                  {item.chat.lastMessage || "Say hello!"}
                </Text>
              </View>
            </TouchableOpacity>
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
  },
  title: { fontSize: 22, fontFamily: "Inter_700Bold" },
  list: { padding: 16, paddingBottom: 100 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  emptyBox: { alignItems: "center", paddingTop: 80, gap: 12, paddingHorizontal: 24 },
  emptyTitle: { fontSize: 18, fontFamily: "Inter_600SemiBold" },
  emptySub: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center" },
  chatRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
    gap: 12,
  },
  chatInfo: { flex: 1, gap: 4 },
  chatTopRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  chatName: { fontSize: 15, fontFamily: "Inter_600SemiBold", flex: 1 },
  chatTime: { fontSize: 12, fontFamily: "Inter_400Regular" },
  lastMsg: { fontSize: 13, fontFamily: "Inter_400Regular" },
});
