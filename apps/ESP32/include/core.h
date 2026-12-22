#pragma once

#include <Arduino.h>
#include <WebServer.h>

void wifiBegin();
void wifiLoop();
bool wifiIsConnected();
String wifiIp();
String wifiSsid();
void wifiOpenPortal();

void webBegin(WebServer &server);
void otaBegin(WebServer &server);
void otaLoop();

void mqttBegin();
void mqttLoop();
bool mqttIsConnected();
String mqttStatusText();
// measuredAt: Unix time of the weigh-in, or 0 if the clock wasn't set.
bool mqttPublishWeight(float kg, const char *phase, uint32_t raw, const char *source,
                       uint32_t measuredAt);
bool mqttPublishImpedance(float weightKg, float ohm, uint32_t measuredAt);

void scaleBegin();
void scaleLoop();
String scaleStatusText();
String scaleLastPayloadSummary();  // e.g. "93.70 kg · 597Ω" or "none"
bool scaleReplayLastPayload();     // false if there is no reading or MQTT is down
