# Mini Bank - Complete Source Code

This file contains all the source code from the mini-bank project.

---

## 📁 API Files

### `api/index.ts`

```typescript
import axios from "axios";
import storage from "./storage";

const api = axios.create({
  baseURL: "https://react-bank-project.eapi.joincoded.com/mini-project/api",
  timeout: 10000, // 10 second timeout
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(async (config) => {
  const token = await storage.getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  // Don't override Content-Type for FormData - let axios set it automatically
  if (config.data instanceof FormData) {
    delete config.headers["Content-Type"];
  }
  return config;
});

// Add response interceptor for better error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      error.response?.data?.message === "ERROR" ||
      error.response?.status === 404
    ) {
      const isAuthEndpoint = error.config?.url?.includes("/auth/");
      if (isAuthEndpoint) {
        error.message =
          "Backend server is not available. The API appears to be down. Please check if the backend is deployed and running.";
      } else {
        error.message =
          "Backend server is not available. Please check if the API is running.";
      }
    } else if (!error.response) {
      error.message = "Network error. Please check your internet connection.";
    }
    return Promise.reject(error);
  }
);

export default api;
```

### `api/auth.ts`

```typescript
import api from "./index";

interface UserInfo {
  username: string;
  image: string;
  password: string;
}

export const login = async (userInfo: UserInfo) => {
  try {
    let response;
    try {
      response = await api.post("/api/auth/login", {
        username: userInfo.username,
        password: userInfo.password,
      });
    } catch (err: any) {
      if (err.response?.status === 404) {
        response = await api.post("/auth/login", {
          username: userInfo.username,
          password: userInfo.password,
        });
      } else {
        throw err;
      }
    }
    return response.data;
  } catch (error: any) {
    console.error("Login API Error:", {
      status: error.response?.status,
      statusText: error.response?.statusText,
      data: error.response?.data,
      url: error.config?.url,
      baseURL: error.config?.baseURL,
      fullURL: `${error.config?.baseURL}${error.config?.url}`,
    });
    throw error;
  }
};

export const register = async (userInfo: UserInfo) => {
  try {
    // Create FormData
    const formData = new FormData();
    formData.append("username", userInfo.username);
    formData.append("password", userInfo.password);

    if (userInfo.image) {
      const filename = userInfo.image.split("/").pop() || "image.jpg";
      const match = /\.(\w+)$/.exec(filename);
      const type = match ? `image/${match[1]}` : "image/jpeg";

      formData.append("image", {
        uri: userInfo.image,
        name: filename,
        type: type,
      } as any);
    }

    let response;
    try {
      response = await api.post("/api/auth/register", formData);
    } catch (err: any) {
      if (err.response?.status === 404) {
        // Try without /api prefix
        response = await api.post("/auth/register", formData);
      } else {
        throw err;
      }
    }
    return response.data;
  } catch (error: any) {
    console.error("Register API Error:", {
      status: error.response?.status,
      statusText: error.response?.statusText,
      data: error.response?.data,
      url: error.config?.url,
      baseURL: error.config?.baseURL,
      fullURL: `${error.config?.baseURL}${error.config?.url}`,
    });
    throw error;
  }
};

const getMe = async () => {
  try {
    // Try /api/auth/me first, fallback to /auth/me
    let response;
    try {
      response = await api.get("/api/auth/me");
    } catch (err: any) {
      if (err.response?.status === 404) {
        response = await api.get("/auth/me");
      } else {
        throw err;
      }
    }
    return response.data;
  } catch (error: any) {
    console.error("GetMe API Error:", error.response?.data || error.message);
    throw error;
  }
};

const getUser = async (userId: string) => {
  const response = await api.get(`/auth/users/${userId}`);
  return response.data;
};

export default { login, register, getMe, getUser };
```

### `api/storage.ts`

```typescript
import { setItemAsync, getItemAsync, deleteItemAsync } from "expo-secure-store";

const storeToken = async (token: string) => {
  try {
    await setItemAsync("token", token);
  } catch (error) {
    console.error("Error storing token:", error);
  }
};

const getToken = async () => {
  try {
    return await getItemAsync("token");
  } catch (error) {
    console.error("Error getting token:", error);
  }
};

const deleteToken = async () => {
  try {
    await deleteItemAsync("token");
  } catch (error) {
    console.error("Error deleting token:", error);
  }
};

export default { storeToken, getToken, deleteToken };
```

### `api/transactions.ts`

```typescript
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
```

### `api/transaction/index.tsx`

```typescript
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
```

### `api/transaction/filters.tsx`

```typescript

```

---

## 📁 App Files

### `app/_layout.tsx`

```typescript
import { Slot } from "expo-router";
import { AuthProvider } from "../context/AuthContext";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const queryClient = new QueryClient();

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Slot />
      </AuthProvider>
    </QueryClientProvider>
  );
}
```

### `app/index.tsx`

```typescript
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
```

### `app/(tabs)/_layout.tsx`

```typescript
import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: true,
        tabBarActiveTintColor: "#007AFF",
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: "Home",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="deposit"
        options={{
          title: "Deposit",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="add-circle" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="withdraw"
        options={{
          title: "Withdraw",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="remove-circle" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="transfer"
        options={{
          title: "Transfer",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="swap-horizontal" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
```

### `app/(tabs)/home.tsx`

```typescript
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
```

### `app/(tabs)/deposit.tsx`

```typescript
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
```

### `app/(tabs)/withdraw.tsx`

```typescript
import { useState } from "react";
import { View, TextInput, Text, TouchableOpacity, Alert } from "react-native";
import transactionsApi from "../../api/transactions";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { styles } from "../../constants/styles";

export default function Withdraw() {
  const [amount, setAmount] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const queryClient = useQueryClient();

  const { mutate, error, isPending } = useMutation({
    mutationFn: () => transactionsApi.withdraw(Number(amount)),
    onSuccess: () => {
      const withdrawnAmount = Number(amount);
      setAmount("");
      setSuccessMessage(`Successfully withdrew $${withdrawnAmount.toFixed(2)}`);
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
      setTimeout(() => setSuccessMessage(""), 3000);
    },
    onError: () => {
      setSuccessMessage("");
    },
  });

  const handleWithdraw = () => {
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
      <Text style={styles.title}>Withdraw</Text>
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
          onPress={handleWithdraw}
          disabled={isPending || !amount}
        >
          <Text style={styles.buttonText}>
            {isPending ? "Processing..." : "Withdraw"}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
```

### `app/(tabs)/transfer.tsx`

```typescript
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
```

### `app/(tabs)/profile.tsx`

```typescript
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
```

### `app/auth/login.tsx`

```typescript
import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity } from "react-native";
import { useMutation } from "@tanstack/react-query";
import { useAuth } from "../../hooks/useAuth";
import { useRouter } from "expo-router";
import { styles } from "../../constants/styles";

export default function Login() {
  const [userInfo, setUserInfo] = useState({
    username: "",
    image: "",
    password: "",
  });

  const { login } = useAuth();
  const router = useRouter();

  const {
    mutate: loginMutation,
    isPending: isLoginPending,
    error: loginError,
  } = useMutation({
    mutationFn: () =>
      login({
        username: userInfo.username,
        password: userInfo.password,
      }),
    onSuccess: () => {
      router.replace("/(tabs)/home");
    },
    onError: (error) => {
      console.log("Login failed", error.message);
    },
  });

  return (
    <View style={styles.container}>
      <View style={styles.centered}>
        <Text style={styles.title}>Login</Text>
        <View style={styles.card}>
          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your email"
            keyboardType="email-address"
            autoCapitalize="none"
            value={userInfo.email}
            onChangeText={(text) => setUserInfo({ ...userInfo, email: text })}
          />
          <Text style={styles.label}>Password</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your password"
            secureTextEntry={true}
            value={userInfo.password}
            onChangeText={(text) =>
              setUserInfo({ ...userInfo, password: text })
            }
          />
          {loginError && (
            <View style={styles.card}>
              <Text style={styles.errorText}>
                {(loginError as any).response?.data?.message ||
                  (loginError.message?.includes("not available")
                    ? "Backend server is not available. Please check if the API is running."
                    : loginError.message) ||
                  "Login failed. Please check your credentials and try again."}
              </Text>
              {(loginError as any).response?.status === 404 && (
                <Text
                  style={[styles.errorText, { fontSize: 12, marginTop: 4 }]}
                >
                  The API endpoint was not found. Please verify the backend URL
                  is correct.
                </Text>
              )}
            </View>
          )}
          <TouchableOpacity
            style={[
              styles.button,
              (isLoginPending || !userInfo.email || !userInfo.password) && {
                opacity: 0.6,
              },
            ]}
            onPress={() => loginMutation()}
            disabled={isLoginPending || !userInfo.email || !userInfo.password}
          >
            <Text style={styles.buttonText}>
              {isLoginPending ? "Logging in..." : "Login"}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={() => router.push("/auth/register")}
          >
            <Text style={styles.secondaryButtonText}>Register</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}
```

### `app/auth/register.tsx`

```typescript
import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  Alert,
} from "react-native";
import * as pickImage from "expo-image-picker";
import { useMutation } from "@tanstack/react-query";
import { useAuth } from "../../hooks/useAuth";
import { useRouter } from "expo-router";
import { styles } from "../../constants/styles";

export default function Register() {
  const [userInfo, setUserInfo] = useState({
    username: "",
    image: null as string | null,
    password: "",
  });

  const { register } = useAuth();
  const router = useRouter();

  const pickImage = async () => {
    // Request permissions
    const { status } = await pickImage.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permission needed",
        "Sorry, we need camera roll permissions to upload an image!"
      );
      return;
    }

    const result = await pickImage.launchImageLibrary({
      mediaTypes: pickImage.MediaType.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setUserInfo({ ...userInfo, image: result.assets[0].uri });
    }
  };

  const {
    mutate: registerMutation,
    isPending: isRegisterPending,
    error: registerError,
  } = useMutation({
    mutationFn: () =>
      register({
        username: userInfo.username,
        image: userInfo.image || "",
        password: userInfo.password,
      }),
    onSuccess: () => {
      router.replace("/(tabs)/home");
    },
    onError: (error) => {
      console.log("Registration failed", error.message);
    },
  });

  return (
    <ScrollView style={styles.container}>
      <View style={styles.centered}>
        <Text style={styles.title}>Register</Text>
        <View style={styles.card}>
          <Text style={styles.label}>Username</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your username"
            value={userInfo.username}
            onChangeText={(text) =>
              setUserInfo({ ...userInfo, username: text })
            }
          />

          <Text style={styles.label}>Profile Image</Text>
          {userInfo.image ? (
            <View style={{ alignItems: "center", marginVertical: 12 }}>
              <Image
                source={{ uri: userInfo.image }}
                style={{
                  width: 100,
                  height: 100,
                  borderRadius: 50,
                  marginBottom: 12,
                }}
              />
              <TouchableOpacity
                style={styles.secondaryButton}
                onPress={pickImage}
              >
                <Text style={styles.secondaryButtonText}>Change Image</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              style={[styles.button, { marginBottom: 12 }]}
              onPress={pickImage}
            >
              <Text style={styles.buttonText}>Pick an Image</Text>
            </TouchableOpacity>
          )}

          <Text style={styles.label}>Password</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your password"
            secureTextEntry={true}
            value={userInfo.password}
            onChangeText={(text) =>
              setUserInfo({ ...userInfo, password: text })
            }
          />
          {registerError && (
            <View style={styles.card}>
              <Text style={styles.errorText}>
                {(registerError as any).response?.data?.message ||
                  (registerError.message?.includes("not available")
                    ? "Backend server is not available. Please check if the API is running."
                    : registerError.message) ||
                  "Registration failed. Please try again."}
              </Text>
              {(registerError as any).response?.status === 404 && (
                <Text style={styles.errorText}>
                  The API endpoint was not found. Please verify the backend URL
                  is correct.
                </Text>
              )}
            </View>
          )}
          <TouchableOpacity
            style={[
              styles.button,
              (isRegisterPending ||
                !userInfo.username ||
                !userInfo.image ||
                !userInfo.password) && { opacity: 0.6 },
            ]}
            onPress={() => registerMutation()}
            disabled={
              isRegisterPending ||
              !userInfo.username ||
              !userInfo.image ||
              !userInfo.password
            }
          >
            <Text style={styles.buttonText}>
              {isRegisterPending ? "Registering..." : "Register"}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={() => router.push("/auth/login")}
          >
            <Text style={styles.secondaryButtonText}>Login</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}
```

### `app/users.tsx`

```typescript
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
```

---

## 📁 Components

### `components/Input.tsx`

```typescript

```

### `components/transactionCard.tsx`

```typescript

```

### `components/UserCard.tsx`

```typescript

```

---

## 📁 Context

### `context/AuthContext.tsx`

```typescript
import { createContext, useContext, useState, useEffect } from "react";
import { login, register } from "../api/auth";
import authApi from "../api/auth";
import storage from "../api/storage";

interface UserInfo {
  username: string;
  image: string;
  password: string;
}

interface AuthContextType {
  user: any;
  isLoading: boolean;
  error: string | null;
  login: (userInfo: UserInfo) => Promise<any>;
  register: (userInfo: UserInfo) => Promise<any>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isLoading: true,
  error: null,
  login: async (userInfo: UserInfo) => {},
  register: async (userInfo: UserInfo) => {},
  logout: async () => {},
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loginUser = async (userInfo: UserInfo) => {
    try {
      setError(null);
      const response = await login(userInfo);
      await storage.storeToken(response.token);
      const userProfile = await authApi.getMe();
      setUser(userProfile);
      return userProfile;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Login failed";
      setError(errorMessage);
      throw err;
    }
  };

  const registerUser = async (userInfo: UserInfo) => {
    try {
      setError(null);
      const response = await register(userInfo);
      await storage.storeToken(response.token);
      const userProfile = await authApi.getMe();
      setUser(userProfile);
      return userProfile;
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Registration failed";
      setError(errorMessage);
      throw err;
    }
  };

  const logoutUser = async () => {
    await storage.deleteToken();
    setUser(null);
  };

  useEffect(() => {
    const loadUser = async () => {
      try {
        const token = await storage.getToken();
        if (token) {
          const profile = await authApi.getMe();
          setUser(profile);
        }
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Failed to load user";
        setError(errorMessage);
      } finally {
        setIsLoading(false);
      }
    };
    loadUser();
  }, []);

  const value = {
    user,
    isLoading,
    error,
    login: loginUser,
    register: registerUser,
    logout: logoutUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
```

---

## 📁 Hooks

### `hooks/useAuth.ts`

```typescript
export { useAuth } from "../context/AuthContext";
```

---

## 📁 Constants

### `constants/styles.ts`

```typescript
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
```

---

## 📁 Root Files

### `index.ts`

```typescript
import "expo-router/entry";
```

### `App.tsx`

```typescript
import { StatusBar } from "expo-status-bar";
import { StyleSheet, Text, View } from "react-native";

export default function App() {
  return (
    <View style={styles.container}>
      <Text>Open up App.tsx to start working on your app!</Text>
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
});
```

### `package.json`

```json
{
  "name": "mini-bank",
  "version": "1.0.0",
  "main": "index.ts",
  "scripts": {
    "start": "expo start",
    "android": "expo start --android",
    "ios": "expo start --ios",
    "web": "expo start --web"
  },
  "dependencies": {
    "@expo/vector-icons": "^15.0.3",
    "@react-navigation/native": "^7.1.19",
    "@tanstack/react-query": "^5.90.7",
    "axios": "^1.13.2",
    "expo": "~54.0.23",
    "expo-constants": "^18.0.10",
    "expo-image-picker": "^17.0.8",
    "expo-linking": "^8.0.8",
    "expo-router": "^6.0.14",
    "expo-secure-store": "~15.0.7",
    "expo-status-bar": "~3.0.8",
    "react": "19.1.0",
    "react-native": "0.81.5",
    "react-native-safe-area-context": "^5.6.2",
    "react-native-screens": "^4.18.0"
  },
  "devDependencies": {
    "@types/react": "~19.1.0",
    "babel-preset-expo": "^54.0.7",
    "typescript": "~5.9.2"
  },
  "private": true
}
```

---

## 📝 Notes

- Some component files (`Input.tsx`, `transactionCard.tsx`, `UserCard.tsx`) and `filters.tsx` are empty
- The login component references `userInfo.email` but the state uses `username` - this may need to be fixed
- All code is organized by directory structure for easy navigation
