import { useState } from "react";
import transactionsApi from "../../api/transactions";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { View, TextInput, Text, TouchableOpacity, Alert } from "react-native";
import { styles } from "../../constants/styles";

export default function Transfer() {
  const [recipientId, setRecipientId] = useState("");
  const [amount, setAmount] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const queryClient = useQueryClient();

  const { mutate, error, isPending } = useMutation({
    mutationFn: () => transactionsApi.transfer(Number(amount), recipientId),
    onSuccess: () => {
      const transferredAmount = Number(amount);
      const recipient = recipientId;
      setRecipientId("");
      setAmount("");
      setSuccessMessage(
        `Successfully transferred $${transferredAmount.toFixed(
          2
        )} to ${recipient}`
      );
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      setTimeout(() => setSuccessMessage(""), 3000);
    },
    onError: () => {
      setSuccessMessage("");
    },
  });

  const handleTransfer = () => {
    const numAmount = Number(amount);
    if (!recipientId.trim()) {
      Alert.alert("Invalid Input", "Please enter a recipient ID");
      return;
    }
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
      <Text style={styles.title}>Transfer</Text>
      <View style={styles.card}>
        <Text style={styles.label}>Recipient ID</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter recipient ID"
          value={recipientId}
          onChangeText={(text) => {
            setRecipientId(text);
            setSuccessMessage("");
          }}
        />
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
                "Error while transferring funds."}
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
          style={[
            styles.button,
            (isPending || !amount || !recipientId) && { opacity: 0.6 },
          ]}
          onPress={handleTransfer}
          disabled={isPending || !amount || !recipientId}
        >
          <Text style={styles.buttonText}>
            {isPending ? "Processing..." : "Transfer"}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
