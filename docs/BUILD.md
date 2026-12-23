# От изходния код до APK на Windows

Това ръководство е за ученик, който иска сам да създаде инсталационния файл. За игра стига [готовият APK](https://github.com/n-nenkov/chess-board-tracker/releases/latest). APK е файлът, с който Android инсталира приложението.

Ще използваш Windows 10 или 11 с 64-битов процесор, PowerShell и интернет за изтегляне на инструментите. За самия билд не са нужни телефон, емулатор, акаунт в Expo или помощ от AI. Подготви около 15 GB свободно място. При първото стартиране изтеглянето може да отнеме време.

## 1. Инсталирай инструментите

1. Свали [Node.js 24 за Windows x64](https://nodejs.org/dist/latest-v24.x/). Избери инсталатора с край `-x64.msi`. Остави включен npm. Използвай версия 24.3 или по-нова от серията 24.
2. Инсталирай [Temurin JDK 21](https://adoptium.net/temurin/releases/?version=21&os=windows&arch=x64&package=jdk). Избери **JDK**, **x64**, **MSI**. В инсталатора включи **Set JAVA_HOME variable** и **Add to PATH**.
3. Инсталирай [Android Studio](https://developer.android.com/studio). Отвори го веднъж и завърши началната настройка. В началния прозорец избери **More Actions → SDK Manager**. Ако вече си отворил проект, менюто е **Tools → SDK Manager**.

## 2. Подготви Android SDK

SDK е комплектът с инструменти за Android. В горната част на SDK Manager виж **Android SDK Location**. Запиши този път. Във всеки раздел включи **Show Package Details**, за да видиш точните версии.

| Раздел | Отметни |
| --- | --- |
| SDK Platforms | Android SDK Platform 37 от групата с API 37 |
| SDK Tools | Android SDK Build-Tools 37.0.0 |
| SDK Tools | Android SDK Platform-Tools |
| SDK Tools | NDK (Side by side) 27.1.12297006 |
| SDK Tools | CMake 3.22.1 |

Натисни **Apply**. Прочети условията и ако си съгласен, ги приеми. Изчакай **Finish**. Можеш да затвориш Android Studio. Проектът сам изтегля Gradle, програмата за сглобяване на APK.

[Указания за SDK Manager](https://developer.android.com/studio/intro/update) · [Инсталиране на NDK и CMake](https://developer.android.com/studio/projects/install-ndk)

## 3. Свали проекта

1. [Изтегли кода като ZIP](https://github.com/n-nenkov/chess-board-tracker/archive/refs/heads/main.zip).
2. С десен бутон избери **Extract All**. Влез в разархивираната папка, докато видиш `package.json`, `App.tsx` и `apk.mjs` заедно.
3. Копирай **съдържанието** в нова кратка папка, например `C:\chess`. Избягвай вложени папки, интервали и кирилица по пътя заради инструментите за C++.
4. В тази папка щракни върху адресната лента на Explorer, напиши `powershell` и натисни Enter.

## 4. Провери средата

Копирай редовете в същия прозорец. Те променят настройките само за него.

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

Очаквай Node 24, номер на npm, Java 21 и пет пъти **True**. Ако си видял друг път в Android SDK Location, замени текста между кавичките на първия ред с него и повтори проверките. Ако първото True липсва, отвори правилната папка от стъпка 3.

## 5. Създай APK

Изпълни командите една по една. Продължи към втората само след успешен край на първата.

```powershell
npm.cmd ci
npm.cmd run build
```

Първата команда изтегля точните версии на библиотеките от `package-lock.json`. Втората проверява кода, изпитва четирите серии снимки, подготвя папката `android` и стартира Gradle. При грешка процесът спира. При успех виждаш **BUILD SUCCESSFUL** и пътя до файла.

```powershell
Get-Item .\android\app\build\outputs\apk\release\app-release.apk
explorer.exe .\android\app\build\outputs\apk\release
```

Провери датата на файла. При неуспешен нов билд в папката може да е останал стар APK. След промяна само в кода повтори `npm.cmd run build`. След промяна в зависимостите започни с `npm.cmd ci`.

## 6. Провери на своя телефон

Копирай `app-release.apk` с USB в **Downloads**. Отвори го от файловия мениджър и потвърди инсталирането. Ако Android поиска разрешение, дай го само на приложението, с което отваряш файла, и го изключи след това.

Изключи кабела. Отвори **Шах • Ход по ход**, разреши камерата и следвай [първата партия](../README.md). Затвори приложението и го отвори отново. Сравни позицията с физическата дъска и провери **Моите партии**.

> Локалният билд използва учебния ключ от шаблона на Expo. Публикуваният APK има отделен подпис. Android може да откаже обновяване между двата. Преди да премахнеш инсталация, прехвърли важните партии извън приложението. Деинсталирането изтрива локалните записи.

## Ако нещо спре

| Съобщение или признак | Действие |
| --- | --- |
| `node` не е намерен | Затвори PowerShell след инсталацията на Node и отвори нов прозорец от папката на проекта. |
| Windows блокира `npm.ps1` | Пиши `npm.cmd` както в командите горе. |
| `JAVA_HOME` липсва | В папката на Temurin намери директорията, която съдържа `bin\java.exe`. Задай нейния път като `$env:JAVA_HOME` по същия начин като ANDROID_HOME. |
| `SDK location not found` или липсва пакет | Повтори стъпки 2 и 4 в текущия прозорец. |
| `ninja` и твърде дълъг път | Разархивирай изходния код в нова кратка папка и започни от стъпка 4. |
| Грешка с номер на кадър | Пусни `npm.cmd test`. Отвори съответните два кадъра от [тестовете](../tests/README.md) и виж кой ход се е объркал. |
| Липсва памет | Затвори Android Studio и други тежки програми. В `apk.mjs` смени `--max-workers=2` на `--max-workers=1`. |

При грешка от Gradle чети първо раздела **What went wrong**. Последният ред често казва само, че процесът е спрял.
