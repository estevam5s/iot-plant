# 🌱 SmartPlant - Sistema Inteligente de Irrigação IoT

[![React Native](https://img.shields.io/badge/React%20Native-0.79-blue.svg)](https://reactnative.dev/)
[![Expo](https://img.shields.io/badge/Expo-53-black.svg)](https://expo.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-blue.svg)](https://www.typescriptlang.org/)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

Aplicativo móvel completo de **irrigação automatizada** com integração IoT (ESP32/ESP8266), controle via **MQTT**, cancelamento inteligente baseado em **previsão do tempo**, e monitoramento em tempo real.

## 🎯 Sobre o Projeto

**SmartPlant** é um sistema completo de irrigação inteligente que conecta seu smartphone ao hardware IoT para automatizar o cuidado com suas plantas. O sistema:

✅ **Controla irrigação remotamente** via smartphone  
✅ **Agenda irrigações automáticas** com dias e horários personalizados  
✅ **Cancela irrigação automaticamente** se houver previsão de chuva  
✅ **Monitora saúde das plantas** com score baseado em dados reais  
✅ **Envia notificações push** para eventos importantes  
✅ **Lê sensores em tempo real** (umidade do solo, temperatura)  
✅ **Armazena histórico** de todas as irrigações  
✅ **Funciona offline** com sincronização automática  

## ✨ Funcionalidades Principais

### 📱 Aplicativo Mobile
- **Autenticação Completa**: Login, cadastro e recuperação de senha
- **Dashboard em Tempo Real**: Status do dispositivo, clima e telemetria
- **Controle Manual**: Inicie e pare irrigação remotamente
- **Gerenciamento de Plantas**: 
  - Cadastro com foto (câmera ou galeria)
  - Monitoramento de saúde (score 0-100)
  - Histórico de irrigação
  - Frequência personalizada de rega
- **Agendamentos Inteligentes**:
  - Configure horários e dias da semana
  - Cancelamento automático baseado em clima
  - Notificações antes da irrigação
- **Previsão do Tempo**: Integração com OpenWeatherMap
- **Notificações Push**: Alertas de eventos importantes
- **Funciona Offline**: Sincronização automática ao reconectar

### 🔧 Hardware/Firmware
- **ESP32/ESP8266**: Controle de relé para bomba/válvula
- **Comunicação MQTT**: Latência ultra-baixa
- **Sensores Opcionais**:
  - Umidade do solo (analógico)
  - Temperatura e umidade ambiente (DHT22)
  - Nível de água
- **Proteção de Segurança**: Tempo máximo de irrigação
- **Telemetria Automática**: Envio periódico de dados

### 🎨 Design e UX
- **Interface Moderna**: Inspirada em apps de smart home (Nest, Philips Hue)
- **Gradientes**: Cores naturais (verde/azul)
- **Animações Suaves**: Feedback visual em todas as interações
- **Responsivo**: Funciona perfeitamente em tablets e celulares
- **Acessível**: Suporte a modo claro/escuro (futuro)

## 🚀 Início Rápido

### Pré-requisitos

- Node.js 18+ e Bun
- Expo Go app (iOS/Android)
- Conta OpenWeatherMap (gratuita)
- ESP32 ou ESP8266
- Relé 5V + componentes básicos

### Instalação

```bash
# 1. Clone o repositório
git clone <YOUR_GIT_URL>
cd <YOUR_PROJECT_NAME>

# 2. Instale as dependências
bun install

# 3. Configure as variáveis de ambiente
cp .env.example .env
# Edite .env com suas credenciais

# 4. Inicie o app
bun start

# 5. Escaneie o QR code com Expo Go
```

### Configuração Rápida do Hardware

```cpp
// No arquivo firmware/esp32_irrigation/esp32_irrigation.ino
const char* ssid = "SEU_WIFI";
const char* password = "SUA_SENHA";
const char* mqtt_server = "broker.hivemq.com"; // Mesmo do .env
```

**📖 Para instruções detalhadas, veja [SETUP.md](SETUP.md)**

## 📡 Arquitetura do Sistema

```
┌─────────────┐      MQTT        ┌──────────────┐      GPIO      ┌─────────┐
│  Aplicativo │ ◄──WebSocket────► │ ESP32/ESP8266│ ────────────► │  Relé   │
│   Mobile    │   (Broker MQTT)   │   Firmware   │               │ (Bomba) │
└─────────────┘                   └──────────────┘               └─────────┘
       │                                  │
       │                                  │
       ▼                                  ▼
┌─────────────┐                   ┌──────────────┐
│   Weather   │                   │   Sensores   │
│     API     │                   │ (Umidade/Temp)│
└─────────────┘                   └─────���────────┘
```

### Fluxo de Dados

1. **App → MQTT Broker**: Publica comandos (`START_IRRIGATION`, `STOP_IRRIGATION`)
2. **MQTT Broker → ESP**: Encaminha comandos para o dispositivo
3. **ESP**: Ativa/desativa relé e lê sensores
4. **ESP → MQTT Broker**: Publica status e telemetria
5. **MQTT Broker → App**: Recebe atualizações em tempo real
6. **App → Weather API**: Busca previsão do tempo
7. **App**: Decide se cancela irrigação agendada

## 📊 Tópicos MQTT

| Tópico | Direção | Descrição | Payload Exemplo |
|--------|---------|-----------|-----------------|
| `plant/irrigation/command` | App → ESP | Comandos de controle | `{"action":"START_IRRIGATION","durationSeconds":30}` |
| `plant/irrigation/status` | ESP → App | Status do dispositivo | `{"online":true,"status":"idle","lastIrrigationTime":"..."}` |
| `plant/irrigation/telemetry` | ESP → App | Dados dos sensores | `{"timestamp":"...","soilMoisture":45,"temperature":25}` |
| `plant/irrigation/error` | ESP → App | Mensagens de erro | `{"error":"Erro na bomba","timestamp":"..."}` |

## 🛠️ Stack Tecnológica

### Frontend (App)
- **React Native 0.79** - Framework mobile cross-platform
- **Expo 53** - Plataforma de desenvolvimento
- **TypeScript 5.8** - Type safety
- **Expo Router** - File-based navigation
- **React Query** - Server state management
- **paho-mqtt** - Cliente MQTT WebSocket
- **expo-location** - Acesso à localização
- **expo-notifications** - Push notifications
- **expo-image-picker** - Câmera e galeria
- **Lucide React Native** - Ícones

### Backend/Firmware
- **ESP32/ESP8266** - Microcontrolador WiFi
- **Arduino IDE** - Ambiente de desenvolvimento
- **PubSubClient** - Biblioteca MQTT
- **ArduinoJson** - Parser JSON
- **WiFi.h** - Conectividade WiFi

### Serviços Externos
- **MQTT Broker** (HiveMQ ou Mosquitto)
- **OpenWeatherMap API** - Previsão do tempo

## 📁 Estrutura do Projeto

```
├── app/                        # Telas do app (Expo Router)
│   ├── (tabs)/                # Navegação por abas
│   │   ├── index.tsx          # 🏠 Dashboard
│   │   ├── plants.tsx         # 🌿 Lista de plantas
│   │   ├── schedules.tsx      # 📅 Agendamentos
│   │   └── settings.tsx       # ⚙️ Configurações
│   ├── auth/                  # Telas de autenticação
│   │   ├── login.tsx          # Login
│   │   ├── signup.tsx         # Cadastro
│   │   └── forgot-password.tsx # Recuperar senha
│   └── _layout.tsx            # Layout principal
├── contexts/                  # Contextos React
│   ├── AuthContext.tsx        # Autenticação de usuário
│   └── PlantContext.tsx       # Gerenciamento de plantas e IoT
├── services/                  # Serviços externos
│   ├── mqtt.service.ts        # Cliente MQTT (WebSocket)
│   ├── weather.service.ts     # API OpenWeatherMap
│   └── notification.service.ts # Push notifications
├── types/                     # Definições TypeScript
│   └── index.ts               # Tipos globais
├── constants/                 # Constantes
│   └── theme.ts               # Cores, espaçamentos, tipografia
├── firmware/                  # Código do ESP32/ESP8266
│   └── esp32_irrigation/      # Projeto Arduino
│       └── esp32_irrigation.ino
├── assets/                    # Recursos estáticos
│   └── images/                # Ícones e imagens
├── .env.example               # Exemplo de variáveis de ambiente
├── SETUP.md                   # 📘 Guia de configuração detalhado
├── app.json                   # Configuração do Expo
├── package.json               # Dependências
└── tsconfig.json              # Configuração TypeScript
```

## 🎮 Como Usar

### 1. Primeiro Acesso
1. Abra o app e faça login/cadastro
2. Conceda permissões (localização, notificações, câmera)
3. Verifique se o dispositivo ESP está conectado (Dashboard)

### 2. Adicionar uma Planta
1. Vá para aba "Plantas"
2. Toque no botão "+"
3. Tire uma foto ou escolha da galeria
4. Preencha nome, espécie e frequência de rega
5. Salve

### 3. Criar Agendamento
1. Vá para aba "Agendamentos"
2. Toque no botão "+"
3. Selecione a planta
4. Configure horário, dias da semana e duração
5. Ative "Cancelar se houver chuva"
6. Salve

### 4. Controle Manual
1. No Dashboard, toque em "Iniciar Irrigação Manual"
2. A bomba liga por 30 segundos (padrão)
3. Você pode parar a qualquer momento
4. Receba notificação quando concluir

### 5. Monitorar Saúde das Plantas
- O app calcula automaticamente um score de saúde (0-100)
- Baseado em: última irrigação, frequência desejada, umidade do solo
- Verde (80-100): Saudável
- Amarelo (50-79): Atenção
- Vermelho (0-49): Precisa de cuidados

## 🔧 Configuração Avançada

### MQTT com Autenticação

```env
EXPO_PUBLIC_MQTT_BROKER=seu_broker.com
EXPO_PUBLIC_MQTT_USERNAME=usuario
EXPO_PUBLIC_MQTT_PASSWORD=senha
EXPO_PUBLIC_MQTT_USE_SSL=true
```

### Adicionar Sensor DHT22

```cpp
// No firmware
#include <DHT.h>
#define DHTPIN 4
#define DHTTYPE DHT22
DHT dht(DHTPIN, DHTTYPE);

void publishTelemetry() {
  // ... código existente
  doc["temperature"] = dht.readTemperature();
  doc["humidity"] = dht.readHumidity();
  // ...
}
```

### Alterar Tempo Máximo de Irrigação

```cpp
// No firmware (padrão: 10 minutos)
#define MAX_IRRIGATION_TIME 300000  // 5 minutos em ms
```

## 📱 Capturas de Tela

> *Adicione screenshots do app aqui*

## 🤝 Contribuindo

Contribuições são bem-vindas! Para mudanças importantes:

1. Fork o projeto
2. Crie uma branch (`git checkout -b feature/NovaFuncionalidade`)
3. Commit suas mudanças (`git commit -m 'Adiciona nova funcionalidade'`)
4. Push para a branch (`git push origin feature/NovaFuncionalidade`)
5. Abra um Pull Request

## 🐛 Reportar Bugs

Encontrou um bug? [Abra uma issue](../../issues) com:

- Descrição do problema
- Passos para reproduzir
- Comportamento esperado vs atual
- Screenshots (se aplicável)
- Versão do app e sistema operacional

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

## 👨‍💻 Autor

Criado com ❤️ usando [Rork](https://rork.com)

## 📚 Recursos Adicionais

- [Documentação Completa de Setup](SETUP.md)
- [Expo Documentation](https://docs.expo.dev/)
- [React Native Docs](https://reactnative.dev/docs/getting-started)
- [MQTT Protocol](https://mqtt.org/)
- [OpenWeatherMap API](https://openweathermap.org/api)
- [ESP32 Arduino Core](https://docs.espressif.com/projects/arduino-esp32/en/latest/)

## ⭐ Roadmap

- [ ] Suporte a múltiplos dispositivos
- [ ] Gráficos de histórico de umidade
- [ ] Integração com assistentes de voz (Alexa, Google)
- [ ] Time-lapse das plantas
- [ ] Modo escuro
- [ ] Backup na nuvem
- [ ] Compartilhamento de plantas com outros usuários
- [ ] Widget para iOS/Android
- [ ] Apple Watch / Wear OS support

---

**Versão:** 1.0.0  
**Data:** Janeiro 2025  

Se este projeto foi útil para você, considere dar uma ⭐!
