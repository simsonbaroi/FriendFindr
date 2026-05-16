import React from "react";
import { View, Text, StyleSheet, Image } from "react-native";
import { useColors } from "@/hooks/useColors";

interface AvatarProps {
  uri?: string;
  name: string;
  size?: number;
}

export function Avatar({ uri, name, size = 44 }: AvatarProps) {
  const colors = useColors();
  const initials = name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const styles = StyleSheet.create({
    container: {
      width: size,
      height: size,
      borderRadius: size / 2,
      backgroundColor: colors.primary + "22",
      borderWidth: 1.5,
      borderColor: colors.primary + "44",
      alignItems: "center",
      justifyContent: "center",
      overflow: "hidden",
    },
    image: {
      width: size,
      height: size,
      borderRadius: size / 2,
    },
    initials: {
      fontSize: size * 0.38,
      fontFamily: "Inter_600SemiBold",
      color: colors.primary,
    },
  });

  if (uri) {
    return (
      <View style={styles.container}>
        <Image source={{ uri }} style={styles.image} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.initials}>{initials || "?"}</Text>
    </View>
  );
}
