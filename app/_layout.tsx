import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import React, { useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { PlantProvider } from "@/contexts/PlantContext";
import { notificationService } from "@/services/notification.service";

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient();

function RootLayoutNav() {
  const { initialized, isAuthenticated } = useAuth();

  useEffect(() => {
    if (initialized) {
      SplashScreen.hideAsync();
    }
  }, [initialized]);

  useEffect(() => {
    notificationService.requestPermissions();
  }, []);

  if (!initialized) {
    return null;
  }

  return (
    <Stack screenOptions={{ headerBackTitle: "Voltar" }}>
      {!isAuthenticated ? (
        <>
          <Stack.Screen name="auth/login" options={{ headerShown: false }} />
          <Stack.Screen name="auth/signup" options={{ headerShown: false }} />
          <Stack.Screen name="auth/forgot-password" options={{ headerShown: false }} />
        </>
      ) : (
        <>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="plants/[id]" options={{ title: "Detalhes da Planta" }} />
          <Stack.Screen name="plants/add" options={{ title: "Adicionar Planta" }} />
          <Stack.Screen name="schedules/add" options={{ title: "Novo Agendamento" }} />
        </>
      )}
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <AuthProvider>
          <PlantProvider>
            <RootLayoutNav />
          </PlantProvider>
        </AuthProvider>
      </GestureHandlerRootView>
    </QueryClientProvider>
  );
}
