import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Alert, ScrollView, SafeAreaView } from 'react-native';
import { useState, useEffect, useCallback } from 'react';
import { Stack, router } from 'expo-router';
import { Wifi, Check, AlertCircle } from 'lucide-react-native';
import { usePlants } from '@/contexts/PlantContext';
import { mqttService, MQTT_TOPICS, DiscoveryResponseMessage } from '@/services/mqtt.service';
import { Device } from '@/types';
import { colors } from '@/constants/colors';

export default function DiscoverDevicesScreen() {
  const { pairedDevices, pairDevice } = usePlants();
  const [discovering, setDiscovering] = useState(false);
  const [discoveredDevices, setDiscoveredDevices] = useState<Device[]>([]);
  const [selectedDevice, setSelectedDevice] = useState<string | null>(null);

  useEffect(() => {
    const handleDiscoveryResponse = (message: string) => {
      try {
        const response: DiscoveryResponseMessage = JSON.parse(message);
        console.log('[Discovery] Device responded:', response);
        
        const newDevice: Device = {
          id: response.deviceId,
          name: `${response.deviceType.toUpperCase()} - ${response.macAddress.slice(-8)}`,
          type: response.deviceType,
          macAddress: response.macAddress,
          discovered: new Date().toISOString(),
          lastSeen: new Date().toISOString(),
          paired: false,
        };

        setDiscoveredDevices(prev => {
          const exists = prev.find(d => d.macAddress === newDevice.macAddress);
          if (exists) return prev;
          return [...prev, newDevice];
        });
      } catch (error) {
        console.error('[Discovery] Failed to parse response:', error);
      }
    };

    if (mqttService.isConnected()) {
      mqttService.subscribe(MQTT_TOPICS.DISCOVERY_RESPONSE, handleDiscoveryResponse);
    }

    return () => {
      if (mqttService.isConnected()) {
        mqttService.unsubscribe(MQTT_TOPICS.DISCOVERY_RESPONSE);
      }
    };
  }, []);

  const startDiscovery = useCallback(() => {
    if (!mqttService.isConnected()) {
      Alert.alert('Erro', 'MQTT não está conectado. Verifique sua conexão.');
      return;
    }

    console.log('[Discovery] Starting device discovery...');
    setDiscovering(true);
    setDiscoveredDevices([]);

    const discoveryMessage = {
      timestamp: new Date().toISOString(),
      requestId: `discovery_${Date.now()}`,
    };

    mqttService.publish(MQTT_TOPICS.DISCOVERY_REQUEST, JSON.stringify(discoveryMessage));

    setTimeout(() => {
      setDiscovering(false);
      console.log('[Discovery] Discovery timeout reached');
    }, 10000);
  }, []);

  const handlePairDevice = useCallback(async (device: Device) => {
    setSelectedDevice(device.id);
    
    try {
      await pairDevice(device);
      Alert.alert(
        'Dispositivo Pareado',
        `${device.name} foi pareado com sucesso!`,
        [
          {
            text: 'OK',
            onPress: () => router.back(),
          },
        ]
      );
    } catch (error) {
      console.error('[Discovery] Failed to pair device:', error);
      Alert.alert('Erro', 'Falha ao parear dispositivo. Tente novamente.');
    } finally {
      setSelectedDevice(null);
    }
  }, [pairDevice]);

  const isAlreadyPaired = useCallback((macAddress: string) => {
    return pairedDevices.some((d: Device) => d.macAddress === macAddress);
  }, [pairedDevices]);

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen 
        options={{ 
          title: 'Descobrir Dispositivos',
          headerStyle: { backgroundColor: colors.primary },
          headerTintColor: '#fff',
        }} 
      />

      <View style={styles.content}>
        <View style={styles.infoCard}>
          <Wifi size={32} color={colors.primary} />
          <Text style={styles.infoTitle}>Buscar Dispositivos IoT</Text>
          <Text style={styles.infoText}>
            Pressione o botão abaixo para buscar dispositivos ESP32, ESP8266 ou Arduino conectados ao broker MQTT.
          </Text>
          <Text style={styles.infoTextSmall}>
            Certifique-se de que seu dispositivo está ligado e conectado à rede.
          </Text>
        </View>

        <TouchableOpacity
          style={[styles.discoverButton, discovering && styles.discoverButtonDisabled]}
          onPress={startDiscovery}
          disabled={discovering}
        >
          {discovering ? (
            <>
              <ActivityIndicator color="#fff" style={styles.buttonIcon} />
              <Text style={styles.discoverButtonText}>Buscando dispositivos...</Text>
            </>
          ) : (
            <>
              <Wifi size={20} color="#fff" style={styles.buttonIcon} />
              <Text style={styles.discoverButtonText}>Iniciar Busca</Text>
            </>
          )}
        </TouchableOpacity>

        {discovering && (
          <View style={styles.scanningIndicator}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.scanningText}>Aguardando respostas...</Text>
          </View>
        )}

        <ScrollView style={styles.devicesList} showsVerticalScrollIndicator={false}>
          {discoveredDevices.length === 0 && !discovering && (
            <View style={styles.emptyState}>
              <AlertCircle size={48} color={colors.textSecondary} />
              <Text style={styles.emptyText}>Nenhum dispositivo encontrado</Text>
              <Text style={styles.emptyTextSmall}>
                Inicie uma busca para descobrir dispositivos
              </Text>
            </View>
          )}

          {discoveredDevices.map((device) => {
            const isPaired = isAlreadyPaired(device.macAddress);
            const isProcessing = selectedDevice === device.id;

            return (
              <View key={device.id} style={styles.deviceCard}>
                <View style={styles.deviceIconContainer}>
                  <Wifi size={24} color={colors.primary} />
                </View>
                
                <View style={styles.deviceInfo}>
                  <Text style={styles.deviceName}>{device.name}</Text>
                  <Text style={styles.deviceType}>Tipo: {device.type.toUpperCase()}</Text>
                  <Text style={styles.deviceMac}>MAC: {device.macAddress}</Text>
                </View>

                {isPaired ? (
                  <View style={styles.pairedBadge}>
                    <Check size={16} color="#fff" />
                    <Text style={styles.pairedText}>Pareado</Text>
                  </View>
                ) : (
                  <TouchableOpacity
                    style={[styles.pairButton, isProcessing && styles.pairButtonDisabled]}
                    onPress={() => handlePairDevice(device)}
                    disabled={isProcessing}
                  >
                    {isProcessing ? (
                      <ActivityIndicator color="#fff" size="small" />
                    ) : (
                      <Text style={styles.pairButtonText}>Parear</Text>
                    )}
                  </TouchableOpacity>
                )}
              </View>
            );
          })}
        </ScrollView>

        {pairedDevices.length > 0 && (
          <View style={styles.pairedSection}>
            <Text style={styles.pairedSectionTitle}>Dispositivos Pareados</Text>
            {pairedDevices.map((device: Device) => (
              <View key={device.id} style={styles.pairedDeviceCard}>
                <Wifi size={20} color={colors.success} />
                <View style={styles.pairedDeviceInfo}>
                  <Text style={styles.pairedDeviceName}>{device.name}</Text>
                  <Text style={styles.pairedDeviceMac}>{device.macAddress}</Text>
                </View>
                <Check size={20} color={colors.success} />
              </View>
            ))}
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  infoCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  infoTitle: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: colors.text,
    marginTop: 12,
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 8,
  },
  infoTextSmall: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'center',
    fontStyle: 'italic' as const,
  },
  discoverButton: {
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  discoverButtonDisabled: {
    backgroundColor: colors.textSecondary,
  },
  buttonIcon: {
    marginRight: 8,
  },
  discoverButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600' as const,
  },
  scanningIndicator: {
    alignItems: 'center',
    padding: 20,
  },
  scanningText: {
    marginTop: 12,
    fontSize: 14,
    color: colors.textSecondary,
  },
  devicesList: {
    flex: 1,
  },
  emptyState: {
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: colors.textSecondary,
    marginTop: 16,
  },
  emptyTextSmall: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 8,
    textAlign: 'center',
  },
  deviceCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  deviceIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: `${colors.primary}15`,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  deviceInfo: {
    flex: 1,
  },
  deviceName: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: colors.text,
    marginBottom: 4,
  },
  deviceType: {
    fontSize: 13,
    color: colors.textSecondary,
    marginBottom: 2,
  },
  deviceMac: {
    fontSize: 12,
    color: colors.textSecondary,
    fontFamily: 'monospace' as const,
  },
  pairButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    minWidth: 80,
    alignItems: 'center',
  },
  pairButtonDisabled: {
    backgroundColor: colors.textSecondary,
  },
  pairButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600' as const,
  },
  pairedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.success,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 4,
  },
  pairedText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600' as const,
  },
  pairedSection: {
    marginTop: 20,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  pairedSectionTitle: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: colors.text,
    marginBottom: 12,
  },
  pairedDeviceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: `${colors.success}30`,
  },
  pairedDeviceInfo: {
    flex: 1,
    marginLeft: 12,
  },
  pairedDeviceName: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: colors.text,
  },
  pairedDeviceMac: {
    fontSize: 12,
    color: colors.textSecondary,
    fontFamily: 'monospace' as const,
  },
});
