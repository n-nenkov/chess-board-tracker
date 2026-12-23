[Ход по ход](../../README.md) &nbsp; / &nbsp; [Собствен APK](../../docs/BUILD.md) &nbsp; / &nbsp; **GitHub Actions**

# Какво проверява GitHub

[android.yml](android.yml) е списък със задачи за компютъра, който GitHub предоставя при всяко изпълнение. Той използва Linux, Node.js 24 и Java 21.

1. `npm ci` изтегля версиите от [package-lock.json](../../package-lock.json).
2. `npm run build` първо проверява типовете и [четирите серии кадри](../../tests/README.md). При грешка процесът спира.
3. Expo подготвя проекта. [apk.mjs](../../apk.mjs) пуска Gradle и проверява дали APK съществува.

## Къде е резултатът

В [Actions → Android APK](https://github.com/n-nenkov/chess-board-tracker/actions/workflows/android.yml) отвори успешно изпълнение. Под **Artifacts** пакетът `chess-android` се пази седем дни. За игра използвай [подписаното издание](https://github.com/n-nenkov/chess-board-tracker/releases/latest).

Ако имаш права за запис, избери **Run workflow**, посочи клона и потвърди. Същата процедура започва автоматично при изпращане на Git таг, започващ с `v`. Обикновените промени в кода и документацията не задействат билд.
