import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { NotificationData, NotificationType } from '@/types';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export class NotificationService {
  async requestPermissions(): Promise<boolean> {
    if (Platform.OS === 'web') {
      console.log('[Notifications] Web platform - skipping permissions');
      return true;
    }

    try {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== 'granted') {
        console.log('[Notifications] Permission not granted');
        return false;
      }

      console.log('[Notifications] Permission granted');
      return true;
    } catch (error) {
      console.error('[Notifications] Failed to request permissions:', error);
      return false;
    }
  }

  async sendLocalNotification(data: NotificationData): Promise<void> {
    if (Platform.OS === 'web') {
      console.log('[Notifications] Would send notification (web):', data.title);
      return;
    }

    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: data.title,
          body: data.body,
          data: { ...data.data, type: data.type },
          sound: true,
        },
        trigger: null,
      });
      console.log('[Notifications] Notification sent:', data.title);
    } catch (error) {
      console.error('[Notifications] Failed to send notification:', error);
    }
  }

  async scheduleNotification(
    data: NotificationData,
    trigger: Date | number
  ): Promise<string | null> {
    if (Platform.OS === 'web') {
      console.log('[Notifications] Would schedule notification (web):', data.title);
      return null;
    }

    try {
      const triggerConfig =
        typeof trigger === 'number'
          ? { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL as const, seconds: trigger }
          : { type: Notifications.SchedulableTriggerInputTypes.DATE as const, date: trigger };

      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: data.title,
          body: data.body,
          data: { ...data.data, type: data.type },
          sound: true,
        },
        trigger: triggerConfig,
      });

      console.log('[Notifications] Notification scheduled:', notificationId);
      return notificationId;
    } catch (error) {
      console.error('[Notifications] Failed to schedule notification:', error);
      return null;
    }
  }

  async cancelNotification(notificationId: string): Promise<void> {
    if (Platform.OS === 'web') {
      return;
    }

    try {
      await Notifications.cancelScheduledNotificationAsync(notificationId);
      console.log('[Notifications] Notification cancelled:', notificationId);
    } catch (error) {
      console.error('[Notifications] Failed to cancel notification:', error);
    }
  }

  async cancelAllNotifications(): Promise<void> {
    if (Platform.OS === 'web') {
      return;
    }

    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
      console.log('[Notifications] All notifications cancelled');
    } catch (error) {
      console.error('[Notifications] Failed to cancel all notifications:', error);
    }
  }

  createNotificationForType(
    type: NotificationType,
    plantName?: string
  ): NotificationData {
    switch (type) {
      case 'irrigation_started':
        return {
          type,
          title: 'Irrigação Iniciada',
          body: plantName
            ? `Irrigação de ${plantName} iniciada`
            : 'Irrigação iniciada',
          data: { plantName },
        };
      case 'irrigation_completed':
        return {
          type,
          title: 'Irrigação Concluída',
          body: plantName
            ? `Irrigação de ${plantName} concluída com sucesso`
            : 'Irrigação concluída com sucesso',
          data: { plantName },
        };
      case 'irrigation_cancelled':
        return {
          type,
          title: 'Irrigação Cancelada',
          body: plantName
            ? `Irrigação de ${plantName} cancelada devido à previsão de chuva`
            : 'Irrigação cancelada devido à previsão de chuva',
          data: { plantName },
        };
      case 'device_offline':
        return {
          type,
          title: 'Dispositivo Offline',
          body: 'O dispositivo de irrigação está offline. Verifique a conexão.',
        };
      case 'device_error':
        return {
          type,
          title: 'Erro no Dispositivo',
          body: 'Ocorreu um erro no dispositivo de irrigação',
        };
      case 'low_moisture':
        return {
          type,
          title: 'Umidade Baixa',
          body: plantName
            ? `A umidade do solo de ${plantName} está baixa`
            : 'A umidade do solo está baixa',
          data: { plantName },
        };
      case 'schedule_reminder':
        return {
          type,
          title: 'Lembrete de Irrigação',
          body: plantName
            ? `Hora de verificar ${plantName}`
            : 'Hora de verificar suas plantas',
          data: { plantName },
        };
      default:
        return {
          type: 'irrigation_started',
          title: 'Notificação',
          body: 'Você tem uma nova notificação',
        };
    }
  }
}

export const notificationService = new NotificationService();
