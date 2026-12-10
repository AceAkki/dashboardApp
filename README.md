# terminalDeck

A dev dashboard for Android that behaves like a terminal. It's the React Native version of my old PWA, DashDeck, with a lot more added. The look is inspired by Watch Dogs ctOS: dark canvas, cyan accents, HUD corners, boot screens.

Everything is stored on the phone. No account, no server of mine.

![platform](https://img.shields.io/badge/platform-Android-3DDC84) ![expo](https://img.shields.io/badge/Expo-SDK%2057-000020) ![license](https://img.shields.io/badge/license-see%20LICENSE-lightgrey)

## Contents

- [The terminal](#the-terminal)
- [Features](#features)
- [Home-screen widgets](#home-screen-widgets)
- [Backup and restore](#backup-and-restore)
- [Stack](#stack)
- [Run it](#run-it)
- [Project layout](#project-layout)
- [Notes](#notes)

## The terminal

The feature that connects all the others. Type instead of tapping through menus:

```
task fix auth bug        add a task
note shipped the login   add to today's standup
snip title |&| code      save a snippet
pomo start|pause|reset   control the timer
go tasks|feed|tools|me   jump to a screen (or a tool by id, like go dns)
start brave|termux|...   open an installed app
help
```

## Features

### Tasks

- Three types (active, P0, done), tags, notes and search across all of them.
- **Checklist** inside a task, with a `[2/5]` progress tag on the card.
- **Links** in the name, note or checklist items are tappable and open in the browser.
- **Pin** a task to keep it at the top of its tab.
- **Reminders** that repeat daily, on weekdays or weekly.
- **Notification buttons**: `+10 MIN`, `TOMORROW` and `DONE`, so you can deal with a reminder without opening the app.
- **Repeating tasks come back.** Mark one done and it returns to its tab, with the checklist cleared, at its next repeat.
- Tap a task to see everything on it, and move or edit it from there. Delete and move have an Undo.

### Tools (19)

| Group | Tools |
|---|---|
| Network | IP and port check, ping, SSL expiry, DNS lookup |
| Security | Hash generator, password/token, UUID, AES-256 encrypt/decrypt |
| Converters | Base64, URL, timestamp, color |
| Developer | JSON formatter, regex tester, diff checker |
| Reference | HTTP status codes, git / JS / Python cheatsheets (tap to copy) |

### Snippets and standup

A snippet vault, and a daily standup note (yesterday / today / blocked).

### Dev feed

Top stories from Hacker News, dev.to and Lobsters, status pages (GitHub, npm, Vercel, Netlify, Render, Docker, Cloudflare, AWS), latest package versions and releases.

### GitHub stats

Your own profile numbers.

### Weather

Hourly and daily forecast, air quality and animations. Uses Open-Meteo, so no API key.

### Pomodoro

25 / 5 / 15, with a long break after four sessions.

### Launcher

Shortcuts for the apps I use (Brave, Firefox, Termux, Tor Browser, Fing and so on), plus quick links and search shortcuts.

### Boot screens

Linux, CTOS or QCK. Pick one in your profile.

## Home-screen widgets

| Widget | What it does |
|---|---|
| Tasks list | Your open tasks with a Done button and Undo, switchable between current and priority |
| Task count (active / P0) | A number you can see at a glance |
| Add task | Opens a small pop-up with one text box, adds the task and closes. The app never opens. |
| Pomodoro (bar, card, tile) | Start or pause the timer, skip to the next phase and switch mode from the home screen |

Widgets can be resized, and each one has a preview in the widget picker.

## Backup and restore

- Export everything to a JSON file or the clipboard, and import it later.
- **Auto backup** writes a file to a folder you choose, when one is due.
- **Restore latest** picks the newest backup in that folder.
- Choosing **Replace** on import first saves a safety copy of what you had.
- Imports are cleaned before they are applied, so a bad or edited file can't break the app.

## Stack

Expo (SDK 57), React Native with the new architecture, React Compiler, Expo Router, Zustand (persisted in AsyncStorage), TypeScript, `react-native-android-widget`.

## Run it

```
npm install
npx expo run:android
```

Notifications, widgets and the home-screen pop-up don't work in Expo Go, so use a dev build.

Release APK:

```
npx expo prebuild --clean --platform android
cd android
./gradlew assembleRelease
```

Run `prebuild` again after changing `app.json` or anything in `plugins/`, since widgets, the add-task pop-up and the notification buttons are set up at build time.

### Windows

Keep the project in a short path like `E:\td`. The native build fails on long folder names (260 character limit). If it still fails on a path error, turn on long paths in Windows (`LongPathsEnabled`) and use CMake 3.31.6 by adding `android.cmakeVersion=3.31.6` to `android/gradle.properties`.

## Project layout

```
src/app/            screens (expo-router)
src/features/       one folder per feature: tasks, tools, devfeed, weather, pomodoro, widgets ...
src/components/ctos/ the shared ctOS look: buttons, panels, sheets, inputs
src/style/          colours and text styles
src/global/         backup, notifications, snooze and other app-wide code
plugins/            Expo config plugins (add-task pop-up, package queries)
```

## Notes

- Reminders need "Alarms & reminders" switched on for the app in Android settings, otherwise they can show up late.
- On Xiaomi, Realme, Oppo and Vivo you also have to allow autostart and set battery to unrestricted, or the phone kills the alarms.
- A repeating task marked done returns when the app next opens or a reminder arrives, not at the exact second of its repeat.
- Android only for now.