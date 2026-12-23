import { chmodSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

// Gradle сглобява приложението след проверките и подготовката от Expo.
const windows = process.platform === 'win32';
if (!windows) chmodSync('android/gradlew', 0o755);

// Един APK за двата вида ARM телефони. Ограничаваме паралелните задачи за по-слаби лаптопи.
execFileSync(
  windows ? 'gradlew.bat' : './gradlew',
  [
    ':app:assembleRelease',
    '-PreactNativeArchitectures=arm64-v8a,armeabi-v7a',
    '--max-workers=2',
    '--no-daemon',
  ],
  { cwd: 'android', shell: windows, stdio: 'inherit' },
);

const apk = 'android/app/build/outputs/apk/release/app-release.apk';
if (!existsSync(apk)) throw new Error('Липсва файлът ' + apk);
console.log('Готово! Копирай на телефона файла ' + apk);
