# BloomCraft
**BloomCraft** is an interactive web application developed as part of a university project. The app allows users to combine various 3D flowers—such as roses, tulips, daisies, daffodils, and more—to design their own **custom digital flower bouquets**.

The 3D visualization is powered by [Three.js](https://threejs.org/) and runs directly in the browser.

---

## Features

- Choose from multiple flower types
- Customize flower colors in real-time
- Arrange flowers into bouquets
- Animated ribbons and flower motion (can be disabled)
- Interactive flower editor panel
- Record animated GIFs of your bouquet
- Lightweight, modular design

---

## Getting started

Modern browsers restrict ES6 module loading via `file://`, so a local server is required. We've included a minimal Python script to make this easy.

- **Python 3** installed on your system (default on macOS/Linux; easily installed on Windows)

### ▶ Start the App

From your terminal or command prompt, run:

```bash
python server.py
```

Then open http://localhost:8000 in your browser.

## Files Overview

The BloomCraft project is split into multiple files and folders for better organization and scalability:

- `index.html` – The main HTML file that loads the 3D application in the browser.

- `main.js` – Handles the setup of the Three.js scene, camera, lighting, rendering loop, and GUI integration.

- `ui/ui.js` – Handles User interaction logic (rotation, toggles, GIFs).

- `ui/flowerEditor.js` – Include UI & logic for editing flowers.

- `flowers folder` – Contains individual JavaScript files for each flower type (e.g. rose.js, tulip.js, daisy.js). Each file exports a function to create that specific flower as a Three.js mesh or group.

- `animated_Flowers folder` – Contains individual JavaScript files for different flower types with animations.

- `libs folder` – Includes the GIF generation utility used by UI.

- `style.css` – For custom CSS styles if needed later.

- `server.py` – A lightweight Python script that starts a local development server so the project can be run in the browser.

- `z_documents folder` - Includes the pictures and documents to explain or show the application.

This modular setup makes it easy to add new flowers or update existing ones without touching the core application logic.


## Support
For help or feedback please contact us:
Johanna Luise König: johanna.koenig@students.hs-mainz.de

## Authors and acknowledgment
The development team consists of three Master of Science computer science students. The idea and initialization of the project came from Johanna Luise König. The individual members have achieved the following:

 - Ibrahim Albarri: Edited animation_scene.js, created texture-folder and animated_Flowers-folder
 - Parnian Rahmani: Edited lily.js, daisy.js, lavender.js
 - Johanna Luise König: Initialized project and structure, created main.js, server.py, index.html, style.css, UI-Folder, z_documents-folder, libs-folder, rose.js, hyacinth.js, daffodil.js, tulip.js, README.md

 A big thank you to those involved at Mainz University of Applied Sciences who made this project possible and to ChatGPT, who was a constant supporter.

## License
MIT

## Project status
This project still has a lot of potential, but is currently not being further developed/improved. It counts as completed.