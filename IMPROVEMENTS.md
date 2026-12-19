# MonkeyMoji Improvements Roadmap

This document tracks the improvements needed to turn MonkeyMoji from a working
prototype into a reliable application for recording and live streaming.

## Priority guide

- **P0 — Critical:** Required for the core experience to work reliably.
- **P1 — Important:** Major quality or usability improvement.
- **P2 — Polish:** Valuable after the core experience is stable.

---

## 1. Automatic face fitting and calibration

### P0 — Automatic avatar placement

- Automatically calculate head scale from the detected face oval.
- Automatically align the avatar center with the eyes, nose, and chin instead
  of relying on one bounding-box center.
- Compensate for camera aspect ratio, letterboxing, and video cropping.
- Keep apparent avatar size stable when the user rotates into a side profile.
- Prevent sudden scale changes when landmarks briefly become inaccurate.
- Add separate width and height fitting so different face shapes are covered.

### P0 — Neutral-expression calibration

- Add a **Calibrate** button with a three-second countdown.
- Capture the user's neutral jaw, lips, eyes, brows, and head orientation.
- Subtract neutral blendshape noise from later tracking values.
- Store calibration per camera.
- Automatically recalibrate when tracking confidence remains poor.

### P1 — Automatic settings

- Detect suitable mouth, blink, smile, brow, and rotation sensitivity values.
- Auto-select camera resolution based on actual device performance.
- Detect whether the camera preview is mirrored and correct the avatar axes.
- Provide an **Auto** mode while retaining optional advanced manual controls.
- Save settings and restore them on the next launch.

### Acceptance criteria

- A new user should be correctly covered after looking forward for three seconds.
- Turning approximately 45 degrees should not move the avatar off the face.
- Normal resting expressions should not leave the mouth open or eyes half shut.

---

## 2. Lip sync and mouth animation

### P0 — Better mouth calibration

- Learn the user's closed-mouth and fully-open-mouth ranges during calibration.
- Apply per-user dead zones instead of fixed global thresholds.
- Use separate response curves for jaw opening, lip closure, and lip movement.
- Add hysteresis so the mouth does not flicker between open and closed states.

### P0 — Viseme-based lip sync

- Convert MediaPipe blendshapes into approximate speech shapes:
  - **M/B/P:** lips pressed together
  - **F/V:** lower lip touching upper teeth
  - **O/U/W:** rounded and projected lips
  - **E/I:** wide mouth with raised corners
  - **A:** open jaw and relaxed lips
  - **L:** tongue raised toward the upper teeth
  - **TH:** tongue slightly forward
- Blend between visemes instead of switching instantly.
- Combine visemes with smiles, frowns, and head expressions.
- Prevent teeth and tongue from passing through the lips.

### P1 — Audio-assisted lip sync

- Use microphone volume only as a secondary signal for jaw activity.
- Optionally add local phoneme recognition for stronger speech accuracy.
- Correct camera latency versus microphone latency.
- Never send microphone audio to a remote server without explicit consent.

### P1 — Mouth artwork and geometry

- Replace primitive lip capsules with a custom original mouth mesh.
- Create proper upper and lower dental arches instead of single tooth bars.
- Add gums, inner cheeks, mouth cavity depth, and a shaped tongue.
- Add collision limits for lips, teeth, tongue, and jaw.
- Improve side-profile mouth deformation.

### Acceptance criteria

- Closed lips remain visibly closed while the user is silent.
- Speaking “mom, five, wow, eat, apple” produces visibly distinct shapes.
- Teeth and tongue remain inside the mouth except for intentional tongue-out.
- Lip motion remains stable at 30 FPS without visible jitter.

---

## 3. Original 3D character art

### P0 — Production-ready original monkey

- Commission or create a fully original MonkeyMoji character.
- Preserve proof of authorship and source files.
- Use clean topology suitable for facial deformation.
- Create a facial rig with original blendshapes or bones.
- Include asymmetrical left/right expressions.
- Keep all assets independent of third-party character designs.

### P1 — Required facial shapes

- Jaw open, forward, left, and right.
- Mouth close, funnel, pucker, press, roll, shrug, stretch, smile, and frown.
- Upper-lip raise and lower-lip drop.
- Cheek puff and cheek squint.
- Nose sneer.
- Eye blink, squint, wide, and gaze directions.
- Inner and outer brow movement.
- Tongue out, up, down, left, and right.

### P1 — Visual quality

- Improve fur, skin, inner-ear, eye, mouth, teeth, and tongue materials.
- Add original normal, roughness, and ambient-occlusion maps.
- Add lightweight fur cards or a stylized fur shader.
- Improve eye highlights and wetness without excessive reflections.
- Add several original color variants.
- Define low-, medium-, and high-quality model levels.

### P2 — Character system

- Support multiple original characters using the same tracking interface.
- Add character thumbnails and a character picker.
- Allow safe color customization without modifying source textures.
- Support accessories such as glasses and hats with head attachment points.

### Acceptance criteria

- The character must look intentional from the front and at least 60 degrees
  to either side.
- All important expressions must deform smoothly without mesh intersections.
- Ownership and licensing information must be documented in the repository.

---

## 4. Face and expression tracking

### P0 — Tracking stability

- Smooth position, rotation, scale, and expressions independently.
- Use adaptive smoothing: stable when still and responsive during quick motion.
- Reject implausible single-frame landmark jumps.
- Fade or freeze gracefully when the face is temporarily lost.
- Reset filters after a long tracking loss or camera switch.
- Add tracking-confidence indicators.

### P1 — Head pose

- Replace manual matrix-index extraction with tested quaternion decomposition.
- Calibrate neutral pitch, yaw, and roll.
- Verify axes for mirrored and non-mirrored cameras.
- Limit extreme rotations to prevent the avatar turning inside out.
- Improve position compensation during large yaw angles.

### P1 — Multiple faces

- Detect multiple faces when enabled.
- Let the user select which face controls the avatar.
- Optionally render one avatar per detected face.
- Avoid automatic switching between people during a stream.

### P2 — Difficult conditions

- Improve behavior with glasses, facial hair, masks, and partial occlusion.
- Add low-light warnings.
- Test different skin tones, camera qualities, and lighting directions.
- Detect when the face is too close, too far, or partially outside the frame.

---

## 5. Rendering and face coverage

### P0 — Correct face replacement

- Cover the facial skin consistently without covering the entire body.
- Add a configurable face-coverage margin.
- Stabilize scale during head rotation and camera autofocus changes.
- Align the avatar using multiple landmarks, not only the face center.
- Add optional hairline and chin coverage controls.

### P1 — Occlusion and compositing

- Add a person-segmentation mask so the avatar can pass behind hands.
- Handle glasses in front of the avatar where practical.
- Add soft edge blending around the replacement area.
- Match avatar brightness and color temperature to the camera image.
- Add optional contact shadow below the head.

### P1 — Rendering quality

- Use consistent color management between the camera, renderer, recorder, and OBS.
- Add anti-aliasing options and resolution scaling.
- Improve lighting presets for bright, dark, and colored rooms.
- Add a transparent-background preview checkerboard.

---

## 6. OBS and streaming integration

### P0 — Reliable OBS output

- Keep the clean output window independent from the control interface.
- Add explicit 720p, 1080p, and 1440p output sizes.
- Prevent UI controls and notifications from appearing in the OBS window.
- Preserve transparency where the operating system capture method supports it.
- Provide a one-click green-screen fallback.

### P1 — Virtual camera

- Research platform-specific virtual-camera output.
- Prefer an established open-source virtual-camera implementation.
- Add clear installation and permission instructions.
- Keep Window Capture available when virtual camera support is unavailable.

### P1 — Stream performance

- Add a performance mode that prioritizes stable FPS over visual quality.
- Display render FPS, tracking FPS, dropped frames, and processing latency.
- Allow tracking and rendering frame rates to differ.
- Pause hidden previews that are not required for OBS output.

### P2 — Stream controls

- Add hotkeys for character, scene, expression sensitivity, and output mode.
- Add Stream Deck-friendly keyboard shortcuts or a local control API.
- Add optional expression-triggered reactions and sound effects.

---

## 7. Recording and export

### P1 — Recording reliability

- Confirm microphone selection is respected in recordings.
- Handle unavailable codecs and select the best supported format.
- Prevent losing an entire recording if the application closes unexpectedly.
- Add pause/resume and recording-quality settings.
- Show available disk space and estimated recording size.

### P1 — Export quality

- Support configurable resolution, frame rate, bitrate, and audio quality.
- Add an option for transparent video when the platform supports it.
- Support separate avatar-only and composed-camera recordings.
- Add synchronized audio/video timestamps.

### P2 — Offline processing

- Add a proper progress bar, remaining-time estimate, and cancel option.
- Preserve the source video's resolution, frame rate, orientation, and audio.
- Support batch processing.
- Allow calibration using a frame from the uploaded video.

---

## 8. Application UX

### P0 — First-run experience

- Add a short setup flow for camera, microphone, calibration, and OBS.
- Explain camera and microphone permissions before requesting them.
- Show actionable errors instead of only logging to the console.
- Detect missing models or unsupported WebGL before starting tracking.

### P1 — Controls

- Put essential controls in a simple panel.
- Move expert calibration values into an **Advanced** section.
- Add tooltips explaining each sensitivity setting.
- Add reset-per-section and reset-everything actions.
- Prevent settings panels from covering the face preview.
- Make the interface usable at smaller window sizes.

### P1 — Profiles

- Save profiles for different users, cameras, rooms, and characters.
- Add profile import/export.
- Keep OBS output settings separate from face-calibration settings.

### P2 — Accessibility

- Add full keyboard navigation.
- Improve contrast and focus indicators.
- Add reduced-motion support.
- Avoid relying on color alone for status information.

---

## 9. Performance and architecture

### P0 — Frame pipeline

- Ensure only one tracking loop can run at a time.
- Dispose old video textures, media tracks, geometries, and audio contexts.
- Avoid allocating objects and geometry every animation frame.
- Run tracking only when a new video frame is available.
- Measure end-to-end camera-to-render latency.

### P1 — Worker-based tracking

- Move supported tracking work off the UI thread.
- Keep rendering responsive when MediaPipe inference becomes slow.
- Add GPU/CPU fallback reporting.
- Reduce resolution automatically when tracking misses the FPS target.

### P1 — Application structure

- Separate tracking data, expression solving, character rigging, rendering,
  recording, settings, and UI into clear modules.
- Define a character-rig interface so procedural and mesh characters can share
  the same expression solver.
- Add versioned settings migrations.
- Replace global application state with explicit lifecycle management.

---

## 10. Testing and quality assurance

### P0 — Automated tests

- Test blendshape normalization and neutral calibration.
- Test face-position and scale calculations at different aspect ratios.
- Test camera switching without duplicate loops.
- Test device permission failures and missing microphones.
- Test settings serialization and migration.

### P1 — Visual regression tests

- Record known blendshape sequences and render reference frames.
- Compare neutral, blink, smile, frown, open jaw, pucker, and side-profile poses.
- Test transparent, green-screen, studio, and face-overlay outputs.

### P1 — Device matrix

- Test Linux, Windows, and macOS where supported.
- Test integrated webcams, USB webcams, capture cards, and virtual cameras.
- Test common 16:9 and 4:3 resolutions.
- Test low-, mid-, and high-performance GPUs.

---

## 11. Packaging and updates

### P1 — Desktop releases

- Add Electron packaging for Linux, Windows, and macOS.
- Do not require end users to install Node.js or run `npm install`.
- Include application icons, version information, and signed builds where possible.
- Document Linux sandbox limitations and safer installation alternatives.

### P1 — Dependency and update safety

- Pin important dependency versions.
- Add automated dependency and security checks.
- Generate checksums for release downloads.
- Add an optional update checker with clear user consent.

---

## 12. Privacy, licensing, and repository hygiene

### P0 — Privacy

- Process camera and microphone input locally by default.
- Clearly indicate when the camera or microphone is active.
- Do not retain recordings, frames, or calibration data without user action.
- Document exactly what information is stored locally.

### P0 — Asset licensing

- Keep proof of authorship or licenses for every character and media asset.
- Include dependency licenses in distributions.
- Avoid names, artwork, or marketing that imply endorsement by another company.
- Add contributor guidance prohibiting extracted or unlicensed assets.

### P1 — Repository hygiene

- Keep `node_modules`, virtual environments, recordings, and builds ignored.
- Add a license for MonkeyMoji's source code and original artwork.
- Add contribution, code-of-conduct, and security-reporting documents.
- Add continuous integration for syntax checks and automated tests.

---

## Recommended implementation order

### Phase 1 — Core reliability

1. Neutral-expression calibration.
2. Automatic face fitting and profile-stable scale.
3. Adaptive tracking filters and confidence handling.
4. Automated tests for calibration and alignment.

### Phase 2 — Expression quality

1. Viseme solver and per-user mouth ranges.
2. Original production-ready mouth, teeth, and tongue geometry.
3. Collision limits and side-profile deformation.
4. Recorded visual regression tests.

### Phase 3 — Character quality

1. Fully original rigged monkey model.
2. Original materials and lighting presets.
3. Character-rig interface and quality levels.

### Phase 4 — Streaming and release

1. Stable fixed-resolution OBS output.
2. Performance/latency monitoring.
3. Desktop installers and release automation.
4. Virtual-camera research and implementation.

### Phase 5 — Polish

1. Profiles and first-run setup.
2. Accessibility and responsive UI.
3. Multiple characters, accessories, and stream controls.

