import { useEffect } from "react";
import { View, Text, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { useAuth } from "../hooks/useAuth";
import { styles } from "../constants/styles";

export default function Index() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;

    if (user) {
      router.replace("/(tabs)/home");
    } else {
      router.replace("/auth/login");
    }
  }, [user, isLoading, router]);

  return (
    <View style={[styles.container, styles.centered]}>
      <ActivityIndicator size="large" color="#4A6CF7" />
      <Text style={[styles.subtitle, { marginTop: 16 }]}>Loading...</Text>
    </View>
  );
}
