/// Where the backend runs. The Android emulator reaches your computer at
/// 10.0.2.2; on a phone, pass your computer's address:
///   flutter run --dart-define=API_URL=http://192.168.1.20:3000
const apiBaseUrl = String.fromEnvironment('API_URL', defaultValue: 'http://10.0.2.2:3000');
