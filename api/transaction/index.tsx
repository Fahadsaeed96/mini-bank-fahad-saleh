import React from "react";
import { useQuery } from "@tanstack/react-query";
import transactionsApi from "../transactions";
import { View, Text, FlatList } from "react-native";
import { styles } from "../../constants/styles";

export default function Transactions() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["transactions"],
    queryFn: transactionsApi.getTransactions,
  });

  if (isLoading)
    return (
      <View style={[styles.container, styles.centered]}>
        <Text style={styles.subtitle}>Loading...</Text>
      </View>
    );
  if (error)
    return (
      <View style={[styles.container, styles.centered]}>
        <Text style={styles.errorText}>Error: {error.message}</Text>
      </View>
    );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Transactions</Text>
      <FlatList
        data={Array.isArray(data) ? data : []}
        keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
        renderItem={({ item }) => (
          <View style={styles.transactionRow}>
            <View>
              <Text style={styles.listItemText}>
                {item.description || "Transaction"}
              </Text>
            </View>
            <Text
              style={[
                styles.transactionAmount,
                item.amount >= 0 ? styles.greenText : styles.redText,
              ]}
            >
              {item.amount >= 0 ? "+" : ""}
              {item.amount}
            </Text>
          </View>
        )}
      />
    </View>
  );
}
