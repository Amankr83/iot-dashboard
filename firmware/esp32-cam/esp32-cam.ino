#include <WiFi.h>
#include "esp_camera.h"
#include <HTTPClient.h>

// ==========================================
// CONFIGURATION
// ==========================================
const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";

// Supabase Configuration
const char* supabase_url = "https://sxayeemwvcktujfipfdk.supabase.co/functions/v1/ingest-meter-data";
const char* supabase_anon_key = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InN4YXllZW13dmNrdHVqZmlwZmRrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQyNjgwNjAsImV4cCI6MjA3OTg0NDA2MH0.waqAfVR1qtOZllLzvxu-8hIchFZWpSh9tpD4GxrYljc";

// Meter ID (Hardcoded for this device)
const char* meter_id = "meter_esp32_01";

// ==========================================
// CAMERA PINS (AI-THINKER Model)
// ==========================================
#define PWDN_GPIO_NUM     32
#define RESET_GPIO_NUM    -1
#define XCLK_GPIO_NUM     0
#define SIOD_GPIO_NUM     26
#define SIOC_GPIO_NUM     27
#define Y9_GPIO_NUM       35
#define Y8_GPIO_NUM       34
#define Y7_GPIO_NUM       39
#define Y6_GPIO_NUM       36
#define Y5_GPIO_NUM       21
#define Y4_GPIO_NUM       19
#define Y3_GPIO_NUM       18
#define Y2_GPIO_NUM       5
#define VSYNC_GPIO_NUM    25
#define HREF_GPIO_NUM     23
#define PCLK_GPIO_NUM     22

void setup() {
  Serial.begin(115200);
  Serial.println();

  // 1. Connect to WiFi
  WiFi.begin(ssid, password);
  Serial.print("Connecting to WiFi");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("");
  Serial.println("WiFi connected");

  // 2. Configure Camera
  camera_config_t config;
  config.ledc_channel = LEDC_CHANNEL_0;
  config.ledc_timer = LEDC_TIMER_0;
  config.pin_d0 = Y2_GPIO_NUM;
  config.pin_d1 = Y3_GPIO_NUM;
  config.pin_d2 = Y4_GPIO_NUM;
  config.pin_d3 = Y5_GPIO_NUM;
  config.pin_d4 = Y6_GPIO_NUM;
  config.pin_d5 = Y7_GPIO_NUM;
  config.pin_d6 = Y8_GPIO_NUM;
  config.pin_d7 = Y9_GPIO_NUM;
  config.pin_xclk = XCLK_GPIO_NUM;
  config.pin_pclk = PCLK_GPIO_NUM;
  config.pin_vsync = VSYNC_GPIO_NUM;
  config.pin_href = HREF_GPIO_NUM;
  config.pin_sscb_sda = SIOD_GPIO_NUM;
  config.pin_sscb_scl = SIOC_GPIO_NUM;
  config.pin_pwdn = PWDN_GPIO_NUM;
  config.pin_reset = RESET_GPIO_NUM;
  config.xclk_freq_hz = 20000000;
  config.pixel_format = PIXFORMAT_JPEG;

  if(psramFound()){
    config.frame_size = FRAMESIZE_UXGA; // UXGA (1600x1200)
    config.jpeg_quality = 10;
    config.fb_count = 2;
  } else {
    config.frame_size = FRAMESIZE_SVGA;
    config.jpeg_quality = 12;
    config.fb_count = 1;
  }

  // Init Camera
  esp_err_t err = esp_camera_init(&config);
  if (err != ESP_OK) {
    Serial.printf("Camera init failed with error 0x%x", err);
    return;
  }
}

void loop() {
  // Take Picture
  Serial.println("Taking picture...");
  camera_fb_t * fb = esp_camera_fb_get();
  if(!fb) {
    Serial.println("Camera capture failed");
    delay(5000);
    return;
  }

  // Upload to Supabase
  Serial.println("Uploading to Supabase...");
  if(WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    
    // Boundary for multipart
    String boundary = "------------------------esp32cam";
    String contentType = "multipart/form-data; boundary=" + boundary;
    
    http.begin(supabase_url);
    http.addHeader("Content-Type", contentType);
    http.addHeader("Authorization", String("Bearer ") + supabase_anon_key);
    
    // Construct Body
    String head = "--" + boundary + "\r\nContent-Disposition: form-data; name=\"meterId\"\r\n\r\n" + meter_id + "\r\n";
    head += "--" + boundary + "\r\nContent-Disposition: form-data; name=\"file\"; filename=\"capture.jpg\"\r\nContent-Type: image/jpeg\r\n\r\n";
    String tail = "\r\n--" + boundary + "--\r\n";

    uint32_t imageLen = fb->len;
    uint32_t extraLen = head.length() + tail.length();
    uint32_t totalLen = imageLen + extraLen;

    // We need to send the data in chunks or use a stream if possible, 
    // but HTTPClient usually takes a string or buffer. 
    // For large images on ESP32, we might need a more manual approach with WiFiClient,
    // but let's try the standard way first. 
    // Note: Allocating a huge buffer for the whole body might crash ESP32.
    // A better way is to use the start/write/end methods of HTTPClient if available, 
    // or raw WiFiClient.
    
    // Using WiFiClient for streaming upload to avoid OOM
    WiFiClient client;
    
    // Parse URL to get host and port
    // (Simplified parsing)
    String url = String(supabase_url);
    int protocolEnd = url.indexOf("://");
    String protocol = url.substring(0, protocolEnd);
    int hostStart = protocolEnd + 3;
    int pathStart = url.indexOf('/', hostStart);
    String host = url.substring(hostStart, pathStart);
    String path = url.substring(pathStart);
    int port = 443; // HTTPS

    WiFiClientSecure secureClient;
    secureClient.setInsecure(); // Skip cert verification for demo

    if (secureClient.connect(host.c_str(), port)) {
      Serial.println("Connected to server");
      
      secureClient.println("POST " + path + " HTTP/1.1");
      secureClient.println("Host: " + host);
      secureClient.println("Authorization: Bearer " + String(supabase_anon_key));
      secureClient.println("Content-Length: " + String(totalLen));
      secureClient.println("Content-Type: " + contentType);
      secureClient.println();
      
      secureClient.print(head);
      
      // Send image data in chunks
      uint8_t *fbBuf = fb->buf;
      size_t fbLen = fb->len;
      size_t bufferSize = 1024;
      for (size_t i = 0; i < fbLen; i += bufferSize) {
        size_t remaining = fbLen - i;
        if (remaining < bufferSize) bufferSize = remaining;
        secureClient.write(fbBuf + i, bufferSize);
      }
      
      secureClient.print(tail);
      
      // Read response
      while (secureClient.connected()) {
        String line = secureClient.readStringUntil('\n');
        if (line == "\r") {
          break;
        }
      }
      String response = secureClient.readString();
      Serial.println("Response: " + response);
      
    } else {
      Serial.println("Connection failed");
    }

  } else {
    Serial.println("WiFi Disconnected");
  }

  esp_camera_fb_return(fb);

  // Wait 30 seconds before next capture
  Serial.println("Waiting 30s...");
  delay(30000);
}
