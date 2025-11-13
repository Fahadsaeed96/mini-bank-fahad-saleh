import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

export default function TabsLayout() {
  return (
    <Tabs>
      <Tabs.Screen
        name="home"
        options={{
          title: "Home" as string,
          tabBarIcon: (props: any) => {
            const iconSize: number =
              typeof props.size === "number" ? props.size : 24;
            const iconColor: string =
              typeof props.color === "string" ? props.color : "#007AFF";
            return <Ionicons name="home" size={iconSize} color={iconColor} />;
          },
        }}
      />
      <Tabs.Screen
        name="deposit"
        options={{
          title: "Deposit" as string,
          tabBarIcon: (props: any) => {
            const iconSize: number =
              typeof props.size === "number" ? props.size : 24;
            const iconColor: string =
              typeof props.color === "string" ? props.color : "#007AFF";
            return (
              <Ionicons name="add-circle" size={iconSize} color={iconColor} />
            );
          },
        }}
      />
      <Tabs.Screen
        name="withdraw"
        options={{
          title: "Withdraw" as string,
          tabBarIcon: (props: any) => {
            const iconSize: number =
              typeof props.size === "number" ? props.size : 24;
            const iconColor: string =
              typeof props.color === "string" ? props.color : "#007AFF";
            return (
              <Ionicons
                name="remove-circle"
                size={iconSize}
                color={iconColor}
              />
            );
          },
        }}
      />
      <Tabs.Screen
        name="transfer"
        options={{
          title: "Transfer" as string,
          tabBarIcon: (props: any) => {
            const iconSize: number =
              typeof props.size === "number" ? props.size : 24;
            const iconColor: string =
              typeof props.color === "string" ? props.color : "#007AFF";
            return (
              <Ionicons
                name="swap-horizontal"
                size={iconSize}
                color={iconColor}
              />
            );
          },
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile" as string,
          tabBarIcon: (props: any) => {
            const iconSize: number =
              typeof props.size === "number" ? props.size : 24;
            const iconColor: string =
              typeof props.color === "string" ? props.color : "#007AFF";
            return <Ionicons name="person" size={iconSize} color={iconColor} />;
          },
        }}
      />
    </Tabs>
  );
}
