import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Stack, router } from 'expo-router';
import { CheckCircle2, Circle, ChevronLeft, ChevronRight } from 'lucide-react-native';
import { colors, spacing, borderRadius, typography, shadows } from '@/constants/theme';

type Step = {
  id: number;
  title: string;
  description: string;
  details: string[];
  code?: string;
};

const steps: Step[] = [
  {
    id: 1,
    title: 'Materiais Necessários',
    description: 'Prepare os seguintes componentes para o projeto',
    details: [
      '1x Arduino Uno, ESP32 ou ESP8266',
      '1x Módulo Relé de 5V',
      '1x Bomba de água ou válvula solenoide',
      '1x Sensor de umidade do solo (opcional)',
      'Cabos jumper',
      'Fonte de alimentação adequada',
    ],
  },
  {
    id: 2,
    title: 'Conexões Elétricas',
    description: 'Conecte os componentes seguindo este esquema',
    details: [
      'Relé VCC → Arduino 5V',
      'Relé GND → Arduino GND',
      'Relé IN → Arduino pino digital 2',
      'Sensor de umidade VCC → Arduino 3.3V',
      'Sensor de umidade GND → Arduino GND',
      'Sensor de umidade OUT → Arduino pino analógico A0',
    ],
  },
  {
    id: 3,
    title: 'Configurar Broker MQTT',
    description: 'Configure um broker MQTT para comunicação',
    details: [
      'Opção 1: Use um broker público (test.mosquitto.org)',
      'Opção 2: Instale o Mosquitto localmente',
      'Opção 3: Use um serviço cloud (HiveMQ, CloudMQTT)',
      'Anote o endereço do broker e porta (geralmente 1883)',
      'Configure usuário e senha se necessário',
    ],
  },
  {
    id: 4,
    title: 'Configurar Arduino IDE',
    description: 'Prepare o ambiente de desenvolvimento',
    details: [
      'Baixe e instale Arduino IDE (https://arduino.cc)',
      'Para ESP32/ESP8266: Adicione suporte na IDE',
      'Vá em File → Preferences',
      'Adicione URL: https://arduino.esp8266.com/stable/package_esp8266com_index.json',
      'Ou para ESP32: https://dl.espressif.com/dl/package_esp32_index.json',
      'Instale as bibliotecas: PubSubClient, WiFi (ESP) ou WiFiNINA (Arduino)',
    ],
  },
  {
    id: 5,
    title: 'Upload do Firmware',
    description: 'Carregue o código no microcontrolador',
    details: [
      'Abra o arquivo firmware/esp32_irrigation/esp32_irrigation.ino',
      'Configure as credenciais WiFi (SSID e senha)',
      'Configure o endereço do broker MQTT',
      'Configure usuário e senha MQTT',
      'Selecione a placa correta em Tools → Board',
      'Selecione a porta COM correta',
      'Clique em Upload',
    ],
    code: `// Exemplo de configuração no código
const char* ssid = "SeuWiFi";
const char* password = "SuaSenha";
const char* mqtt_server = "test.mosquitto.org";
const int mqtt_port = 1883;
const char* mqtt_user = "usuario";
const char* mqtt_password = "senha";`,
  },
  {
    id: 6,
    title: 'Configurar o Aplicativo',
    description: 'Configure o app para conectar ao broker',
    details: [
      'Abra o arquivo .env na raiz do projeto',
      'Configure EXPO_PUBLIC_MQTT_BROKER com o endereço do broker',
      'Configure EXPO_PUBLIC_MQTT_PORT (geralmente 1883 ou 8883)',
      'Configure EXPO_PUBLIC_MQTT_USERNAME e PASSWORD',
      'Configure EXPO_PUBLIC_WEATHER_API_KEY (OpenWeatherMap)',
      'Reinicie o app após as mudanças',
    ],
    code: `# Exemplo de arquivo .env
EXPO_PUBLIC_MQTT_BROKER=test.mosquitto.org
EXPO_PUBLIC_MQTT_PORT=1883
EXPO_PUBLIC_MQTT_USERNAME=usuario
EXPO_PUBLIC_MQTT_PASSWORD=senha
EXPO_PUBLIC_WEATHER_API_KEY=sua_chave_api`,
  },
  {
    id: 7,
    title: 'Descobrir Dispositivo',
    description: 'Conecte o dispositivo ao aplicativo',
    details: [
      'No app, vá em Configurações → Descobrir Dispositivos IoT',
      'Aguarde enquanto o app procura dispositivos',
      'O dispositivo aparecerá na lista quando conectado',
      'Clique em "Parear Dispositivo"',
      'O LED no Arduino deve piscar confirmando a conexão',
    ],
  },
  {
    id: 8,
    title: 'Testar Irrigação Manual',
    description: 'Faça o primeiro teste do sistema',
    details: [
      'Vá para a tela inicial do app',
      'Verifique se o status está "Conectado"',
      'Clique em "Iniciar Irrigação Manual"',
      'O relé deve acionar (você ouvirá um clique)',
      'A bomba deve ligar',
      'Após 30 segundos, a irrigação para automaticamente',
      'Clique em "Parar Irrigação" para interromper antes',
    ],
  },
  {
    id: 9,
    title: 'Cadastrar Plantas',
    description: 'Registre suas plantas no aplicativo',
    details: [
      'Vá para a aba "Plantas"',
      'Clique no botão "+"',
      'Preencha o nome da planta',
      'Tire uma foto ou escolha da galeria',
      'Configure a frequência de irrigação (em horas)',
      'Salve a planta',
    ],
  },
  {
    id: 10,
    title: 'Criar Agendamentos',
    description: 'Configure irrigação automática',
    details: [
      'Vá para a aba "Agendamentos"',
      'Clique no botão "+"',
      'Selecione a planta',
      'Escolha o horário',
      'Defina a duração (em segundos)',
      'Configure os dias da semana',
      'O sistema cancelará automaticamente se houver previsão de chuva',
    ],
  },
  {
    id: 11,
    title: 'Monitorar o Sistema',
    description: 'Acompanhe o funcionamento',
    details: [
      'Dashboard mostra status em tempo real',
      'Verifique telemetria: umidade do solo e temperatura',
      'Veja previsão do tempo e alertas de chuva',
      'Histórico de irrigações na tela de cada planta',
      'Notificações para eventos importantes',
    ],
  },
  {
    id: 12,
    title: 'Solução de Problemas',
    description: 'Resolva problemas comuns',
    details: [
      'Dispositivo não conecta: Verifique WiFi e credenciais',
      'Broker inacessível: Teste conectividade e porta',
      'Relé não aciona: Verifique conexões e alimentação',
      'App desconecta: Verifique estabilidade do broker',
      'Sensor não lê: Verifique conexão e calibração',
      'Consulte os logs no Monitor Serial da Arduino IDE',
    ],
  },
];

export default function ArduinoSetupScreen() {
  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());

  const toggleStepComplete = (stepId: number) => {
    const newCompleted = new Set(completedSteps);
    if (newCompleted.has(stepId)) {
      newCompleted.delete(stepId);
    } else {
      newCompleted.add(stepId);
    }
    setCompletedSteps(newCompleted);
  };

  const goToNextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const goToPrevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const step = steps[currentStep];
  const isStepCompleted = completedSteps.has(step.id);

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          title: 'Tutorial Arduino',
          headerLeft: () => (
            <TouchableOpacity onPress={() => router.back()}>
              <ChevronLeft size={24} color={colors.text.primary} />
            </TouchableOpacity>
          ),
        }}
      />

      <View style={styles.progressContainer}>
        <View style={styles.progressBar}>
          <View
            style={[
              styles.progressFill,
              { width: `${((currentStep + 1) / steps.length) * 100}%` },
            ]}
          />
        </View>
        <Text style={styles.progressText}>
          Passo {currentStep + 1} de {steps.length}
        </Text>
      </View>

      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        <View style={styles.stepHeader}>
          <TouchableOpacity
            style={styles.checkButton}
            onPress={() => toggleStepComplete(step.id)}
          >
            {isStepCompleted ? (
              <CheckCircle2 size={32} color={colors.success} />
            ) : (
              <Circle size={32} color={colors.neutral[300]} />
            )}
          </TouchableOpacity>
          <View style={styles.stepHeaderText}>
            <Text style={styles.stepNumber}>Passo {step.id}</Text>
            <Text style={styles.stepTitle}>{step.title}</Text>
          </View>
        </View>

        <Text style={styles.stepDescription}>{step.description}</Text>

        <View style={styles.detailsCard}>
          {step.details.map((detail, index) => (
            <View key={index} style={styles.detailItem}>
              <View style={styles.detailBullet} />
              <Text style={styles.detailText}>{detail}</Text>
            </View>
          ))}
        </View>

        {step.code && (
          <View style={styles.codeCard}>
            <Text style={styles.codeLabel}>Exemplo de código:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <Text style={styles.codeText}>{step.code}</Text>
            </ScrollView>
          </View>
        )}
      </ScrollView>

      <View style={styles.navigation}>
        <TouchableOpacity
          style={[styles.navButton, currentStep === 0 && styles.navButtonDisabled]}
          onPress={goToPrevStep}
          disabled={currentStep === 0}
        >
          <ChevronLeft size={20} color={currentStep === 0 ? colors.neutral[300] : colors.white} />
          <Text style={[styles.navButtonText, currentStep === 0 && styles.navButtonTextDisabled]}>
            Anterior
          </Text>
        </TouchableOpacity>

        <Text style={styles.stepIndicator}>
          {completedSteps.size} / {steps.length} completos
        </Text>

        <TouchableOpacity
          style={[styles.navButton, currentStep === steps.length - 1 && styles.navButtonDisabled]}
          onPress={goToNextStep}
          disabled={currentStep === steps.length - 1}
        >
          <Text style={[styles.navButtonText, currentStep === steps.length - 1 && styles.navButtonTextDisabled]}>
            Próximo
          </Text>
          <ChevronRight size={20} color={currentStep === steps.length - 1 ? colors.neutral[300] : colors.white} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  progressContainer: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  progressBar: {
    height: 6,
    backgroundColor: colors.neutral[200],
    borderRadius: borderRadius.full,
    overflow: 'hidden',
    marginBottom: spacing.xs,
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.primary[600],
    borderRadius: borderRadius.full,
  },
  progressText: {
    ...typography.caption,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: spacing.md,
  },
  stepHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  checkButton: {
    marginRight: spacing.md,
  },
  stepHeaderText: {
    flex: 1,
  },
  stepNumber: {
    ...typography.caption,
    color: colors.primary[600],
    fontWeight: '600' as const,
    textTransform: 'uppercase',
  },
  stepTitle: {
    ...typography.h3,
    color: colors.text.primary,
    marginTop: spacing.xs / 2,
  },
  stepDescription: {
    ...typography.body,
    color: colors.text.secondary,
    marginBottom: spacing.md,
  },
  detailsCard: {
    backgroundColor: colors.card,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    ...shadows.sm,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  detailBullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.primary[600],
    marginTop: spacing.xs,
    marginRight: spacing.sm,
  },
  detailText: {
    ...typography.body,
    color: colors.text.primary,
    flex: 1,
  },
  codeCard: {
    backgroundColor: colors.neutral[900],
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  codeLabel: {
    ...typography.bodySmall,
    color: colors.neutral[300],
    marginBottom: spacing.sm,
  },
  codeText: {
    ...typography.bodySmall,
    fontFamily: 'monospace' as const,
    color: colors.success,
  },
  navigation: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  navButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary[600],
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.md,
    gap: spacing.xs,
  },
  navButtonDisabled: {
    backgroundColor: colors.neutral[200],
  },
  navButtonText: {
    ...typography.button,
    color: colors.white,
  },
  navButtonTextDisabled: {
    color: colors.neutral[400],
  },
  stepIndicator: {
    ...typography.caption,
    color: colors.text.secondary,
    fontWeight: '600' as const,
  },
});
