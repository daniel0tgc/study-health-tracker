#include <napi.h>
#include <string>
#include <thread>
#include <atomic>
#include <memory>
#include <functional>

// Presage SDK includes
// Note: These paths may need adjustment based on your SDK installation
#include <smartspectra/container/foreground_container.hpp>
#include <smartspectra/container/settings.hpp>
#include <physiology/modules/messages/metrics.h>
#include <glog/logging.h>

using namespace presage::smartspectra;
using namespace presage::physiology;

class PresageWrapper : public Napi::ObjectWrap<PresageWrapper> {
public:
  static Napi::Object Init(Napi::Env env, Napi::Object exports);
  PresageWrapper(const Napi::CallbackInfo& info);
  ~PresageWrapper();

private:
  static Napi::FunctionReference constructor;

  Napi::ThreadSafeFunction metricsCallback_;
  std::unique_ptr<container::CpuContinuousRestForegroundContainer> container_;
  std::atomic<bool> isRunning_;
  std::thread processingThread_;
  std::string apiKey_;

  Napi::Value Start(const Napi::CallbackInfo& info);
  Napi::Value Stop(const Napi::CallbackInfo& info);
  Napi::Value SetMetricsCallback(const Napi::CallbackInfo& info);
  Napi::Value GetStatus(const Napi::CallbackInfo& info);

  void InitializeContainer();
  void RunContainer();
  void OnMetricsReceived(const MetricsBuffer& metrics, int64_t timestamp);
};

Napi::FunctionReference PresageWrapper::constructor;

Napi::Object PresageWrapper::Init(Napi::Env env, Napi::Object exports) {
  Napi::Function func = DefineClass(env, "PresageWrapper", {
    InstanceMethod("start", &PresageWrapper::Start),
    InstanceMethod("stop", &PresageWrapper::Stop),
    InstanceMethod("setMetricsCallback", &PresageWrapper::SetMetricsCallback),
    InstanceMethod("getStatus", &PresageWrapper::GetStatus),
  });

  constructor = Napi::Persistent(func);
  constructor.SuppressDestruct();

  exports.Set("PresageWrapper", func);
  return exports;
}

PresageWrapper::PresageWrapper(const Napi::CallbackInfo& info)
  : Napi::ObjectWrap<PresageWrapper>(info), isRunning_(false) {
  Napi::Env env = info.Env();

  if (info.Length() < 1 || !info[0].IsString()) {
    Napi::TypeError::New(env, "API key (string) required").ThrowAsJavaScriptException();
    return;
  }

  apiKey_ = info[0].As<Napi::String>().Utf8Value();

  // Initialize Google Logging (required by Presage SDK)
  if (!google::IsInitialized()) {
    google::InitGoogleLogging("presage-wrapper");
    FLAGS_alsologtostderr = false; // Don't log to stderr in Node.js
  }
}

PresageWrapper::~PresageWrapper() {
  Stop(Napi::CallbackInfo(nullptr, {}));
}

void PresageWrapper::InitializeContainer() {
  try {
    // Create settings
    container::settings::Settings<
      container::settings::OperationMode::Continuous,
      container::settings::IntegrationMode::Rest
    > settings;

    // Configure camera
    settings.video_source.device_index = 0;
    settings.video_source.capture_width_px = 1280;
    settings.video_source.capture_height_px = 720;
    settings.video_source.codec = presage::camera::CaptureCodec::MJPG;
    settings.video_source.auto_lock = true;

    // Basic settings
    settings.headless = true; // No GUI in Node.js
    settings.enable_edge_metrics = true;
    settings.verbosity_level = 0; // Minimal logging

    // Continuous mode buffer
    settings.continuous.preprocessed_data_buffer_duration_s = 0.5;

    // API key for REST
    settings.integration.api_key = apiKey_;

    // Create container
    container_ = std::make_unique<container::CpuContinuousRestForegroundContainer>(settings);

    // Set up metrics callback
    auto status = container_->SetOnCoreMetricsOutput(
      [this](const MetricsBuffer& metrics, int64_t timestamp) {
        this->OnMetricsReceived(metrics, timestamp);
        return absl::OkStatus();
      }
    );

    if (!status.ok()) {
      throw std::runtime_error("Failed to set metrics callback: " + status.message());
    }

    // Set up status callback (optional, for debugging)
    container_->SetOnStatusChange(
      [](StatusValue imaging_status) {
        // Status updates can be logged if needed
        return absl::OkStatus();
      }
    );

  } catch (const std::exception& e) {
    throw std::runtime_error("Failed to initialize Presage container: " + std::string(e.what()));
  }
}

void PresageWrapper::OnMetricsReceived(const MetricsBuffer& metrics, int64_t timestamp) {
  if (!metricsCallback_) {
    return;
  }

  float heartRate = 0.0f;
  float breathingRate = 0.0f;

  // Extract heart rate (pulse)
  if (!metrics.pulse().rate().empty()) {
    heartRate = metrics.pulse().rate().rbegin()->value();
  }

  // Extract breathing rate
  if (!metrics.breathing().rate().empty()) {
    breathingRate = metrics.breathing().rate().rbegin()->value();
  }

  // Only send if we have valid data
  if (heartRate > 0 && breathingRate > 0) {
    auto callback = [heartRate, breathingRate](Napi::Env env, Napi::Function jsCallback) {
      Napi::Object metricsObj = Napi::Object::New(env);
      metricsObj.Set("heartRate", Napi::Number::New(env, heartRate));
      metricsObj.Set("breathingRate", Napi::Number::New(env, breathingRate));
      metricsObj.Set("timestamp", Napi::Number::New(env, static_cast<double>(timestamp) / 1000.0)); // Convert to milliseconds

      jsCallback.Call({metricsObj});
      return Napi::ThreadSafeFunction::CallbackStatus::OK;
    };

    metricsCallback_.BlockingCall(callback);
  }
}

void PresageWrapper::RunContainer() {
  if (!container_) {
    return;
  }

  try {
    auto status = container_->Initialize();
    if (!status.ok()) {
      // Error handling - could emit to Node.js
      return;
    }

    status = container_->Run();
    if (!status.ok() && status.code() != absl::StatusCode::kCancelled) {
      // Error handling
    }
  } catch (const std::exception& e) {
    // Error handling
  }
}

Napi::Value PresageWrapper::Start(const Napi::CallbackInfo& info) {
  Napi::Env env = info.Env();

  if (isRunning_.load()) {
    return Napi::Boolean::New(env, false);
  }

  try {
    InitializeContainer();
    isRunning_ = true;

    // Run container in separate thread
    processingThread_ = std::thread(&PresageWrapper::RunContainer, this);

    return Napi::Boolean::New(env, true);
  } catch (const std::exception& e) {
    Napi::Error::New(env, std::string("Failed to start: ") + e.what()).ThrowAsJavaScriptException();
    return env.Null();
  }
}

Napi::Value PresageWrapper::Stop(const Napi::CallbackInfo& info) {
  Napi::Env env = info.Env();

  if (!isRunning_.load()) {
    return Napi::Boolean::New(env, true);
  }

  isRunning_ = false;

  if (container_) {
    // Request cancellation
    container_->Cancel();
  }

  if (processingThread_.joinable()) {
    processingThread_.join();
  }

  container_.reset();
  metricsCallback_.Release();

  return Napi::Boolean::New(env, true);
}

Napi::Value PresageWrapper::SetMetricsCallback(const Napi::CallbackInfo& info) {
  Napi::Env env = info.Env();

  if (info.Length() < 1 || !info[0].IsFunction()) {
    Napi::TypeError::New(env, "Callback function required").ThrowAsJavaScriptException();
    return env.Null();
  }

  Napi::Function callback = info[0].As<Napi::Function>();
  metricsCallback_ = Napi::ThreadSafeFunction::New(
    env,
    callback,
    "MetricsCallback",
    0, // Unlimited queue
    1  // Initial thread count
  );

  return env.Undefined();
}

Napi::Value PresageWrapper::GetStatus(const Napi::CallbackInfo& info) {
  Napi::Env env = info.Env();
  Napi::Object status = Napi::Object::New(env);
  status.Set("isRunning", Napi::Boolean::New(env, isRunning_.load()));
  status.Set("hasApiKey", Napi::Boolean::New(env, !apiKey_.empty()));
  return status;
}

// Module initialization
Napi::Object Init(Napi::Env env, Napi::Object exports) {
  PresageWrapper::Init(env, exports);
  return exports;
}

NODE_API_MODULE(presage_wrapper, Init)
