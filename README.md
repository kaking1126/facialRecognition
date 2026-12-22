# Rangefinder

Live, on-device face reading in the browser: a box around each face, plus estimated age and emotion.

## Major library

**[@vladmandic/human](https://github.com/vladmandic/human)** (Human.js) is the core face-analysis library. It runs on TensorFlow.js in the browser and provides:

- Face detection (BlazeFace)
- Face mesh
- Age estimation
- Emotion classification

The camera feed is processed locally. Video never leaves the browser.

## Live demo

https://kaking1126.github.io/facialRecognition/

Pushes to `main` build and deploy via GitHub Pages. Camera access needs HTTPS (Pages provides that) and a browser that allows camera permission.

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:5173`, click **Start scan**, and allow the camera.

`npm install` also downloads the Human.js model binaries into `public/models`.
