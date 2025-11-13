import { useAuth } from "../../hooks/useAuth";
import { View, Text, TouchableOpacity, Alert } from "react-native";
import { useRouter } from "expo-router";
import { styles } from "../../constants/styles";

export default function Profile() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          await logout();
          router.replace("/auth/login");
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.centered}>
        <View style={styles.avatar}>
          <Text style={{ fontSize: 28, color: "#4A6CF7", fontWeight: "600" }}>
            {user?.name?.charAt(0)?.toUpperCase() || "U"}
          </Text>
        </View>
        <Text style={styles.title}>Profile</Text>
        <View style={styles.card}>
          <Text style={styles.label}>Name</Text>
          <Text style={[styles.subtitle, { marginBottom: 16 }]}>
            {user?.name || "N/A"}
          </Text>
          <Text style={styles.label}>Email</Text>
          <Text style={styles.subtitle}>{user?.email || "N/A"}</Text>
        </View>
        <TouchableOpacity style={styles.secondaryButton} onPress={handleLogout}>
          <Text style={styles.secondaryButtonText}>Logout</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
