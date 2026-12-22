#include "core.h"
#include "config.h"

#include <ESPmDNS.h>
#include <WiFi.h>
#include <WiFiManager.h>

static WiFiManager wm;
static bool portalRunning = false;
static const char *kSetupAp = "AtomS3R-Setup";

/** After a power cut the router can boot slower than this device, so keep trying. */
static bool joinSavedWifi(uint32_t forMs) {
  wm.setEnableConfigPortal(false);
  const uint32_t start = millis();
  bool ok = false;
  while (!(ok = wm.autoConnect(kSetupAp)) && millis() - start < forMs) {
    Serial.println("[wifi] saved network not available yet — retrying");
    delay(2000);
  }
  wm.setEnableConfigPortal(true);
  return ok;
}

/** The setup network has no password; don't let it accept firmware (WiFiManager does by default). */
static void blockPortalFirmwareUpload() {
  auto refuse = []() { wm.server->send(404, "text/plain", "Not available"); };
  wm.server->on("/update", refuse);
  wm.server->on("/u", refuse);
}

void wifiBegin() {
  WiFi.mode(WIFI_STA);

  wm.setConfigPortalBlocking(true);
  wm.setConnectTimeout(20);
  wm.setWebServerCallback(blockPortalFirmwareUpload);
  wm.setTitle("AtomS3R Setup");
  wm.setHostname("atoms3r");

  // First boot: open the setup network and wait. After that: join the saved WiFi, and offer
  // setup for 3 minutes only if it stays away (say, a new router), then restart and try again.
  const bool configured = wm.getWiFiIsSaved();
  wm.setConfigPortalTimeout(configured ? 180 : 0);
  const bool ok = (configured && joinSavedWifi(5 * 60 * 1000)) || wm.autoConnect(kSetupAp);
  if (!ok) {
    Serial.println("[wifi] portal failed / timed out — restarting");
    delay(2000);
    ESP.restart();
  }

  Serial.printf("[wifi] connected to %s  ip=%s\n", WiFi.SSID().c_str(),
                WiFi.localIP().toString().c_str());

  if (MDNS.begin("atoms3r")) {
    MDNS.addService("http", "tcp", 80);
    Serial.println("[wifi] open http://atoms3r.local/");
  } else {
    Serial.println("[wifi] mDNS failed — use the IP address instead");
  }
}

void wifiLoop() {
  if (portalRunning) {
    wm.process();
  }
}

bool wifiIsConnected() { return WiFi.status() == WL_CONNECTED; }

String wifiIp() { return WiFi.localIP().toString(); }

String wifiSsid() { return WiFi.SSID(); }

void wifiOpenPortal() {
  Serial.println("[wifi] opening setup portal (AtomS3R-Setup)");
  portalRunning = true;
  wm.setConfigPortalBlocking(false);
  wm.setConfigPortalTimeout(180);
  wm.startConfigPortal(kSetupAp);
}
