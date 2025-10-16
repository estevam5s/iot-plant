# SmartPlant - Guia de Configuração

Sistema completo de irrigação inteligente com IoT usando React Native + Expo e ESP32/ESP8266.

## 📋 Pré-requisitos

### Para o Aplicativo:
- Node.js 18+ e Bun
- Expo Go app no celular (iOS/Android)
- Conta na OpenWeatherMap (para API de clima)

### Para o Hardware:
- ESP32 ou ESP8266
- Relé 5V (para controlar bomba/válvula)
- Sensor de umidade do solo (opcional)
- Fonte de alimentação 5V
- Jumpers e protoboard

## 🚀 Instalação do Aplicativo

### 1. Clone e Configure o Projeto

```bash
# Instalar dependências
bun install

# Copiar arquivo de ambiente
cp .env.example .env
```

### 2. Configurar Variáveis de Ambiente

Edite o arquivo `.env` com suas credenciais:

```env
# MQTT Broker
EXPO_PUBLIC_MQTT_BROKER=broker.hivemq.com
EXPO_PUBLIC_MQTT_PORT=8000
EXPO_PUBLIC_MQTT_USERNAME=
EXPO_PUBLIC_MQTT_PASSWORD=
EXPO_PUBLIC_MQTT_USE_SSL=false

# Weather API
EXPO_PUBLIC_WEATHER_API_KEY=sua_chave_aqui
```

### 3. Obter Chave da API de Clima

1. Acesse [OpenWeatherMap](https://openweathermap.org/api)
2. Crie uma conta gratuita
3. Gere uma API key
4. Cole a chave no arquivo `.env`

### 4. Executar o Aplicativo

```bash
# Iniciar o servidor de desenvolvimento
bun start

# Escanear o QR code com o Expo Go
```

## 🔧 Configuração do Hardware

### Esquema de Conexões (ESP32)

```
ESP32          Componente
-----          ----------
GPIO 5    -->  Relé (IN)
GPIO 34   -->  Sensor Umidade (OUT)
GND       -->  GND comum
3.3V      -->  VCC sensor
5V        -->  VCC relé
```

### Esquema de Conexões (ESP8266)

```
ESP8266        Componente
-------        ----------
D1 (GPIO5) --> Relé (IN)
A0         --> Sensor Umidade (OUT)
GND        --> GND comum
3.3V       --> VCC sensor
5V (Vin)   --> VCC relé
```

## 📝 Upload do Firmware

### 1. Instalar Arduino IDE

1. Baixe [Arduino IDE](https://www.arduino.cc/en/software)
2. Instale os drivers USB (CH340 ou CP2102)

### 2. Configurar Arduino IDE para ESP32/ESP8266

**Para ESP32:**
1. Arquivo > Preferências
2. URLs Adicionais de Gerenciadores de Placas: `https://raw.githubusercontent.com/espressif/arduino-esp32/gh-pages/package_esp32_index.json`
3. Ferramentas > Placa > Gerenciador de Placas
4. Buscar "ESP32" e instalar

**Para ESP8266:**
1. URLs Adicionais: `http://arduino.esp8266.com/stable/package_esp8266com_index.json`
2. Instalar "ESP8266" pelo Gerenciador de Placas

### 3. Instalar Bibliotecas Necessárias

Vá em Sketch > Incluir Biblioteca > Gerenciar Bibliotecas:

- **PubSubClient** (para MQTT)
- **ArduinoJson** (para JSON)
- **WiFi** (já vem com ESP32/ESP8266)

### 4. Configurar o Firmware

Abra `firmware/esp32_irrigation/esp32_irrigation.ino` e edite:

```cpp
// Suas credenciais WiFi
const char* ssid = "SEU_WIFI_SSID";
const char* password = "SUA_SENHA_WIFI";

// Configuração MQTT (use o mesmo do app)
const char* mqtt_server = "broker.hivemq.com";
const int mqtt_port = 1883;
```

### 5. Upload para o ESP

1. Conecte o ESP via USB
2. Selecione a placa correta (Ferramentas > Placa)
3. Selecione a porta COM (Ferramentas > Porta)
4. Clique em "Upload" (→)

### 6. Verificar Funcionamento

1. Abra o Monitor Serial (Ctrl+Shift+M)
2. Configure para 115200 baud
3. Você deve ver:
   ```
   Iniciando Smart Plant Watering System...
   Conectando ao WiFi....
   WiFi conectado!
   IP: 192.168.x.x
   Conectando ao MQTT...Conectado!
   ```

## 🔌 Configuração do Broker MQTT

### Opção 1: HiveMQ (Público - Recomendado para testes)

Já configurado no `.env.example`:
```env
EXPO_PUBLIC_MQTT_BROKER=broker.hivemq.com
EXPO_PUBLIC_MQTT_PORT=8000
```

**Vantagens:** Gratuito, sem configuração
**Desvantagens:** Público (qualquer um pode ver suas mensagens)

### Opção 2: Mosquitto Local (Privado)

1. **Instalar Mosquitto:**
   ```bash
   # Ubuntu/Debian
   sudo apt-get install mosquitto mosquitto-clients
   
   # macOS
   brew install mosquitto
   
   # Windows
   # Baixar de: https://mosquitto.org/download/
   ```

2. **Configurar Mosquitto com WebSockets:**
   
   Edite `/etc/mosquitto/mosquitto.conf`:
   ```
   listener 1883
   protocol mqtt
   
   listener 8000
   protocol websockets
   ```

3. **Iniciar Mosquitto:**
   ```bash
   mosquitto -c /etc/mosquitto/mosquitto.conf
   ```

4. **Atualizar .env:**
   ```env
   EXPO_PUBLIC_MQTT_BROKER=seu_ip_local
   EXPO_PUBLIC_MQTT_PORT=8000
   ```

5. **Atualizar firmware:**
   ```cpp
   const char* mqtt_server = "seu_ip_local";
   const int mqtt_port = 1883;
   ```

## 🧪 Testando o Sistema

### 1. Testar Conexão MQTT

Use o MQTT Explorer ou mosquitto clients:

```bash
# Subscribe para ver mensagens
mosquitto_sub -h broker.hivemq.com -t "plant/irrigation/#"

# Publicar comando de teste
mosquitto_pub -h broker.hivemq.com -t "plant/irrigation/command" \
  -m '{"action":"GET_STATUS"}'
```

### 2. Testar Irrigação Manual

No app:
1. Faça login
2. Vá para o Dashboard
3. Verifique se o dispositivo está "Conectado"
4. Clique em "Iniciar Irrigação Manual"
5. O relé deve acionar (LED acende)

### 3. Testar Agendamento

1. Cadastre uma planta
2. Crie um agendamento
3. Configure horário e dias
4. Ative "Cancelar se houver chuva"
5. O sistema irá verificar o clima automaticamente

## 🐛 Troubleshooting

### Problema: ESP não conecta ao WiFi

**Solução:**
- Verifique SSID e senha
- Use apenas WiFi 2.4GHz (ESP não suporta 5GHz)
- Verifique se o roteador permite novos dispositivos

### Problema: ESP não conecta ao MQTT

**Solução:**
- Verifique se o broker está acessível
- Para broker local, use o IP da máquina
- Desabilite firewall temporariamente para teste
- Verifique se a porta 1883 está aberta

### Problema: App não recebe mensagens MQTT

**Solução:**
- Verifique se está usando a porta WebSocket (8000)
- Confirme que broker suporta WebSockets
- Verifique se os tópicos estão corretos
- Teste a conexão no navegador: `ws://broker.hivemq.com:8000`

### Problema: API de clima não funciona

**Solução:**
- Verifique se a chave API está correta
- Aguarde alguns minutos após criar a chave (demora para ativar)
- Verifique se tem saldo/créditos na conta OpenWeather
- Teste a API no navegador: `https://api.openweathermap.org/data/2.5/weather?q=London&appid=SUA_CHAVE`

### Problema: Notificações não aparecem

**Solução:**
- Verifique permissões do app no sistema
- Para Android: Configurações > Apps > SmartPlant > Notificações
- Para iOS: Ajustes > Notificações > SmartPlant
- Reinicie o app após conceder permissões

### Problema: Localização não funciona

**Solução:**
- Conceda permissão de localização
- Ative GPS/localização no celular
- Para Android: Modo de precisão "Alta"
- Teste em ambiente externo (GPS funciona melhor)

## 📊 Tópicos MQTT Utilizados

- **plant/irrigation/command** - App → ESP (comandos)
- **plant/irrigation/status** - ESP → App (status do dispositivo)
- **plant/irrigation/telemetry** - ESP → App (dados dos sensores)
- **plant/irrigation/error** - ESP → App (erros)

## 🔐 Segurança

Para uso em produção:

1. **Use MQTT com autenticação:**
   ```env
   EXPO_PUBLIC_MQTT_USERNAME=seu_usuario
   EXPO_PUBLIC_MQTT_PASSWORD=sua_senha
   EXPO_PUBLIC_MQTT_USE_SSL=true
   ```

2. **Configure TLS/SSL no broker**

3. **Use broker privado** (não público)

4. **Implemente rate limiting** no firmware

5. **Valide todas as entradas** no ESP

## 📱 Funcionalidades do App

✅ Autenticação (login, cadastro, recuperação de senha)
✅ Dashboard com status em tempo real
✅ Controle manual de irrigação
✅ Cadastro de plantas com fotos
✅ Cálculo de saúde das plantas
✅ Agendamentos automáticos
✅ Cancelamento inteligente baseado em clima
✅ Histórico de eventos
✅ Notificações push
✅ Telemetria de sensores

## 🎯 Próximos Passos

Após configuração básica:

1. Adicione sensores de temperatura e umidade (DHT22)
2. Implemente sensor de nível de água
3. Configure backup automático dos dados
4. Integre com assistentes de voz (Alexa, Google)
5. Adicione câmera para time-lapse das plantas

## 📞 Suporte

Para dúvidas e problemas:
- Abra uma issue no GitHub
- Consulte a documentação completa no README.md
- Verifique os logs no Monitor Serial (ESP) e console do app

---

**Versão:** 1.0.0  
**Data:** 2025  
**Licença:** MIT
