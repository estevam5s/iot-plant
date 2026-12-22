import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Switch, Modal } from 'react-native';
import { LogOut, User, Bell, Info, Wifi, BookOpen, ChevronRight, X } from 'lucide-react-native';
import { useAuth } from '@/contexts/AuthContext';
import { router } from 'expo-router';
import { colors, spacing, borderRadius, typography, shadows } from '@/constants/theme';

export default function SettingsScreen() {
  const { user, logout } = useAuth();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [showAbout, setShowAbout] = useState(false);
  const [showNotificationSettings, setShowNotificationSettings] = useState(false);

  const handleLogout = () => {
    Alert.alert('Sair', 'Deseja realmente sair da sua conta?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Sair', style: 'destructive', onPress: logout },
    ]);
  };

  const AboutModal = () => (
    <Modal
      visible={showAbout}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={() => setShowAbout(false)}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>Sobre o Aplicativo</Text>
          <TouchableOpacity onPress={() => setShowAbout(false)}>
            <X size={24} color={colors.text.primary} />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.modalContent}>
          <Text style={styles.aboutTitle}>Sistema de Irrigação Inteligente</Text>
          <Text style={styles.aboutVersion}>Versão 1.0.0</Text>

          <View style={styles.aboutSection}>
            <Text style={styles.aboutSectionTitle}>Sobre</Text>
            <Text style={styles.aboutText}>
              Aplicativo móvel para controle automatizado de irrigação de plantas usando IoT. 
              Conecte seu Arduino, ESP32 ou ESP8266 e gerencie a irrigação de suas plantas de forma 
              inteligente, com integração à previsão do tempo.
            </Text>
          </View>

          <View style={styles.aboutSection}>
            <Text style={styles.aboutSectionTitle}>Funcionalidades</Text>
            <Text style={styles.aboutText}>• Controle manual de irrigação</Text>
            <Text style={styles.aboutText}>• Agendamentos automáticos</Text>
            <Text style={styles.aboutText}>• Integração com previsão do tempo</Text>
            <Text style={styles.aboutText}>• Monitoramento de umidade e temperatura</Text>
            <Text style={styles.aboutText}>• Histórico de irrigações</Text>
            <Text style={styles.aboutText}>• Índice de saúde das plantas</Text>
          </View>

          <View style={styles.aboutSection}>
            <Text style={styles.aboutSectionTitle}>Tecnologias</Text>
            <Text style={styles.aboutText}>• React Native + Expo</Text>
            <Text style={styles.aboutText}>• TypeScript</Text>
            <Text style={styles.aboutText}>• MQTT Protocol</Text>
            <Text style={styles.aboutText}>• OpenWeatherMap API</Text>
            <Text style={styles.aboutText}>• Arduino/ESP32/ESP8266</Text>
          </View>

          <View style={styles.aboutSection}>
            <Text style={styles.aboutSectionTitle}>Desenvolvedor</Text>
            <Text style={styles.aboutText}>
              Desenvolvido como projeto de sistema IoT para automação residencial.
            </Text>
          </View>

          <TouchableOpacity 
            style={styles.closeButton} 
            onPress={() => setShowAbout(false)}
          >
            <Text style={styles.closeButtonText}>Fechar</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </Modal>
  );

  const NotificationSettingsModal = () => (
    <Modal
      visible={showNotificationSettings}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={() => setShowNotificationSettings(false)}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>Preferências de Notificações</Text>
          <TouchableOpacity onPress={() => setShowNotificationSettings(false)}>
            <X size={24} color={colors.text.primary} />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.modalContent}>
          <View style={styles.notificationOption}>
            <View style={styles.notificationOptionText}>
              <Text style={styles.notificationOptionTitle}>Ativar Notificações</Text>
              <Text style={styles.notificationOptionDesc}>
                Receba alertas sobre eventos importantes
              </Text>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{ false: colors.neutral[300], true: colors.primary[300] }}
              thumbColor={notificationsEnabled ? colors.primary[600] : colors.neutral[400]}
            />
          </View>

          <View style={styles.notificationOption}>
            <View style={styles.notificationOptionText}>
              <Text style={styles.notificationOptionTitle}>Início de Irrigação</Text>
              <Text style={styles.notificationOptionDesc}>
                Notificar quando a irrigação iniciar
              </Text>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{ false: colors.neutral[300], true: colors.primary[300] }}
              thumbColor={notificationsEnabled ? colors.primary[600] : colors.neutral[400]}
              disabled={!notificationsEnabled}
            />
          </View>

          <View style={styles.notificationOption}>
            <View style={styles.notificationOptionText}>
              <Text style={styles.notificationOptionTitle}>Fim de Irrigação</Text>
              <Text style={styles.notificationOptionDesc}>
                Notificar quando a irrigação terminar
              </Text>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{ false: colors.neutral[300], true: colors.primary[300] }}
              thumbColor={notificationsEnabled ? colors.primary[600] : colors.neutral[400]}
              disabled={!notificationsEnabled}
            />
          </View>

          <View style={styles.notificationOption}>
            <View style={styles.notificationOptionText}>
              <Text style={styles.notificationOptionTitle}>Cancelamento por Chuva</Text>
              <Text style={styles.notificationOptionDesc}>
                Notificar quando irrigação for cancelada devido à previsão de chuva
              </Text>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{ false: colors.neutral[300], true: colors.primary[300] }}
              thumbColor={notificationsEnabled ? colors.primary[600] : colors.neutral[400]}
              disabled={!notificationsEnabled}
            />
          </View>

          <View style={styles.notificationOption}>
            <View style={styles.notificationOptionText}>
              <Text style={styles.notificationOptionTitle}>Erros do Sistema</Text>
              <Text style={styles.notificationOptionDesc}>
                Notificar sobre falhas e erros
              </Text>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{ false: colors.neutral[300], true: colors.primary[300] }}
              thumbColor={notificationsEnabled ? colors.primary[600] : colors.neutral[400]}
              disabled={!notificationsEnabled}
            />
          </View>

          <View style={styles.notificationOption}>
            <View style={styles.notificationOptionText}>
              <Text style={styles.notificationOptionTitle}>Saúde das Plantas</Text>
              <Text style={styles.notificationOptionDesc}>
                Alertas sobre plantas que precisam de atenção
              </Text>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{ false: colors.neutral[300], true: colors.primary[300] }}
              thumbColor={notificationsEnabled ? colors.primary[600] : colors.neutral[400]}
              disabled={!notificationsEnabled}
            />
          </View>

          <TouchableOpacity 
            style={styles.closeButton} 
            onPress={() => setShowNotificationSettings(false)}
          >
            <Text style={styles.closeButtonText}>Salvar e Fechar</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </Modal>
  );

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <User size={32} color={colors.primary[600]} />
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{user?.name}</Text>
            <Text style={styles.profileEmail}>{user?.email}</Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Guia e Tutoriais</Text>
        <TouchableOpacity 
          style={styles.menuItem} 
          onPress={() => router.push('/tutorial/arduino-setup')}
        >
          <BookOpen size={20} color={colors.text.secondary} />
          <Text style={styles.menuItemText}>Tutorial de Configuração Arduino</Text>
          <ChevronRight size={20} color={colors.text.secondary} />
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Dispositivos</Text>
        <TouchableOpacity 
          style={styles.menuItem} 
          onPress={() => router.push('/devices/discover')}
        >
          <Wifi size={20} color={colors.text.secondary} />
          <Text style={styles.menuItemText}>Descobrir Dispositivos IoT</Text>
          <ChevronRight size={20} color={colors.text.secondary} />
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Preferências</Text>
        <TouchableOpacity 
          style={styles.menuItem}
          onPress={() => setShowNotificationSettings(true)}
        >
          <Bell size={20} color={colors.text.secondary} />
          <Text style={styles.menuItemText}>Notificações</Text>
          <ChevronRight size={20} color={colors.text.secondary} />
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Sobre</Text>
        <TouchableOpacity 
          style={styles.menuItem}
          onPress={() => setShowAbout(true)}
        >
          <Info size={20} color={colors.text.secondary} />
          <Text style={styles.menuItemText}>Informações do App</Text>
          <ChevronRight size={20} color={colors.text.secondary} />
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <LogOut size={20} color={colors.error} />
          <Text style={styles.logoutText}>Sair da Conta</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.version}>Versão 1.0.0</Text>

      <AboutModal />
      <NotificationSettingsModal />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: colors.background 
  },
  section: { 
    paddingHorizontal: spacing.md, 
    marginBottom: spacing.lg 
  },
  sectionTitle: { 
    ...typography.h4, 
    color: colors.text.primary, 
    marginBottom: spacing.sm 
  },
  profileCard: { 
    backgroundColor: colors.card, 
    borderRadius: borderRadius.lg, 
    padding: spacing.md, 
    flexDirection: 'row', 
    alignItems: 'center', 
    ...shadows.md 
  },
  avatar: { 
    width: 64, 
    height: 64, 
    borderRadius: borderRadius.full, 
    backgroundColor: colors.primary[100], 
    alignItems: 'center', 
    justifyContent: 'center', 
    marginRight: spacing.md 
  },
  profileInfo: { 
    flex: 1 
  },
  profileName: { 
    ...typography.h4, 
    color: colors.text.primary, 
    marginBottom: spacing.xs 
  },
  profileEmail: { 
    ...typography.bodySmall, 
    color: colors.text.secondary 
  },
  menuItem: { 
    backgroundColor: colors.card, 
    borderRadius: borderRadius.md, 
    padding: spacing.md, 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: spacing.md, 
    marginBottom: spacing.sm, 
    ...shadows.sm 
  },
  menuItemText: { 
    ...typography.body, 
    color: colors.text.primary, 
    flex: 1 
  },
  logoutButton: { 
    backgroundColor: colors.card, 
    borderRadius: borderRadius.md, 
    padding: spacing.md, 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'center', 
    gap: spacing.sm, 
    borderWidth: 1, 
    borderColor: colors.error 
  },
  logoutText: { 
    ...typography.button, 
    color: colors.error 
  },
  version: { 
    ...typography.caption, 
    color: colors.text.secondary, 
    textAlign: 'center', 
    paddingVertical: spacing.lg,
    paddingBottom: spacing.xl,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: colors.background,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.white,
  },
  modalTitle: {
    ...typography.h3,
    color: colors.text.primary,
  },
  modalContent: {
    flex: 1,
    padding: spacing.md,
  },
  aboutTitle: {
    ...typography.h2,
    color: colors.text.primary,
    marginBottom: spacing.xs,
  },
  aboutVersion: {
    ...typography.body,
    color: colors.text.secondary,
    marginBottom: spacing.lg,
  },
  aboutSection: {
    marginBottom: spacing.lg,
  },
  aboutSectionTitle: {
    ...typography.h4,
    color: colors.text.primary,
    marginBottom: spacing.sm,
  },
  aboutText: {
    ...typography.body,
    color: colors.text.secondary,
    marginBottom: spacing.xs,
    lineHeight: 22,
  },
  closeButton: {
    backgroundColor: colors.primary[600],
    borderRadius: borderRadius.md,
    padding: spacing.md,
    alignItems: 'center',
    marginTop: spacing.md,
    marginBottom: spacing.xl,
  },
  closeButtonText: {
    ...typography.button,
    color: colors.white,
  },
  notificationOption: {
    backgroundColor: colors.card,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
    ...shadows.sm,
  },
  notificationOptionText: {
    flex: 1,
    marginRight: spacing.md,
  },
  notificationOptionTitle: {
    ...typography.body,
    color: colors.text.primary,
    fontWeight: '600' as const,
    marginBottom: spacing.xs / 2,
  },
  notificationOptionDesc: {
    ...typography.caption,
    color: colors.text.secondary,
  },
});
