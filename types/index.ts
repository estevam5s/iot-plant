export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: string;
}

export interface Plant {
  id: string;
  name: string;
  species?: string;
  photoUri?: string;
  wateringFrequencyHours: number;
  lastWatered?: string;
  notes?: string;
  createdAt: string;
  soilMoistureThreshold?: number;
  healthScore: number;
}

export interface Device {
  id: string;
  name: string;
  type: 'esp32' | 'esp8266' | 'arduino';
  macAddress: string;
  discovered: string;
  lastSeen: string;
  paired: boolean;
}

export interface DeviceStatus {
  online: boolean;
  lastSeen: string;
  currentStatus: 'idle' | 'watering' | 'error';
  lastIrrigationTime?: string;
  errorMessage?: string;
}

export interface Telemetry {
  timestamp: string;
  soilMoisture?: number;
  temperature?: number;
  humidity?: number;
  waterLevel?: number;
}

export interface Schedule {
  id: string;
  plantId: string;
  enabled: boolean;
  time: string;
  durationSeconds: number;
  daysOfWeek: number[];
  skipIfRain: boolean;
  createdAt: string;
}

export interface IrrigationEvent {
  id: string;
  plantId?: string;
  type: 'manual' | 'scheduled' | 'cancelled' | 'error';
  startTime: string;
  endTime?: string;
  durationSeconds?: number;
  reason?: string;
  cancelReason?: string;
}

export interface WeatherForecast {
  timestamp: string;
  temperature: number;
  humidity: number;
  description: string;
  willRain: boolean;
  precipitationProbability: number;
  icon: string;
}

export interface MQTTConfig {
  broker: string;
  port: number;
  clientId: string;
  username?: string;
  password?: string;
  useSSL: boolean;
}

export interface MQTTMessage {
  topic: string;
  payload: string | object;
}

export type NotificationType = 
  | 'irrigation_started'
  | 'irrigation_completed'
  | 'irrigation_cancelled'
  | 'device_offline'
  | 'device_error'
  | 'low_moisture'
  | 'schedule_reminder';

export interface NotificationData {
  type: NotificationType;
  title: string;
  body: string;
  data?: Record<string, any>;
}
