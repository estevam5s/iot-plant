import { Tabs, usePathname } from "expo-router";
import { Home, Leaf, Calendar, Settings } from "lucide-react-native";
import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, typography, spacing } from "@/constants/theme";
import { useAuth } from "@/contexts/AuthContext";

function CustomHeader() {
  const { user } = useAuth();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Bom dia';
    if (hour < 18) return 'Boa tarde';
    return 'Boa noite';
  };

  const getRouteName = () => {
    if (pathname === '/') return 'Início';
    if (pathname.includes('plants')) return 'Plantas';
    if (pathname.includes('schedules')) return 'Agendamentos';
    if (pathname.includes('settings')) return 'Configurações';
    return '';
  };

  return (
    <View style={[styles.headerContainer, { paddingTop: insets.top + spacing.md }]}>
      <View>
        <Text style={styles.greeting}>{getGreeting()}, {user?.name || 'Usuário'}!</Text>
        <Text style={styles.routeName}>{getRouteName()}</Text>
      </View>
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary[600],
        tabBarInactiveTintColor: colors.neutral[400],
        headerShown: true,
        header: () => <CustomHeader />,
        tabBarStyle: {
          backgroundColor: colors.white,
          borderTopColor: colors.border,
          borderTopWidth: 1,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Início",
          tabBarIcon: ({ color, size }) => <Home color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="plants"
        options={{
          title: "Plantas",
          tabBarIcon: ({ color, size }) => <Leaf color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="schedules"
        options={{
          title: "Agendamentos",
          tabBarIcon: ({ color, size }) => <Calendar color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: "Configurações",
          tabBarIcon: ({ color, size }) => <Settings color={color} size={size} />,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  headerContainer: {
    backgroundColor: colors.white,
    paddingTop: spacing.xl,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  greeting: {
    ...typography.bodySmall,
    color: colors.text.secondary,
  },
  routeName: {
    ...typography.h3,
    color: colors.text.primary,
    marginTop: spacing.xs / 2,
  },
});
