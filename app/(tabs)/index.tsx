import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { Wifi, WifiOff, Cloud, Sun, CloudRain, Thermometer, Play, Square } from 'lucide-react-native';
import { usePlants } from '@/contexts/PlantContext';
import { weatherService } from '@/services/weather.service';
import { WeatherForecast } from '@/types';
import { colors, spacing, borderRadius, typography, shadows } from '@/constants/theme';

export default function DashboardScreen() {
  const { deviceStatus, telemetry, mqttConnected, location, plants, startIrrigation, stopIrrigation } = usePlants();
  const [weather, setWeather] = useState<WeatherForecast | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadWeather();
  }, [location]);

  const loadWeather = async () => {
    if (!location) return;
    try {
      const data = await weatherService.getCurrentWeather(location.latitude, location.longitude);
      setWeather(data);
    } catch (error) {
      console.error('Failed to load weather:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadWeather();
    setRefreshing(false);
  };

  const handleStartIrrigation = () => {
    startIrrigation(undefined, 30);
  };

  const handleStopIrrigation = () => {
    stopIrrigation();
  };

  const getWeatherIcon = () => {
    if (!weather) return <Cloud size={32} color={colors.neutral[400]} />;
    if (weather.willRain) return <CloudRain size={32} color={colors.secondary[500]} />;
    return <Sun size={32} color={colors.warning} />;
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >

        <View style={styles.statusCard}>
          <View style={styles.statusHeader}>
            <Text style={styles.cardTitle}>Status do Dispositivo</Text>
            {mqttConnected ? (
              <View style={styles.statusBadge}>
                <Wifi size={16} color={colors.success} />
                <Text style={[styles.statusText, { color: colors.success }]}>Conectado</Text>
              </View>
            ) : (
              <View style={styles.statusBadge}>
                <WifiOff size={16} color={colors.error} />
                <Text style={[styles.statusText, { color: colors.error }]}>Desconectado</Text>
              </View>
            )}
          </View>

          <View style={styles.statusGrid}>
            <View style={styles.statusItem}>
              <Text style={styles.statusLabel}>Status</Text>
              <Text style={styles.statusValue}>
                {deviceStatus.currentStatus === 'idle' && 'Ocioso'}
                {deviceStatus.currentStatus === 'watering' && 'Irrigando'}
                {deviceStatus.currentStatus === 'error' && 'Erro'}
              </Text>
            </View>
            {telemetry?.soilMoisture !== undefined && (
              <View style={styles.statusItem}>
                <Text style={styles.statusLabel}>Umidade do Solo</Text>
                <Text style={styles.statusValue}>{telemetry.soilMoisture}%</Text>
              </View>
            )}
            {telemetry?.temperature !== undefined && (
              <View style={styles.statusItem}>
                <Text style={styles.statusLabel}>Temperatura</Text>
                <Text style={styles.statusValue}>{telemetry.temperature.toFixed(1)}°C</Text>
              </View>
            )}
          </View>

          {deviceStatus.currentStatus === 'idle' ? (
            <TouchableOpacity style={styles.actionButton} onPress={handleStartIrrigation} disabled={!mqttConnected}>
              <Play size={20} color={colors.white} />
              <Text style={styles.actionButtonText}>Iniciar Irrigação Manual</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={[styles.actionButton, styles.stopButton]} onPress={handleStopIrrigation} disabled={!mqttConnected}>
              <Square size={20} color={colors.white} />
              <Text style={styles.actionButtonText}>Parar Irrigação</Text>
            </TouchableOpacity>
          )}
        </View>

        {weather && (
          <View style={styles.weatherCard}>
            <View style={styles.weatherHeader}>
              {getWeatherIcon()}
              <View style={styles.weatherInfo}>
                <Text style={styles.weatherTemp}>{weather.temperature.toFixed(1)}°C</Text>
                <Text style={styles.weatherDesc}>{weather.description}</Text>
              </View>
            </View>
            <View style={styles.weatherDetails}>
              <View style={styles.weatherDetail}>
                <Thermometer size={16} color={colors.neutral[500]} />
                <Text style={styles.weatherDetailText}>Umidade: {weather.humidity}%</Text>
              </View>
              {weather.willRain && (
                <Text style={styles.rainAlert}>⚠️ Previsão de chuva</Text>
              )}
            </View>
          </View>
        )}

        <View style={styles.summaryCard}>
          <Text style={styles.cardTitle}>Resumo</Text>
          <View style={styles.summaryGrid}>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>{plants.length}</Text>
              <Text style={styles.summaryLabel}>Plantas</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryValue}>
                {plants.filter(p => p.lastWatered && 
                  (Date.now() - new Date(p.lastWatered).getTime()) < p.wateringFrequencyHours * 60 * 60 * 1000
                ).length}
              </Text>
              <Text style={styles.summaryLabel}>Irrigadas Hoje</Text>
            </View>
          </View>
        </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scrollContent: { padding: spacing.md },
  statusCard: { backgroundColor: colors.card, borderRadius: borderRadius.lg, padding: spacing.md, marginBottom: spacing.md, ...shadows.md },
  statusHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md },
  cardTitle: { ...typography.h4, color: colors.text.primary },
  statusBadge: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  statusText: { ...typography.bodySmall, fontWeight: '600' as const },
  statusGrid: { marginBottom: spacing.md },
  statusItem: { marginBottom: spacing.sm },
  statusLabel: { ...typography.caption, color: colors.text.secondary, marginBottom: spacing.xs },
  statusValue: { ...typography.h3, color: colors.text.primary },
  actionButton: { backgroundColor: colors.primary[600], borderRadius: borderRadius.md, padding: spacing.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  stopButton: { backgroundColor: colors.error },
  actionButtonText: { ...typography.button, color: colors.white },
  weatherCard: { backgroundColor: colors.card, borderRadius: borderRadius.lg, padding: spacing.md, marginBottom: spacing.md, ...shadows.md },
  weatherHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md },
  weatherInfo: { marginLeft: spacing.md, flex: 1 },
  weatherTemp: { ...typography.h2, color: colors.text.primary },
  weatherDesc: { ...typography.body, color: colors.text.secondary, textTransform: 'capitalize' },
  weatherDetails: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  weatherDetail: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  weatherDetailText: { ...typography.bodySmall, color: colors.text.secondary },
  rainAlert: { ...typography.bodySmall, color: colors.warning, fontWeight: '600' as const },
  summaryCard: { backgroundColor: colors.card, borderRadius: borderRadius.lg, padding: spacing.md, ...shadows.md },
  summaryGrid: { flexDirection: 'row', marginTop: spacing.md, gap: spacing.md },
  summaryItem: { flex: 1, alignItems: 'center', backgroundColor: colors.primary[50], borderRadius: borderRadius.md, padding: spacing.md },
  summaryValue: { ...typography.h1, color: colors.primary[600], fontWeight: '700' as const },
  summaryLabel: { ...typography.caption, color: colors.text.secondary, marginTop: spacing.xs },
});
