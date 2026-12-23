# Project Kyoto Next — Gion District Prototype

A new modular Three.js project. It does **not** replace the existing V10 game. Upload this folder as `kyoto-next/` inside the existing `project-kyoto` GitHub repository.

## Run locally

Because this uses JavaScript modules, run it from a local web server (not by opening `index.html` as a file). For example:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000/kyoto-next/` if serving the repository root, or the matching folder URL.

## Publish on GitHub Pages

1. Keep your existing V10 file and `index.html` untouched.
2. In the repository, create a folder named `kyoto-next`.
3. Upload all files and folders from this project into `kyoto-next/`.
4. After GitHub Pages updates, open:
   `https://mayoukh23.github.io/project-kyoto/kyoto-next/`

## Controls

- PC: WASD / arrow keys to move; click-drag the scene to look around.
- Touch: left MOVE joystick; right LOOK joystick.
- Landscape button requests fullscreen and landscape lock where the browser permits it. If unsupported, rotate the phone manually.

## Current milestone and limitations

This is a playable foundation, not a finished AAA game. It contains a stylised procedural Gion blockout, third-person prototype avatar, mobile controls, camera, lighting, and a GLB loading hook. The next production step is to replace the prototype avatar and procedural placeholder architecture with high-quality, properly licensed GLB assets, then profile on target phones.

## Asset pipeline

- Characters: `assets/characters/` (default replacement path: `tourist.glb`)
- Buildings: `assets/buildings/`
- Textures: `assets/textures/`
- Audio: `assets/audio/`
- District code: `worlds/gion/district.js`

Use optimized GLB/glTF assets, compressed textures, sensible texture sizes, and mobile-friendly polygon counts. Do not upload copyrighted models unless you have permission or a licence allowing use.

## Technology

Three.js 0.160.0 via jsDelivr import map. A network connection is required to load Three.js from the CDN. The project is static-hosting friendly and intended for GitHub Pages.
