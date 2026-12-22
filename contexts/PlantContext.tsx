import createContextHook from '@nkzw/create-context-hook';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useState, useEffect, useCallback, useMemo } from 'react';
import { Plant, IrrigationEvent, Schedule, DeviceStatus, Telemetry, Device } from '@/types';
import { mqttService, MQTT_TOPICS, CommandMessage, StatusMessage, TelemetryMessage } from '@/services/mqtt.service';
import { weatherService } from '@/services/weather.service';
import { notificationService } from '@/services/notification.service';
import * as Location from 'expo-location';

const PLANTS_STORAGE_KEY = '@plant_watering_plants';
const EVENTS_STORAGE_KEY = '@plant_watering_events';
const SCHEDULES_STORAGE_KEY = '@plant_watering_schedules';
const DEVICES_STORAGE_KEY = '@plant_watering_devices';

export const [PlantProvider, usePlants] = createContextHook(() => {
  const [plants, setPlants] = useState<Plant[]>([]);
  const [events, setEvents] = useState<IrrigationEvent[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [pairedDevices, setPairedDevices] = useState<Device[]>([]);
  const [deviceStatus, setDeviceStatus] = useState<DeviceStatus>({
    online: false,
    lastSeen: new Date().toISOString(),
    currentStatus: 'idle',
  });
  const [telemetry, setTelemetry] = useState<Telemetry | null>(null);
  const [mqttConnected, setMqttConnected] = useState(false);
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);

  useEffect(() => {
    initializeData();
    requestLocationPermission();
    connectMQTT();
    
    return () => {
      mqttService.disconnect();
    };
  }, []);

  const initializeData = async () => {
    try {
      const [plantsData, eventsData, schedulesData, devicesData] = await Promise.all([
        AsyncStorage.getItem(PLANTS_STORAGE_KEY),
        AsyncStorage.getItem(EVENTS_STORAGE_KEY),
        AsyncStorage.getItem(SCHEDULES_STORAGE_KEY),
        AsyncStorage.getItem(DEVICES_STORAGE_KEY),
      ]);

      if (plantsData) setPlants(JSON.parse(plantsData));
      if (eventsData) setEvents(JSON.parse(eventsData));
      if (schedulesData) setSchedules(JSON.parse(schedulesData));
      if (devicesData) setPairedDevices(JSON.parse(devicesData));
      
      console.log('[PlantContext] Data initialized');
    } catch (error) {
      console.error('[PlantContext] Failed to initialize data:', error);
    }
  };

  const requestLocationPermission = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const loc = await Location.getCurrentPositionAsync({});
        setLocation({
          latitude: loc.coords.latitude,
          longitude: loc.coords.longitude,
        });
        console.log('[PlantContext] Location obtained:', loc.coords);
      }
    } catch (error) {
      console.error('[PlantContext] Failed to get location:', error);
    }
  };

  const connectMQTT = async () => {
    try {
      await mqttService.connect();
      setMqttConnected(true);

      mqttService.subscribe(MQTT_TOPICS.STATUS, (message) => {
        try {
          const status: StatusMessage = JSON.parse(message);
          console.log('[PlantContext] Status received:', status);
          setDeviceStatus({
            online: status.online,
            lastSeen: new Date().toISOString(),
            currentStatus: status.status,
            lastIrrigationTime: status.lastIrrigationTime,
            errorMessage: status.errorMessage,
          });
        } catch (error) {
          console.error('[PlantContext] Failed to parse status:', error);
        }
      });

      mqttService.subscribe(MQTT_TOPICS.TELEMETRY, (message) => {
        try {
          const data: TelemetryMessage = JSON.parse(message);
          console.log('[PlantContext] Telemetry received:', data);
          setTelemetry(data);
        } catch (error) {
          console.error('[PlantContext] Failed to parse telemetry:', error);
        }
      });

      const statusCommand: CommandMessage = { action: 'GET_STATUS' };
      mqttService.publish(MQTT_TOPICS.COMMAND, JSON.stringify(statusCommand));
    } catch (error) {
      console.error('[PlantContext] Failed to connect MQTT:', error);
      setMqttConnected(false);
    }
  };

  const calculateHealthScore = useCallback((plant: Plant): number => {
    let score = 100;

    if (plant.lastWatered) {
      const hoursSinceWatered = (Date.now() - new Date(plant.lastWatered).getTime()) / (1000 * 60 * 60);
      const daysOverdue = (hoursSinceWatered - plant.wateringFrequencyHours) / 24;
      
      if (daysOverdue > 0) {
        score -= Math.min(daysOverdue * 15, 60);
      }
    } else {
      score -= 40;
    }

    if (telemetry?.soilMoisture !== undefined) {
      if (telemetry.soilMoisture < 30) {
        score -= 20;
      } else if (telemetry.soilMoisture > 80) {
        score -= 10;
      }
    }

    return Math.max(0, Math.round(score));
  }, [telemetry]);

  const savePlants = useCallback(async (newPlants: Plant[]) => {
    try {
      await AsyncStorage.setItem(PLANTS_STORAGE_KEY, JSON.stringify(newPlants));
      setPlants(newPlants);
    } catch (error) {
      console.error('[PlantContext] Failed to save plants:', error);
    }
  }, []);

  const addPlant = useCallback(async (plant: Omit<Plant, 'id' | 'createdAt' | 'healthScore'>) => {
    const newPlant: Plant = {
      ...plant,
      id: `plant_${Date.now()}`,
      createdAt: new Date().toISOString(),
      healthScore: 100,
    };
    await savePlants([...plants, newPlant]);
    return newPlant;
  }, [plants, savePlants]);

  const updatePlant = useCallback(async (id: string, updates: Partial<Plant>) => {
    const updated = plants.map(p => 
      p.id === id ? { ...p, ...updates, healthScore: calculateHealthScore({ ...p, ...updates }) } : p
    );
    await savePlants(updated);
  }, [plants, savePlants, calculateHealthScore]);

  const deletePlant = useCallback(async (id: string) => {
    await savePlants(plants.filter(p => p.id !== id));
  }, [plants, savePlants]);

  const startIrrigation = useCallback(async (plantId: string | undefined, durationSeconds: number) => {
    if (!mqttConnected) {
      console.error('[PlantContext] MQTT not connected');
      return;
    }

    const command: CommandMessage = {
      action: 'START_IRRIGATION',
      durationSeconds,
      plantId,
    };

    mqttService.publish(MQTT_TOPICS.COMMAND, JSON.stringify(command));

    const event: IrrigationEvent = {
      id: `event_${Date.now()}`,
      plantId,
      type: 'manual',
      startTime: new Date().toISOString(),
      durationSeconds,
    };

    const newEvents = [event, ...events];
    setEvents(newEvents);
    await AsyncStorage.setItem(EVENTS_STORAGE_KEY, JSON.stringify(newEvents));

    const plant = plants.find(p => p.id === plantId);
    const notification = notificationService.createNotificationForType('irrigation_started', plant?.name);
    await notificationService.sendLocalNotification(notification);
  }, [mqttConnected, events, plants]);

  const stopIrrigation = useCallback(() => {
    if (!mqttConnected) return;
    
    const command: CommandMessage = { action: 'STOP_IRRIGATION' };
    mqttService.publish(MQTT_TOPICS.COMMAND, JSON.stringify(command));
  }, [mqttConnected]);

  const addSchedule = useCallback(async (schedule: Omit<Schedule, 'id' | 'createdAt'>) => {
    const newSchedule: Schedule = {
      ...schedule,
      id: `schedule_${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    const updated = [...schedules, newSchedule];
    setSchedules(updated);
    await AsyncStorage.setItem(SCHEDULES_STORAGE_KEY, JSON.stringify(updated));
    return newSchedule;
  }, [schedules]);

  const updateSchedule = useCallback(async (id: string, updates: Partial<Schedule>) => {
    const updated = schedules.map(s => s.id === id ? { ...s, ...updates } : s);
    setSchedules(updated);
    await AsyncStorage.setItem(SCHEDULES_STORAGE_KEY, JSON.stringify(updated));
  }, [schedules]);

  const deleteSchedule = useCallback(async (id: string) => {
    const updated = schedules.filter(s => s.id !== id);
    setSchedules(updated);
    await AsyncStorage.setItem(SCHEDULES_STORAGE_KEY, JSON.stringify(updated));
  }, [schedules]);

  const pairDevice = useCallback(async (device: Device) => {
    const pairedDevice: Device = {
      ...device,
      paired: true,
      lastSeen: new Date().toISOString(),
    };

    const updated = [...pairedDevices, pairedDevice];
    setPairedDevices(updated);
    await AsyncStorage.setItem(DEVICES_STORAGE_KEY, JSON.stringify(updated));
    console.log('[PlantContext] Device paired:', pairedDevice.name);
  }, [pairedDevices]);

  const unpairDevice = useCallback(async (deviceId: string) => {
    const updated = pairedDevices.filter(d => d.id !== deviceId);
    setPairedDevices(updated);
    await AsyncStorage.setItem(DEVICES_STORAGE_KEY, JSON.stringify(updated));
    console.log('[PlantContext] Device unpaired:', deviceId);
  }, [pairedDevices]);

  const checkScheduledIrrigation = useCallback(async () => {
    const now = new Date();
    const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    const currentDay = now.getDay();

    for (const schedule of schedules) {
      if (!schedule.enabled) continue;
      if (!schedule.daysOfWeek.includes(currentDay)) continue;
      if (schedule.time !== currentTime) continue;

      if (schedule.skipIfRain && location) {
        const willRain = await weatherService.willRainAt(
          location.latitude,
          location.longitude,
          now
        );

        if (willRain) {
          const event: IrrigationEvent = {
            id: `event_${Date.now()}`,
            plantId: schedule.plantId,
            type: 'cancelled',
            startTime: now.toISOString(),
            cancelReason: 'Previsão de chuva',
          };
          const newEvents = [event, ...events];
          setEvents(newEvents);
          await AsyncStorage.setItem(EVENTS_STORAGE_KEY, JSON.stringify(newEvents));

          const plant = plants.find(p => p.id === schedule.plantId);
          const notification = notificationService.createNotificationForType('irrigation_cancelled', plant?.name);
          await notificationService.sendLocalNotification(notification);
          continue;
        }
      }

      await startIrrigation(schedule.plantId, schedule.durationSeconds);
    }
  }, [schedules, location, events, plants, startIrrigation]);

  return useMemo(() => ({
    plants,
    events,
    schedules,
    pairedDevices,
    deviceStatus,
    telemetry,
    mqttConnected,
    location,
    addPlant,
    updatePlant,
    deletePlant,
    startIrrigation,
    stopIrrigation,
    addSchedule,
    updateSchedule,
    deleteSchedule,
    pairDevice,
    unpairDevice,
    checkScheduledIrrigation,
    calculateHealthScore,
  }), [
    plants,
    events,
    schedules,
    pairedDevices,
    deviceStatus,
    telemetry,
    mqttConnected,
    location,
    addPlant,
    updatePlant,
    deletePlant,
    startIrrigation,
    stopIrrigation,
    addSchedule,
    updateSchedule,
    deleteSchedule,
    pairDevice,
    unpairDevice,
    checkScheduledIrrigation,
    calculateHealthScore,
  ]);
});
