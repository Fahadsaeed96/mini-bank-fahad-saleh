import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, Alert } from "react-native";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { styles } from "../../constants/styles";
import authApi from "../../api/auth";
import { UserInfo } from "../../api/auth";
import storage from "../../api/storage";

export default function Login() {
  const router = useRouter();
  const [userInfo, setUserInfo] = useState<UserInfo>({
    username: "",
    password: "",
  });

  const { mutate, isPending, error } = useMutation({
    mutationFn: () => authApi.login(userInfo),
    onSuccess: async (data) => {
      if (data?.token) {
        await storage.storeToken(data.token);
        router.replace("/(tabs)/home");
      } else {
        Alert.alert("Login failed", data?.message || "Invalid credentials");
      }
    },
    onError: (error: any) => {
      console.log("Login failed", error.message);
      const errorMessage =
        error.response?.status === 401
          ? "Invalid username or password. Please check your credentials."
          : error.response?.data?.message ||
            error.message ||
            "Please check your credentials and try again.";
      Alert.alert("Login failed", errorMessage);
    },
  });

  return (
    <View style={styles.container}>
      <View style={styles.centered}>
        <Text style={styles.title}>Login</Text>
        <View style={styles.card}>
          <Text style={styles.label}>Username</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your username"
            autoCapitalize="none"
            value={userInfo.username}
            onChangeText={(text) =>
              setUserInfo({ ...userInfo, username: text })
            }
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
          {error && (
            <View style={styles.card}>
              <Text style={styles.errorText}>
                {(error as any).response?.status === 401
                  ? "Invalid username or password. Please check your credentials and try again."
                  : (error as any).response?.data?.message ||
                    (error.message?.includes("not available")
                      ? "Backend server is not available. Please check if the API is running."
                      : error.message) ||
                    "Login failed. Please check your credentials and try again."}
              </Text>
              {(error as any).response?.status === 404 && (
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
              (isPending || !userInfo.username || !userInfo.password) && {
                opacity: 0.6,
              },
            ]}
            onPress={() => mutate()}
            disabled={isPending || !userInfo.username || !userInfo.password}
          >
            <Text style={styles.buttonText}>
              {isPending ? "Logging in..." : "Login"}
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
