# Anim Studio Mobile v0.2.0

A mobile-first, browser-based starter for Android. It does not require Node.js or a laptop to preview.

## Run it on Android (free)
1. Download and extract the ZIP on your phone.
2. Upload the extracted folder to a static hosting provider that offers a free tier, or open it in a browser-based coding workspace that serves static files.
3. Keep `index.html`, `manifest.webmanifest`, `sw.js`, and `src/app.js` in the same relative structure.
4. Open the hosted HTTPS URL in Chrome. Use the browser menu > Add to Home screen if desired.

The Three.js module is loaded from jsDelivr, so the first 3D load requires internet. The PWA shell caches the app files, but this starter does not bundle Three.js for fully offline use.

## Included now
- Responsive mobile interface
- Three.js low-cost 3D presets: room, underwater, forest, night street
- On-screen camera movement and rotation
- Rule-based prompt-to-preset selection (not AI generation)
- Basic frame-by-frame 2D canvas drawing
- Timeline: add, duplicate, delete frames
- WebM recording using browser MediaRecorder
- PNG frame export
- Project JSON import/export and browser local save
- Basic PWA manifest and service worker

## Important limits
- This is a local browser preview tool, not a photorealistic generator.
- No free cloud GPU is included.
- Blender cannot run natively inside this Android web app. Blender rendering requires a separate machine or a cloud service; sustained free GPU rendering is not something this project can promise.
- Video export is WebM where supported. MP4 conversion is not built in.
- 2D animation is basic frame-by-frame drawing, not professional rigging.
- Prompt interpretation currently selects a preset by keywords; it does not call an AI model.

## Privacy
Projects are stored in the browser's local storage when you tap Save project. Export JSON to keep a backup. Do not clear browser data if you have unsaved work.
