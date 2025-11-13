import {
  View,
  Text,
  FlatList,
  RefreshControl,
  TouchableOpacity,
} from "react-native";
import { useAuth } from "../../hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import transactionsApi from "../../api/transactions";
import { styles } from "../../constants/styles";

export default function Home() {
  const { user } = useAuth();

  const {
    data: transactions,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["transactions"],
    queryFn: transactionsApi.getTransactions,
  });

  const balance =
    Array.isArray(transactions) && transactions.length > 0
      ? transactions.reduce((sum: number, t: any) => sum + (t.amount || 0), 0)
      : 0;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        Welcome{user?.name ? `, ${user.name}` : ""}
      </Text>

      {/* Balance Card */}
      <View style={[styles.card, { marginBottom: 16 }]}>
        <Text style={[styles.label, { marginBottom: 8 }]}>Balance</Text>
        <Text
          style={[
            styles.title,
            {
              color: balance >= 0 ? "#3CCF4E" : "#FF4E4E",
              marginBottom: 0,
            },
          ]}
        >
          ${balance.toFixed(2)}
        </Text>
      </View>

      {/* Transactions List */}
      <Text style={[styles.subtitle, { marginTop: 8, marginBottom: 12 }]}>
        Recent Transactions
      </Text>
      {isLoading ? (
        <View style={styles.centered}>
          <Text style={styles.subtitle}>Loading transactions...</Text>
        </View>
      ) : error ? (
        <View style={styles.card}>
          <Text style={styles.errorText}>
            {error.message?.includes("not available")
              ? "Backend server is not available. Please check if the API is running."
              : (error as any).response?.data?.message ||
                error.message ||
                "Error loading transactions. Pull to refresh."}
          </Text>
          <TouchableOpacity
            style={[styles.button, { marginTop: 12 }]}
            onPress={() => refetch()}
          >
            <Text style={styles.buttonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : Array.isArray(transactions) && transactions.length > 0 ? (
        <FlatList
          data={transactions.slice(0, 10)}
          keyExtractor={(item, index) =>
            item.id?.toString() || index.toString()
          }
          renderItem={({ item }) => (
            <View style={styles.transactionRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.listItemText}>
                  {item.description || item.type || "Transaction"}
                </Text>
                {item.createdAt && (
                  <Text style={[styles.label, { fontSize: 12, opacity: 0.6 }]}>
                    {new Date(item.createdAt).toLocaleDateString()}
                  </Text>
                )}
              </View>
              <Text
                style={[
                  styles.transactionAmount,
                  item.amount >= 0 ? styles.greenText : styles.redText,
                ]}
              >
                {item.amount >= 0 ? "+" : ""}$
                {item.amount?.toFixed(2) || "0.00"}
              </Text>
            </View>
          )}
          refreshControl={
            <RefreshControl refreshing={isLoading} onRefresh={refetch} />
          }
          ListEmptyComponent={
            <View style={styles.card}>
              <Text style={styles.subtitle}>No transactions yet</Text>
            </View>
          }
        />
      ) : (
        <View style={styles.card}>
          <Text style={styles.subtitle}>No transactions yet</Text>
        </View>
      )}
    </View>
  );
}
