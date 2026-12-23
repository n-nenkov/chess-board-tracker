![Дървен кон върху зелена тетрадка между лаптоп и телефон до коледни светлини](art/workbench.webp)

<p align="center">
  <a href="../README.md">Ход по ход</a> &nbsp; · &nbsp; <a href="README.md">Как работи</a> &nbsp; · &nbsp; <strong>Създайте свой APK</strong>
</p>

# От кода до телефона

**За игра** ви трябва само [готовият APK за Android](https://github.com/n-nenkov/chess-board-tracker/releases/latest/download/Hod-po-hod.apk). Отворете файла на телефона и потвърдете инсталирането.

**За собствена версия** следвайте трите стъпки по-долу. Накрая ще получите `app-release.apk` — инсталационен файл, който можете да прехвърлите на телефона. След инсталирането можете да изключите лаптопа.

| Работна среда | Свободно място | Връзка |
| --- | --- | --- |
| 64-битов Windows и PowerShell | Около 15 GB | Интернет за изтеглянето |

## 01 &nbsp; Подгответе лаптопа

Инсталирайте инструментите веднъж. Ако вече ги имате, преминете към проверката в стъпка 2.

| Инструмент | Какво да изберете |
| --- | --- |
| [Node.js 24](https://nodejs.org/dist/latest-v24.x/) | Инсталатор `-x64.msi` с npm, версия 24.3 или по-нова от серията 24. |
| [Temurin JDK 21](https://adoptium.net/temurin/releases/?version=21&os=windows&arch=x64&package=jdk) | Windows x64, MSI. Включете **Set JAVA_HOME variable** и **Add to PATH**. |
| [Android Studio](https://developer.android.com/studio) | Завършете началната настройка и отворете **More Actions → SDK Manager**. При отворен проект използвайте **Tools → SDK Manager**. |

В SDK Manager включете **Show Package Details** и запишете пътя от **Android SDK Location**. Изберете следните пакети.

- **SDK Platforms** — Android SDK Platform 37.
- **SDK Tools** — Build-Tools 37.0.0, Platform-Tools, NDK (Side by side) 27.1.12297006 и CMake 3.22.1.

Натиснете **Apply**, прегледайте условията и завършете инсталацията. Вече можете да затворите Android Studio.

## 02 &nbsp; Отворете проекта

[Изтеглете кода като ZIP](https://github.com/n-nenkov/chess-board-tracker/archive/refs/heads/main.zip) и го разархивирайте. Копирайте съдържанието на папката с `package.json` в папка с кратък път, например `C:\chess`. В адресната лента на тази папка напишете `powershell` и натиснете Enter.

Поставете следните редове в прозореца. Ако пътят от SDK Manager е различен, заменете текста между кавичките на първия ред.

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

**Очакван резултат** &nbsp; Node 24, версия на npm, Java 21 и пет пъти **True**. Първата проверка е за папката на проекта, останалите са за пакетите от стъпка 1.

## 03 &nbsp; Създайте и инсталирайте APK

В същия прозорец изпълнете командите една по една. Изчакайте първата да завърши успешно.

```powershell
npm.cmd ci
npm.cmd run build
```

Първата команда изтегля библиотеките. Втората проверява кода и [четирите серии кадри](../tests/README.md). Ако тестовете минат, Expo подготвя Android проекта, а Gradle създава APK.

Ако искате да проследите само проверките, изпълнете `npm.cmd run check` след `npm.cmd ci`. Можете да сравните стъпките с [автоматичния билд в GitHub](../.github/workflows/README.md).

Когато видите **BUILD SUCCESSFUL** след `npm.cmd run build`, отворете папката с резултата.

```powershell
explorer.exe .\android\app\build\outputs\apk\release
```

Проверете датата на `app-release.apk`, копирайте го на телефона и го отворете. Изключете кабела и [запишете първата партия](../README.md). След промяна само в кода повторете `npm.cmd run build`.

> [!IMPORTANT]
> Локалният и публикуваният APK имат различни подписи. Android може да откаже обновяването. Преди да премахнете старата инсталация, запазете важните партии извън приложението. Деинсталирането изтрива записите на телефона.

<details>
<summary><strong>Ако нещо спре · пет бързи проверки</strong></summary>

| Проблем | Какво да направите |
| --- | --- |
| Липсва Node или Java | Отворете нов PowerShell след инсталацията. `JAVA_HOME` трябва да сочи папката на JDK, в която се намира `bin`. |
| `SDK location not found` | Задайте отново `ANDROID_HOME` в текущия прозорец. |
| `ninja` съобщава за дълъг път | Разархивирайте на кратък път без интервали и кирилица. |
| Спрял тест | Изпълнете `npm.cmd test` и отворете посочения кадър в `tests/frames`. |
| Недостатъчна памет | Затворете тежките програми и намалете `--max-workers=2` на `--max-workers=1` в [apk.mjs](../apk.mjs). |

При грешка в Gradle започнете от **What went wrong**. [Помощ за Android SDK](https://developer.android.com/studio/intro/update) · [NDK и CMake](https://developer.android.com/studio/projects/install-ndk)

</details>

---

<p align="center"><a href="README.md">← Как работи</a> &nbsp; ✦ &nbsp; <a href="../README.md">Към първата партия →</a></p>
