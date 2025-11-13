import authApi from "../api/auth";
import { useQuery } from "@tanstack/react-query";
import { FlatList, View, Text } from "react-native";
import { styles } from "../constants/styles";

export default function Users() {
  const { data, isLoading } = useQuery({
    queryKey: ["users"],
    queryFn: authApi.getMe,
  });

  if (isLoading)
    return (
      <View style={[styles.container, styles.centered]}>
        <Text style={styles.subtitle}>Loading...</Text>
      </View>
    );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Users</Text>
      <FlatList
        data={Array.isArray(data) ? data : []}
        renderItem={({ item }) => (
          <View style={styles.listItem}>
            <Text style={styles.listItemText}>
              {item.username || item.name || item.email || "Unknown"}
            </Text>
          </View>
        )}
        keyExtractor={(item, index) => item.id || index.toString()}
      />
    </View>
  );
}
