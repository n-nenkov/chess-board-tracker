# Създай APK на Windows

[Начало](../README.md) · [Как работи кодът](README.md)

За игра изтегли [готовия APK](https://github.com/n-nenkov/chess-board-tracker/releases/latest/download/Hod-po-hod.apk). За да го сглобиш сам, използвай 64-битов Windows, PowerShell и интернет за изтеглянето. Предвиди около 15 GB свободно място.

## 1. Инсталирай веднъж

- [Node.js 24](https://nodejs.org/dist/latest-v24.x/) с npm. Избери инсталатора `-x64.msi` от версия 24.3 или по-нова в серията 24.
- [Temurin JDK 21](https://adoptium.net/temurin/releases/?version=21&os=windows&arch=x64&package=jdk) за Windows x64. В MSI инсталатора включи **Set JAVA_HOME variable** и **Add to PATH**.
- [Android Studio](https://developer.android.com/studio). Завърши началната настройка, отвори **More Actions → SDK Manager** и включи **Show Package Details**. При отворен проект използвай **Tools → SDK Manager**.

| Раздел | Пакети за проекта |
| --- | --- |
| SDK Platforms | Android SDK Platform 37 |
| SDK Tools | Build-Tools 37.0.0, Platform-Tools, NDK (Side by side) 27.1.12297006 и CMake 3.22.1 |

Запиши пътя от **Android SDK Location**. Избери **Apply**, прегледай условията и завърши инсталацията. Можеш да затвориш Android Studio.

## 2. Отвори проекта и провери настройките

[Свали ZIP с кода](https://github.com/n-nenkov/chess-board-tracker/archive/refs/heads/main.zip) и го разархивирай. Копирай съдържанието на папката с `package.json` в кратък път, например `C:\chess`. В адресната лента на тази папка напиши `powershell` и натисни Enter.

Изпълни редовете в същия прозорец. Ако пътят от SDK Manager е различен, замени текста между кавичките на първия ред.

```powershell
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
node --version
npm.cmd --version
& "$env:JAVA_HOME\bin\java.exe" -version
Test-Path .\package.json
Test-Path "$env:ANDROID_HOME\platforms\android-37\android.jar"
Test-Path "$env:ANDROID_HOME\build-tools\37.0.0\aapt2.exe"
Test-Path "$env:ANDROID_HOME\ndk\27.1.12297006"
Test-Path "$env:ANDROID_HOME\cmake\3.22.1\bin\cmake.exe"
```

Трябва да видиш Node 24, версия на npm, Java 21 и пет пъти **True**. Първата проверка е за папката на проекта, останалите са за пакетите от стъпка 1.

## 3. Сглоби и инсталирай

Изпълни командите една по една. Продължавай само ако предишната е успяла.

```powershell
npm.cmd ci
npm.cmd run build
```

Първата команда изтегля библиотеките. Втората проверява кода и четирите серии кадри, след което Expo подготвя Android проекта, а Gradle създава APK. При успех виждаш **BUILD SUCCESSFUL**. Отвори папката с резултата.

```powershell
explorer.exe .\android\app\build\outputs\apk\release
```

Провери датата на `app-release.apk`, копирай го на телефона и го отвори. Изключи кабела и [запиши първата партия](../README.md). След промяна само в кода повтори `npm.cmd run build`.

> Локалният APK и публикуваният APK имат различни подписи. Ако Android откаже обновяване, първо запази важните партии извън приложението. Деинсталирането изтрива записите на телефона.

## Ако нещо спре

| Проблем | Провери |
| --- | --- |
| Липсва Node или Java | Отвори нов PowerShell след инсталацията. `JAVA_HOME` трябва да сочи папката на JDK, в която се намира `bin`. |
| `SDK location not found` | Задай отново `ANDROID_HOME` в текущия прозорец. |
| `ninja` съобщава за дълъг път | Разархивирай на кратък път без интервали и кирилица. |
| Спрял тест | Изпълни `npm.cmd test` и отвори посочения кадър в `tests/frames`. |
| Недостатъчна памет | Затвори тежките програми и намали `--max-workers=2` на `--max-workers=1` в [apk.mjs](../apk.mjs). |

При грешка в Gradle започни от **What went wrong**. [Помощ за Android SDK](https://developer.android.com/studio/intro/update) · [NDK и CMake](https://developer.android.com/studio/projects/install-ndk)
