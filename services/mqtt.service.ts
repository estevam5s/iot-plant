import { Platform } from 'react-native';

export interface MQTTClient {
  connect: () => Promise<void>;
  disconnect: () => void;
  publish: (topic: string, message: string) => void;
  subscribe: (topic: string, callback: (message: string) => void) => void;
  unsubscribe: (topic: string) => void;
  isConnected: () => boolean;
}

class MQTTService implements MQTTClient {
  private client: any = null;
  private callbacks: Map<string, (message: string) => void> = new Map();
  private connected: boolean = false;
  private config = {
    broker: process.env.EXPO_PUBLIC_MQTT_BROKER || 'broker.hivemq.com',
    port: this.getMQTTPort(),
    clientId: `plant_watering_${Math.random().toString(16).substr(2, 8)}`,
    username: process.env.EXPO_PUBLIC_MQTT_USERNAME,
    password: process.env.EXPO_PUBLIC_MQTT_PASSWORD,
    useSSL: this.shouldUseSSL(),
  };

  private shouldUseSSL(): boolean {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      return window.location.protocol === 'https:';
    }
    return process.env.EXPO_PUBLIC_MQTT_USE_SSL === 'true';
  }

  private getMQTTPort(): number {
    if (process.env.EXPO_PUBLIC_MQTT_PORT) {
      return parseInt(process.env.EXPO_PUBLIC_MQTT_PORT);
    }
    if (this.shouldUseSSL()) {
      return 8884;
    }
    return 8000;
  }

  async connect(): Promise<void> {
    if (this.connected) {
      console.log('[MQTT] Already connected');
      return;
    }

    try {
      console.log('[MQTT] Connecting to broker:', this.config.broker);
      
      if (Platform.OS === 'web') {
        const Paho = await import('paho-mqtt');
        
        this.client = new Paho.Client(
          this.config.broker,
          this.config.port,
          this.config.clientId
        );

        this.client.onConnectionLost = (responseObject: any) => {
          console.log('[MQTT] Connection lost:', responseObject.errorMessage);
          this.connected = false;
        };

        this.client.onMessageArrived = (message: any) => {
          const topic = message.destinationName;
          const payload = message.payloadString;
          console.log('[MQTT] Message received:', topic, payload);
          
          const callback = this.callbacks.get(topic);
          if (callback) {
            callback(payload);
          }
        };

        const connectOptions: any = {
          useSSL: this.config.useSSL,
          timeout: 10,
          keepAliveInterval: 30,
        };

        if (this.config.username) {
          connectOptions.userName = this.config.username;
        }
        if (this.config.password) {
          connectOptions.password = this.config.password;
        }

        await new Promise<void>((resolve, reject) => {
          connectOptions.onSuccess = () => {
            console.log('[MQTT] Connected successfully');
            this.connected = true;
            resolve();
          };
          connectOptions.onFailure = (error: any) => {
            console.error('[MQTT] Connection failed:', error);
            reject(error);
          };
          this.client.connect(connectOptions);
        });
      } else {
        const Paho = require('paho-mqtt');
        
        this.client = new Paho.Client(
          this.config.broker,
          this.config.port,
          this.config.clientId
        );

        this.client.onConnectionLost = (responseObject: any) => {
          console.log('[MQTT] Connection lost:', responseObject.errorMessage);
          this.connected = false;
        };

        this.client.onMessageArrived = (message: any) => {
          const topic = message.destinationName;
          const payload = message.payloadString;
          console.log('[MQTT] Message received:', topic, payload);
          
          const callback = this.callbacks.get(topic);
          if (callback) {
            callback(payload);
          }
        };

        const connectOptions: any = {
          useSSL: this.config.useSSL,
          timeout: 10,
          keepAliveInterval: 30,
        };

        if (this.config.username) {
          connectOptions.userName = this.config.username;
        }
        if (this.config.password) {
          connectOptions.password = this.config.password;
        }

        await new Promise<void>((resolve, reject) => {
          connectOptions.onSuccess = () => {
            console.log('[MQTT] Connected successfully');
            this.connected = true;
            resolve();
          };
          connectOptions.onFailure = (error: any) => {
            console.error('[MQTT] Connection failed:', error);
            reject(error);
          };
          this.client.connect(connectOptions);
        });
      }
    } catch (error) {
      console.error('[MQTT] Connection error:', error);
      throw error;
    }
  }

  disconnect(): void {
    if (this.client && this.connected) {
      console.log('[MQTT] Disconnecting...');
      this.client.disconnect();
      this.connected = false;
      this.callbacks.clear();
    }
  }

  publish(topic: string, message: string): void {
    if (!this.connected || !this.client) {
      console.warn('[MQTT] Cannot publish - not connected');
      return;
    }

    try {
      console.log('[MQTT] Publishing to', topic, ':', message);
      
      if (Platform.OS === 'web') {
        const Paho = require('paho-mqtt');
        const mqttMessage = new Paho.Message(message);
        mqttMessage.destinationName = topic;
        this.client.send(mqttMessage);
      } else {
        const Paho = require('paho-mqtt');
        const mqttMessage = new Paho.Message(message);
        mqttMessage.destinationName = topic;
        this.client.send(mqttMessage);
      }
    } catch (error) {
      console.error('[MQTT] Publish error:', error);
    }
  }

  subscribe(topic: string, callback: (message: string) => void): void {
    if (!this.connected || !this.client) {
      console.warn('[MQTT] Cannot subscribe - not connected');
      return;
    }

    try {
      console.log('[MQTT] Subscribing to', topic);
      this.callbacks.set(topic, callback);
      this.client.subscribe(topic);
    } catch (error) {
      console.error('[MQTT] Subscribe error:', error);
    }
  }

  unsubscribe(topic: string): void {
    if (!this.connected || !this.client) {
      return;
    }

    try {
      console.log('[MQTT] Unsubscribing from', topic);
      this.client.unsubscribe(topic);
      this.callbacks.delete(topic);
    } catch (error) {
      console.error('[MQTT] Unsubscribe error:', error);
    }
  }

  isConnected(): boolean {
    return this.connected;
  }
}

export const mqttService = new MQTTService();

export const MQTT_TOPICS = {
  COMMAND: 'plant/irrigation/command',
  STATUS: 'plant/irrigation/status',
  TELEMETRY: 'plant/irrigation/telemetry',
  ERROR: 'plant/irrigation/error',
  DISCOVERY_REQUEST: 'plant/discovery/request',
  DISCOVERY_RESPONSE: 'plant/discovery/response',
};

export interface CommandMessage {
  action: 'START_IRRIGATION' | 'STOP_IRRIGATION' | 'GET_STATUS';
  durationSeconds?: number;
  plantId?: string;
}

export interface StatusMessage {
  online: boolean;
  status: 'idle' | 'watering' | 'error';
  lastIrrigationTime?: string;
  currentDuration?: number;
  errorMessage?: string;
}

export interface TelemetryMessage {
  timestamp: string;
  soilMoisture?: number;
  temperature?: number;
  humidity?: number;
  waterLevel?: number;
}

export interface DiscoveryResponseMessage {
  deviceId: string;
  deviceType: 'esp32' | 'esp8266' | 'arduino';
  macAddress: string;
  firmwareVersion: string;
  capabilities: string[];
}
