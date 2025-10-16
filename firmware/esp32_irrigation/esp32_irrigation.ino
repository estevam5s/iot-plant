/*
 * ESP32/ESP8266 Smart Plant Watering System
 * Firmware para controle de irrigação via MQTT
 * 
 * Hardware necessário:
 * - ESP32 ou ESP8266
 * - Relé 5V (controla bomba/válvula)
 * - Sensor de umidade do solo (opcional)
 * - Sensor DHT22 de temperatura/umidade (opcional)
 * 
 * Conexões:
 * - Relé: GPIO 5 (D1 no ESP8266)
 * - Sensor umidade solo: GPIO 34 (ADC1_CH6 no ESP32) ou A0 no ESP8266
 * - DHT22: GPIO 4 (D2 no ESP8266)
 */

#include <WiFi.h>
#include <PubSubClient.h>
#include <ArduinoJson.h>

#define RELAY_PIN 5
#define SOIL_MOISTURE_PIN 34
#define MAX_IRRIGATION_TIME 600000

const char* ssid = "SEU_WIFI_SSID";
const char* password = "SUA_SENHA_WIFI";

const char* mqtt_server = "broker.hivemq.com";
const int mqtt_port = 1883;
const char* mqtt_user = "";
const char* mqtt_password = "";

const char* TOPIC_COMMAND = "plant/irrigation/command";
const char* TOPIC_STATUS = "plant/irrigation/status";
const char* TOPIC_TELEMETRY = "plant/irrigation/telemetry";
const char* TOPIC_ERROR = "plant/irrigation/error";
const char* TOPIC_DISCOVERY_REQUEST = "plant/discovery/request";
const char* TOPIC_DISCOVERY_RESPONSE = "plant/discovery/response";

WiFiClient espClient;
PubSubClient client(espClient);

bool irrigating = false;
unsigned long irrigationStartTime = 0;
unsigned long irrigationDuration = 0;
unsigned long lastTelemetryTime = 0;
unsigned long lastStatusTime = 0;
String lastIrrigationTime = "";

void setup() {
  Serial.begin(115200);
  
  pinMode(RELAY_PIN, OUTPUT);
  digitalWrite(RELAY_PIN, LOW);
  
  Serial.println("Iniciando Smart Plant Watering System...");
  
  connectWiFi();
  
  client.setServer(mqtt_server, mqtt_port);
  client.setCallback(mqttCallback);
  
  connectMQTT();
}

void loop() {
  if (!client.connected()) {
    connectMQTT();
  }
  client.loop();
  
  if (irrigating) {
    unsigned long elapsed = millis() - irrigationStartTime;
    
    if (elapsed >= irrigationDuration) {
      stopIrrigation();
      Serial.println("Irrigação concluída por tempo");
    }
    
    if (elapsed >= MAX_IRRIGATION_TIME) {
      stopIrrigation();
      publishError("Tempo máximo de irrigação excedido - sistema de segurança ativado");
      Serial.println("ERRO: Irrigação forçada a parar por segurança");
    }
  }
  
  if (millis() - lastTelemetryTime >= 10000) {
    publishTelemetry();
    lastTelemetryTime = millis();
  }
  
  if (millis() - lastStatusTime >= 30000) {
    publishStatus();
    lastStatusTime = millis();
  }
}

void connectWiFi() {
  Serial.print("Conectando ao WiFi");
  WiFi.begin(ssid, password);
  
  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 30) {
    delay(500);
    Serial.print(".");
    attempts++;
  }
  
  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\nWiFi conectado!");
    Serial.print("IP: ");
    Serial.println(WiFi.localIP());
  } else {
    Serial.println("\nFalha ao conectar WiFi");
  }
}

void connectMQTT() {
  while (!client.connected()) {
    Serial.print("Conectando ao MQTT...");
    
    String clientId = "ESP32_Plant_" + String(random(0xffff), HEX);
    
    if (client.connect(clientId.c_str(), mqtt_user, mqtt_password)) {
      Serial.println("Conectado!");
      
      client.subscribe(TOPIC_COMMAND);
      client.subscribe(TOPIC_DISCOVERY_REQUEST);
      Serial.println("Inscrito nos tópicos de comandos e descoberta");
      
      publishStatus();
    } else {
      Serial.print("Falha, rc=");
      Serial.print(client.state());
      Serial.println(" tentando novamente em 5 segundos");
      delay(5000);
    }
  }
}

void mqttCallback(char* topic, byte* payload, unsigned int length) {
  Serial.print("Mensagem recebida [");
  Serial.print(topic);
  Serial.print("]: ");
  
  String message = "";
  for (unsigned int i = 0; i < length; i++) {
    message += (char)payload[i];
  }
  Serial.println(message);
  
  if (String(topic) == TOPIC_COMMAND) {
    handleCommand(message);
  } else if (String(topic) == TOPIC_DISCOVERY_REQUEST) {
    handleDiscoveryRequest(message);
  }
}

void handleCommand(String message) {
  StaticJsonDocument<256> doc;
  DeserializationError error = deserializeJson(doc, message);
  
  if (error) {
    Serial.print("Erro ao parsear JSON: ");
    Serial.println(error.c_str());
    publishError("JSON inválido recebido");
    return;
  }
  
  const char* action = doc["action"];
  
  if (String(action) == "START_IRRIGATION") {
    int durationSeconds = doc["durationSeconds"] | 30;
    
    if (durationSeconds > 600) {
      publishError("Duração de irrigação muito longa (máx 600s)");
      return;
    }
    
    startIrrigation(durationSeconds * 1000);
    
  } else if (String(action) == "STOP_IRRIGATION") {
    stopIrrigation();
    
  } else if (String(action) == "GET_STATUS") {
    publishStatus();
    
  } else {
    publishError("Comando desconhecido: " + String(action));
  }
}

void startIrrigation(unsigned long duration) {
  if (irrigating) {
    Serial.println("Já está irrigando");
    return;
  }
  
  Serial.println("Iniciando irrigação...");
  irrigating = true;
  irrigationStartTime = millis();
  irrigationDuration = duration;
  
  digitalWrite(RELAY_PIN, HIGH);
  
  lastIrrigationTime = getTimestamp();
  publishStatus();
}

void stopIrrigation() {
  if (!irrigating) {
    return;
  }
  
  Serial.println("Parando irrigação...");
  irrigating = false;
  irrigationStartTime = 0;
  irrigationDuration = 0;
  
  digitalWrite(RELAY_PIN, LOW);
  
  publishStatus();
}

void publishStatus() {
  StaticJsonDocument<256> doc;
  
  doc["online"] = true;
  doc["status"] = irrigating ? "watering" : "idle";
  
  if (!lastIrrigationTime.isEmpty()) {
    doc["lastIrrigationTime"] = lastIrrigationTime;
  }
  
  if (irrigating) {
    unsigned long elapsed = millis() - irrigationStartTime;
    doc["currentDuration"] = elapsed / 1000;
  }
  
  String output;
  serializeJson(doc, output);
  
  client.publish(TOPIC_STATUS, output.c_str());
  Serial.println("Status publicado: " + output);
}

void publishTelemetry() {
  StaticJsonDocument<256> doc;
  
  doc["timestamp"] = getTimestamp();
  
  int soilMoistureRaw = analogRead(SOIL_MOISTURE_PIN);
  int soilMoisturePercent = map(soilMoistureRaw, 4095, 0, 0, 100);
  soilMoisturePercent = constrain(soilMoisturePercent, 0, 100);
  doc["soilMoisture"] = soilMoisturePercent;
  
  String output;
  serializeJson(doc, output);
  
  client.publish(TOPIC_TELEMETRY, output.c_str());
}

void publishError(String errorMessage) {
  StaticJsonDocument<128> doc;
  doc["error"] = errorMessage;
  doc["timestamp"] = getTimestamp();
  
  String output;
  serializeJson(doc, output);
  
  client.publish(TOPIC_ERROR, output.c_str());
  Serial.println("Erro publicado: " + errorMessage);
}

String getTimestamp() {
  unsigned long seconds = millis() / 1000;
  return String(seconds);
}

void handleDiscoveryRequest(String message) {
  Serial.println("Requisição de descoberta recebida");
  
  StaticJsonDocument<256> requestDoc;
  DeserializationError error = deserializeJson(requestDoc, message);
  
  if (error) {
    Serial.print("Erro ao parsear requisição de descoberta: ");
    Serial.println(error.c_str());
    return;
  }
  
  publishDiscoveryResponse();
}

void publishDiscoveryResponse() {
  StaticJsonDocument<384> doc;
  
  String deviceId = "esp32_" + WiFi.macAddress();
  deviceId.replace(":", "");
  
  doc["deviceId"] = deviceId;
  
  #ifdef ESP32
    doc["deviceType"] = "esp32";
  #elif defined(ESP8266)
    doc["deviceType"] = "esp8266";
  #else
    doc["deviceType"] = "arduino";
  #endif
  
  doc["macAddress"] = WiFi.macAddress();
  doc["firmwareVersion"] = "1.0.0";
  doc["ipAddress"] = WiFi.localIP().toString();
  
  JsonArray capabilities = doc.createNestedArray("capabilities");
  capabilities.add("irrigation");
  capabilities.add("soil_moisture");
  capabilities.add("relay_control");
  
  String output;
  serializeJson(doc, output);
  
  client.publish(TOPIC_DISCOVERY_RESPONSE, output.c_str());
  Serial.println("Resposta de descoberta publicada: " + output);
}
