import { useState } from "react";
import { View, TextInput, Text, TouchableOpacity, Alert } from "react-native";
import transactionsApi from "../../api/transactions";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { styles } from "../../constants/styles";

export default function Deposit() {
  const [amount, setAmount] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const queryClient = useQueryClient();

  const { mutate, error, isPending } = useMutation({
    mutationFn: () => transactionsApi.deposit(Number(amount)),
    onSuccess: () => {
      const depositedAmount = Number(amount);
      setAmount("");
      setSuccessMessage(
        `Successfully deposited $${depositedAmount.toFixed(2)}`
      );
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      setTimeout(() => setSuccessMessage(""), 3000);
    },
    onError: () => {
      setSuccessMessage("");
    },
  });

  const handleDeposit = () => {
    const numAmount = Number(amount);
    if (!amount || isNaN(numAmount) || numAmount <= 0) {
      Alert.alert(
        "Invalid Amount",
        "Please enter a valid amount greater than 0"
      );
      return;
    }
    mutate();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Deposit</Text>
      <View style={styles.card}>
        <Text style={styles.label}>Amount</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter amount"
          keyboardType="decimal-pad"
          value={amount}
          onChangeText={(text) => {
            setAmount(text);
            setSuccessMessage("");
          }}
        />
        {successMessage ? (
          <Text style={[styles.label, styles.greenText, { marginBottom: 8 }]}>
            {successMessage}
          </Text>
        ) : null}
        {error && (
          <View style={styles.card}>
            <Text style={styles.errorText}>
              {(error as any).response?.data?.message ||
                error.message ||
                "Error: Invalid amount"}
            </Text>
            {(error as any).response?.status === 404 && (
              <Text style={[styles.errorText, { fontSize: 12, marginTop: 4 }]}>
                Backend server is not available. Please check if the API is
                running.
              </Text>
            )}
          </View>
        )}
        <TouchableOpacity
          style={[styles.button, (isPending || !amount) && { opacity: 0.6 }]}
          onPress={handleDeposit}
          disabled={isPending || !amount}
        >
          <Text style={styles.buttonText}>
            {isPending ? "Processing..." : "Deposit"}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
