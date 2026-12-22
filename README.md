# MonkeyMoji

MonkeyMoji is a fun side project that turns your webcam feed into a live 3D monkey avatar. The monkey follows your head movement, blinks, and mouth shapes as you talk. It’s built for experimenting with face tracking, making clips, and adding a character to an OBS scene.

## Download

Get MonkeyMoji from [GitHub Releases](https://github.com/joyboy147/MonkeyMoji/releases).

- **Windows x64** — Run the `.exe` installer.
- **Linux x64** — Make the `.AppImage` executable, then open it.

## What you can do

- **Fit the avatar to your face** with Auto Fit and adjust its size with Head Scale.
- **Customize the monkey** with hats, crowns, glasses, a halo, or devil horns.
- **Choose an output** with Face Overlay, Studio, Green Screen, or Transparent mode.
- **Record clips with audio**, take PNG snapshots, or apply the overlay to a saved video. MonkeyMoji tracks one face at a time and currently accepts webcam and video input.

## Use with OBS Studio

1. Choose **Green Screen** in MonkeyMoji and click **Open OBS Output**.
2. In OBS, capture the **MonkeyMoji OBS Output** window and add a **Chroma Key** filter. Keep the main MonkeyMoji window open.
3. Add your microphone as an **Audio Input Capture** source in OBS.

Transparent mode can also be used when your capture method supports alpha. The dedicated output window contains only the rendered preview.

**Shortcuts** — `Space` starts or stops recording, `S` saves a snapshot, `M` cycles output modes, and `H` toggles the controls.

## Development

MonkeyMoji uses Electron, MediaPipe, and Three.js. Tracking runs locally, and the original monkey is generated in code from 3D primitives.

With Node.js and npm installed, run:

```bash
npm ci
npm start
```

Run `npm run check` for syntax checks. See [IMPROVEMENTS.md](IMPROVEMENTS.md) for the roadmap.
