# MonkeyMoji

MonkeyMoji is a fun side project that replaces a face in your webcam feed or a saved video with an animated 3D monkey. The avatar follows head movement, blinks, and mouth shapes in real time. MonkeyMoji tracks one face at a time.

## Download

Get MonkeyMoji from [GitHub Releases](https://github.com/joyboy147/MonkeyMoji/releases).

- **Windows x64** — Run the `.exe` installer.
- **Linux x64** — Make the `.AppImage` executable, then open it.

## What you can do

- **Fit the avatar to your face** with Auto Fit and adjust its size with Head Scale.
- **Customize the monkey** with hats, crowns, glasses, a halo, or devil horns.
- **Choose an output.** Face Overlay keeps the camera or video background visible. Studio, Green Screen, and Transparent modes show the avatar on its own.
- **Record clips with audio** or save PNG snapshots. For a saved clip, choose **Process Video File** and then **Start Recording** to save the composited result.

## Use with OBS Studio

1. Choose **Green Screen** in MonkeyMoji and click **Open OBS Output**.
2. In OBS, add a window capture source for **MonkeyMoji OBS Output**, then apply a **Chroma Key** filter. Keep the main MonkeyMoji window open.
3. The output window carries video only. Add your microphone separately as an **Audio Input Capture** source in OBS.

Use **Transparent** mode if your capture method supports alpha.

**Shortcuts** — `Space` starts or stops recording, `S` saves a snapshot, `M` cycles output modes, and `H` toggles the controls.

## Development

MonkeyMoji uses Electron, MediaPipe, and Three.js. Tracking runs locally, and the original monkey is generated in code from 3D primitives.

With Node.js and npm installed, run:

```bash
npm ci
npm start
```
