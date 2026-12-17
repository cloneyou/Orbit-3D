<div align="center">

# Orbit-3D

**An interactive 3D Earth & orbital telemetry atlas built with vanilla JavaScript, Three.js, and custom GLSL shaders.**

[![Three.js](https://img.shields.io/badge/Three.js-0.169-000000?style=flat-square&logo=threedotjs&logoColor=white)](https://threejs.org/)
[![WebGL](https://img.shields.io/badge/WebGL-GLSL-38bdf8?style=flat-square)](https://www.khronos.org/webgl/)
[![Zero Build](https://img.shields.io/badge/Build-None-10b981?style=flat-square)](#run-on-your-pc-beginners-guide)
[![Instagram Reel](https://img.shields.io/badge/Watch-Reel-E4405F?style=flat-square&logo=instagram&logoColor=white)](https://www.instagram.com/share/EOtt8Q6HS)

**[Live Demo](https://cloneyou.github.io/Orbit-3D/)** · **[Watch Reel](https://www.instagram.com/share/EOtt8Q6HS)** · **[Features](#features)** · **[Run on Your PC](#run-on-your-pc-beginners-guide)**

</div>

---

## Features

- **Bilingual country labels** — Countries worldwide are labeled directly on the globe in **both English and their own native language/script**, with instant search to fly straight to any country.
- **Day/night Earth & political atlas** — Custom GLSL day/night lighting, ocean glint, night-side city lights, drifting clouds with projected shadows, and toggleable political map colors + 3D borders.
- **Orbital system & deep sky** — Five animated satellite orbits with trails, Moon phases, a glowing solar corona, and a Milky Way starfield.
- **Orbital Telemetry HUD** — Collapsible glass panel showing camera altitude and solar longitude, with sliders for Sun angle, Earth rotation, satellite speed, and layer toggles.
- **Zero-build architecture** — Pure HTML, CSS, and vanilla ES6+ JavaScript; no bundler or `npm install` needed.

---

## Project Structure

```text
Orbit-3D/
├── index.html   # App shell, Three.js importmap & HUD
├── style.css    # Full-viewport layout & HUD theme
├── main.js      # Scene, GLSL shaders, map, orbits & labels
├── LICENSE      # MIT License
└── README.md    # Documentation
```

---

## Run on Your PC (Beginner's Guide)

> **Fastest option:** Open the **[Live Demo](https://cloneyou.github.io/Orbit-3D/)** directly in Chrome, Edge, Firefox, or Safari—nothing to install.

If you want to run it locally on your own laptop or PC, follow these steps (you **cannot** just double-click `index.html`, because browsers block ES modules and map downloads from local `file://` paths):

1. **Download the project** — Click the green **Code** button at the top of this page → **Download ZIP**, then extract (unzip) the folder anywhere on your PC.
2. **Open in VS Code** — Install [Visual Studio Code](https://code.visualstudio.com/) if you don't have it. Open VS Code → **File → Open Folder…** → choose the extracted `Orbit-3D` folder (where `index.html` is visible).
3. **Install Live Server** — Open the **Extensions** panel (`Ctrl+Shift+X` on Windows/Linux, `Cmd+Shift+X` on macOS), search **Live Server** (by *Ritwick Dey*), and click **Install**.
4. **Launch it** — Right-click `index.html` → **Open with Live Server** (or click **Go Live** at the bottom-right corner). Your browser opens `Orbit-3D` automatically.
5. **Stop when finished** — Click the port number in the bottom-right VS Code status bar (or press `Alt+L, Alt+C` / `Cmd+L, Cmd+C`) to close the local server.

<details>
<summary><b>Alternative: Run with Python (no VS Code needed)</b></summary>

Open a terminal inside the extracted `Orbit-3D` folder and run:

```bash
# Windows
python -m http.server 8000

# macOS / Linux
python3 -m http.server 8000
```

Then visit `http://localhost:8000` in your browser. Press `Ctrl+C` in the terminal to stop.

</details>

### Quick Controls
- **Drag** to rotate · **Scroll / Pinch** to zoom · **Search** in English or native script to jump to a country · **`−` / `+`** to collapse or expand the HUD.
