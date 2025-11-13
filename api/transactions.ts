import api from "./index";

const getTransactions = async () => {
  const response = await api.get("/transactions");
  return response.data;
};

const deposit = async (amount: number) => {
  const response = await api.post("/transactions/deposit", { amount });
  return response.data;
};

const transfer = async (amount: number, recipientId: string) => {
  const response = await api.post("/transactions/transfer", {
    amount,
    recipientId,
  });
  return response.data;
};

const withdraw = async (amount: number) => {
  const response = await api.post("/transactions/withdraw", { amount });
  return response.data;
};

export default { getTransactions, deposit, transfer, withdraw };
