<div align="center">

# 🌌 FOCUS

### A distraction-free YouTube study workspace

*One video. One workspace. Zero distractions.*

![React](https://img.shields.io/badge/React-19-61dafb.svg)
![Vite](https://img.shields.io/badge/Vite-8-646cff.svg)
![JavaScript](https://img.shields.io/badge/JavaScript-ES%20Modules-f7df1e.svg)
![Backend](https://img.shields.io/badge/Backend-none-22c55e.svg)
![API key](https://img.shields.io/badge/API%20key-not%20needed-8b5cf6.svg)

<img src="screenshots/notes-beside.png" alt="FOCUS with the video and notes side by side" width="800"/>

</div>

> ### ⚠️ Project status: personal study tool
> YouTube's own buttons and suggestions can still appear inside the player. Notes stay in your browser only.

---

## 🎯 The Problem

You open YouTube to watch one lecture. Twenty minutes later you are watching something else.

| On YouTube | In FOCUS |
|---|---|
| Home feed, sidebar and comments around the video | Your video and your notes |
| Notes live in another app or tab | Notepad next to the video |
| A stray click takes you elsewhere | Lock the video and use the keyboard |

---

## 📸 Screenshots

**Start screen**

![Start screen with a link box](screenshots/home.png)

**Notes under the video**

![Video with the notepad underneath](screenshots/notes-under.png)

---

## ✨ Features

- 🔗 **Paste a link** and watch, with the video title shown below
- 📝 **Auto-saved notes** for each video
- ↔️ **Resizable layout**: drag the divider, or move notes under the video
- 🔒 **Lock video**: the player ignores the mouse
- ⌨️ **Keyboard control** while locked
- 📱 **Responsive** layout for phones

---

## ⚙️ How It Works

```mermaid
flowchart LR
    A([🔗 YouTube link]) --> B[Extract video ID]
    B --> C[YouTube IFrame Player API]
    C --> D([▶️ Video and title])
    B --> E[Notes keyed by video ID]
    E <--> F[(Browser localStorage)]
```

---

## 🚀 Quick Start

```bash
git clone https://github.com/Akash-git47/focus.git
cd focus
npm install
npm run dev
```

`npm test` runs the link-parsing tests. `npm run build` creates the production build.

---

## ⌨️ Keys (while locked, outside text boxes)

| Key | Action |
|---|---|
| `Space` / `K` | Play or pause |
| `←` `→` | Back or forward 5s |
| `J` `L` | Back or forward 10s |
| `↑` `↓` | Volume |
| `M` | Mute |
| `F` | Fullscreen |

---

## 📁 Project Structure

```
src/
├── App.jsx            layout, lock and resizing
├── components/        Player, Notes, UrlForm
├── hooks/usePlayer.js YouTube player lifecycle and controls
└── lib/               link parsing and storage
```

---

## 🗺️ Roadmap

- [ ] Timestamped notes that jump to the moment in the video
- [ ] Download notes as Markdown
