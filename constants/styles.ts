import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F6FA",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },

  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },

  title: {
    fontSize: 28,
    fontWeight: "700",
    marginBottom: 16,
    color: "#1C1C1E",
  },

  subtitle: {
    fontSize: 18,
    fontWeight: "500",
    marginBottom: 12,
    color: "#1C1C1E",
  },

  card: {
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 14,
    marginVertical: 8,
    borderWidth: 1,
    borderColor: "#D1D1D6",
  },

  input: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: "#D1D1D6",
    marginBottom: 12,
    fontSize: 16,
  },

  button: {
    backgroundColor: "#4A6CF7",
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 10,
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },

  secondaryButton: {
    backgroundColor: "transparent",
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#4A6CF7",
    marginVertical: 10,
  },

  secondaryButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#4A6CF7",
  },

  avatar: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: "#EAF0FF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },

  transactionRow: {
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#D1D1D6",
    marginVertical: 6,
  },

  transactionAmount: {
    fontSize: 16,
    fontWeight: "600",
  },

  greenText: {
    color: "#3CCF4E",
  },

  redText: {
    color: "#FF4E4E",
  },

  listItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#EEEEEE",
  },

  listItemText: {
    fontSize: 16,
    color: "#1C1C1E",
  },

  searchContainer: {
    marginVertical: 12,
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
  },

  spaceBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  errorText: {
    color: "#FF4E4E",
    fontSize: 14,
    marginBottom: 8,
  },

  successText: {
    color: "#3CCF4E",
    fontSize: 14,
    marginBottom: 8,
  },

  label: {
    fontSize: 14,
    fontWeight: "500",
    marginBottom: 4,
    color: "#1C1C1E",
  },
});
