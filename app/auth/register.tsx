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
import * as ImagePicker from "expo-image-picker";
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

  const selectImage = async () => {
    // Request permissions
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permission needed",
        "Sorry, we need camera roll permissions to upload an image!"
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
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
    onError: (error: any) => {
      console.log("Registration failed", error.message);
      console.log("Registration error details:", {
        status: error.response?.status,
        data: error.response?.data,
        message: error.message,
      });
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
                onPress={selectImage}
              >
                <Text style={styles.secondaryButtonText}>Change Image</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              style={[styles.button, { marginBottom: 12 }]}
              onPress={selectImage}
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
                {(registerError as any).response?.status === 401
                  ? "Invalid credentials. Please check your username and password."
                  : (registerError as any).response?.status === 500
                  ? (registerError as any).response?.data?.error?.includes(
                      "duplicate"
                    )
                    ? "This username is already taken. Please choose a different username."
                    : (registerError as any).response?.data?.error ||
                      (registerError as any).response?.data?.message ||
                      "Registration failed. Please try again."
                  : (registerError as any).response?.data?.error ||
                    (registerError as any).response?.data?.message ||
                    (registerError.message?.includes("not available")
                      ? "Backend server is not available. Please check if the API is running."
                      : registerError.message) ||
                    "Registration failed. Please try again."}
              </Text>
              {(registerError as any).response?.status === 404 && (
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
              (isRegisterPending ||
                !userInfo.username ||
                !userInfo.password) && { opacity: 0.6 },
            ]}
            onPress={() => registerMutation()}
            disabled={
              isRegisterPending || !userInfo.username || !userInfo.password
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
