# MonkeyMoji

**A real-time 3D monkey avatar for your webcam, video clips, and OBS scenes.**

[Download for Windows or Linux](https://github.com/joyboy147/MonkeyMoji/releases/latest) · [OBS setup](#use-with-obs-studio) · [Run from source](#development)

![MonkeyMoji in Studio mode wearing the Sun Wukong crown, with expression and accessory controls visible](docs/studio-preview.webp)

MonkeyMoji is a fun side project that turns one face at a time into an expressive monkey. It follows head movement, blinks, and mouth shapes in real time, with tracking that runs locally.

## Download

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

MonkeyMoji uses Electron, MediaPipe, and Three.js. The original monkey is built from 3D primitives.

With Node.js and npm installed, run:

```bash
npm ci
npm start
```

## License

MonkeyMoji’s original code is available under the [MIT License](LICENSE). See [third-party notices](THIRD_PARTY_NOTICES.md) for the MediaPipe license and the Studio background’s provenance status.
