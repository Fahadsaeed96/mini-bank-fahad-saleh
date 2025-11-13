import api from "./index";

export interface UserInfo {
  username: string;
  password: string;
  image?: string;
}

export const login = async (userInfo: UserInfo) => {
  const { data } = await api.post("/auth/login", userInfo);
  return data;
};

export const register = async (userInfo: UserInfo) => {
  // Always use FormData for registration (API expects FormData format)
  const formData = new FormData();
  formData.append("username", userInfo.username);
  formData.append("password", userInfo.password);

  // Only append image if it's provided and not empty
  if (userInfo.image && userInfo.image.trim() !== "") {
    const filename = userInfo.image.split("/").pop() || "image.jpg";
    const match = /\.(\w+)$/.exec(filename);
    const type = match ? `image/${match[1]}` : "image/jpeg";

    formData.append("image", {
      uri: userInfo.image,
      name: filename,
      type: type,
    } as any);
  }

  const { data } = await api.post("/auth/register", formData);
  return data;
};

export const profile = async () => {
  const { data } = await api.get("/auth/me");
  return data;
};

export const getMe = async () => {
  const { data } = await api.get("/auth/me");
  return data;
};

export const getUser = async (userId: string) => {
  const { data } = await api.get(`/auth/users/${userId}`);
  return data;
};

export default { login, register, profile, getMe, getUser };
