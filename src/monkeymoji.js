/** Original procedural MonkeyMoji character built from Three.js primitives. */
import * as THREE from 'three';
import { createEyewear, createHeadwear } from './accessories.js';
import { measureLipGap, solveMouthAperture } from './mouth-tracking.js';

const clamp01 = (value) => Math.max(0, Math.min(1, value || 0));

export class MonkeyMojiRenderer {
    constructor(canvas, videoElement) {
        this.canvas = canvas;
        this.video = videoElement;
        this.isLoaded = false;
        this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.outputColorSpace = THREE.SRGBColorSpace;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.05;
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.camera.position.set(0, 0, 50);
        this.avatar = null;
        this.modelRoot = null;
        this.modelSize = new THREE.Vector3(1, 1, 1);
        this.mode = 'overlay';
        this.studioTexture = null;
        this.prevYaw = 0;
        this.prevRoll = 0;
        this.earVelL = 0;
        this.earVelR = 0;
        this.earPosL = 0;
        this.earPosR = 0;
        this.setupLights();
        new THREE.TextureLoader().load('/assets/backgrounds/monkeymoji_studio.jpg', (texture) => {
            texture.colorSpace = THREE.SRGBColorSpace;
            this.studioTexture = texture;
            if (this.mode === 'studio') this.scene.background = texture;
        });
        window.addEventListener('resize', () => this.onWindowResize());
    }

    setupLights() {
        this.scene.add(new THREE.HemisphereLight(0xfff1dc, 0x382516, 2.1));
        const key = new THREE.DirectionalLight(0xffffff, 3);
        key.position.set(8, 12, 18);
        this.scene.add(key);
        const rim = new THREE.DirectionalLight(0xffb86b, 1.25);
        rim.position.set(-12, 5, -4);
        this.scene.add(rim);
    }

    makeMesh(geometry, material, position, scale = [1, 1, 1], parent = this.modelRoot) {
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.set(...position);
        mesh.scale.set(...scale);
        parent.add(mesh);
        return mesh;
    }

    updateMouthSurface(leftX, rightX, centerX, leftY, rightY, upper, lower, forward) {
        const vertices = this.mouthCavity.geometry.attributes.position;
        for (let i = 0; i <= 24; i++) {
            const t = i / 24;
            const curve = Math.sin(Math.PI * t);
            const x = THREE.MathUtils.lerp(leftX, rightX, t) + centerX * curve;
            const corner = THREE.MathUtils.lerp(leftY, rightY, t);
            // Follow the muzzle surface so the mouth stays attached in profile.
            const top = THREE.MathUtils.lerp(corner, upper, curve);
            const bottom = THREE.MathUtils.lerp(corner, lower, curve);
            const surface = (y) => {
                const nx = (x + this.mouthGroup.position.x) / this.muzzle.scale.x;
                const ny = (y + this.mouthGroup.position.y - this.muzzle.position.y) / this.muzzle.scale.y;
                return this.muzzle.position.z - this.mouthGroup.position.z
                    + this.muzzle.scale.z * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)) + forward;
            };
            vertices.setXYZ(i * 2, x, top, surface(top));
            vertices.setXYZ(i * 2 + 1, x, bottom, surface(bottom));
        }
        vertices.needsUpdate = true;
    }

    async load() {
        const fur = new THREE.MeshStandardMaterial({ color: 0x8a4f27, roughness: 0.82 });
        const furLight = new THREE.MeshStandardMaterial({ color: 0xc8793d, roughness: 0.78 });
        const skin = new THREE.MeshStandardMaterial({ color: 0xe5aa72, roughness: 0.72 });
        const innerEar = new THREE.MeshStandardMaterial({ color: 0xe89486, roughness: 0.8 });
        const dark = new THREE.MeshStandardMaterial({ color: 0x21130d, roughness: 0.55 });
        const eyeWhite = new THREE.MeshStandardMaterial({ color: 0xfff9e9, roughness: 0.25 });
        const iris = new THREE.MeshStandardMaterial({ color: 0x3b2415, roughness: 0.28 });
        const black = new THREE.MeshStandardMaterial({ color: 0x080604, roughness: 0.18 });
        const mouth = new THREE.MeshBasicMaterial({ color: 0x381716, side: THREE.DoubleSide });
        const tongueMaterial = new THREE.MeshStandardMaterial({ color: 0xd95d67, roughness: 0.75 });
        const teethMaterial = new THREE.MeshStandardMaterial({ color: 0xfff7dc, roughness: 0.38 });
        const sphere = (w = 32, h = 24) => new THREE.SphereGeometry(1, w, h);

        this.modelRoot = new THREE.Group();
        this.avatar = new THREE.Group();
        this.avatar.add(this.modelRoot);
        this.scene.add(this.avatar);
        this.head = this.makeMesh(sphere(), fur, [0, 0.2, 0], [4.5, 5, 3.8]);
        this.crown = this.makeMesh(sphere(), furLight, [0, 2.6, 0.35], [3.4, 2.4, 3.6]);

        this.leftEarGroup = new THREE.Group();
        this.rightEarGroup = new THREE.Group();
        this.leftEarGroup.position.set(-4.35, 0.8, -0.15);
        this.rightEarGroup.position.set(4.35, 0.8, -0.15);
        this.modelRoot.add(this.leftEarGroup, this.rightEarGroup);
        this.makeMesh(sphere(24, 18), fur, [0, 0, 0], [1.55, 1.9, 0.8], this.leftEarGroup);
        this.makeMesh(sphere(24, 18), innerEar, [0, 0, 0.62], [0.9, 1.18, 0.28], this.leftEarGroup);
        this.makeMesh(sphere(24, 18), fur, [0, 0, 0], [1.55, 1.9, 0.8], this.rightEarGroup);
        this.makeMesh(sphere(24, 18), innerEar, [0, 0, 0.62], [0.9, 1.18, 0.28], this.rightEarGroup);

        this.facePatch = this.makeMesh(sphere(), skin, [0, 0.25, 3.05], [3.25, 3.55, 0.82]);
        this.leftEye = this.makeMesh(sphere(24, 18), eyeWhite, [-1.45, 1.25, 3.85], [1.05, 1.35, 0.42]);
        this.rightEye = this.makeMesh(sphere(24, 18), eyeWhite, [1.45, 1.25, 3.85], [1.05, 1.35, 0.42]);
        this.leftIris = this.makeMesh(sphere(20, 14), iris, [-1.45, 1.18, 4.22], [0.47, 0.65, 0.18]);
        this.rightIris = this.makeMesh(sphere(20, 14), iris, [1.45, 1.18, 4.22], [0.47, 0.65, 0.18]);
        this.leftPupil = this.makeMesh(sphere(16, 12), black, [-1.45, 1.16, 4.38], [0.23, 0.34, 0.09]);
        this.rightPupil = this.makeMesh(sphere(16, 12), black, [1.45, 1.16, 4.38], [0.23, 0.34, 0.09]);

        this.leftBrow = this.makeMesh(new THREE.CapsuleGeometry(0.16, 1.45, 6, 12), dark, [-1.45, 2.67, 4.05], [1, 1, 0.65]);
        this.rightBrow = this.makeMesh(new THREE.CapsuleGeometry(0.16, 1.45, 6, 12), dark, [1.45, 2.67, 4.05], [1, 1, 0.65]);
        this.leftBrow.rotation.z = Math.PI / 2;
        this.rightBrow.rotation.z = Math.PI / 2;
        this.muzzle = this.makeMesh(sphere(), skin, [0, -1.35, 3.82], [2.45, 1.85, 0.88]);
        const noseMaterial = new THREE.MeshStandardMaterial({ color: 0xa85e40, roughness: 0.9 });
        this.makeMesh(sphere(24, 16), noseMaterial, [0, -0.42, 4.45], [0.43, 0.28, 0.21]);

        // The upper mouth remains anchored while only the lower jaw moves.
        // This produces much more natural speech than translating one mouth mesh.
        this.mouthGroup = new THREE.Group();
        this.mouthGroup.position.set(0, -1.72, 4.34);
        this.modelRoot.add(this.mouthGroup);
        const mouthGeometry = new THREE.BufferGeometry();
        mouthGeometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(50 * 3), 3).setUsage(THREE.DynamicDrawUsage));
        const indices = [];
        for (let i = 0; i < 48; i += 2) indices.push(i, i + 1, i + 2, i + 1, i + 3, i + 2);
        mouthGeometry.setIndex(indices);
        this.mouthCavity = this.makeMesh(mouthGeometry, mouth, [0, 0, 0], [1, 1, 1], this.mouthGroup);
        this.mouthCavity.frustumCulled = false;
        this.upperTeeth = this.makeMesh(new THREE.CapsuleGeometry(0.13, 1.05, 4, 12), teethMaterial, [0, -0.16, 0.13], [1, 1, 0.7], this.mouthGroup);
        this.upperTeeth.rotation.z = Math.PI / 2;

        this.jawGroup = new THREE.Group();
        this.jawGroup.position.set(0, -1.77, 4.36);
        this.modelRoot.add(this.jawGroup);
        this.lowerTeeth = this.makeMesh(new THREE.CapsuleGeometry(0.11, 0.92, 4, 12), teethMaterial, [0, 0.08, 0.12], [1, 1, 0.7], this.jawGroup);
        this.lowerTeeth.rotation.z = Math.PI / 2;
        this.tongue = this.makeMesh(sphere(20, 12), tongueMaterial, [0, -0.34, 0.16], [0.85, 0.17, 0.11], this.jawGroup);

        const box = new THREE.Box3().setFromObject(this.modelRoot);
        const center = box.getCenter(new THREE.Vector3());
        box.getSize(this.modelSize);
        this.modelRoot.position.sub(center);
        this.accessories = {
            headwear: new Map(),
            eyewear: new Map()
        };
        this.isLoaded = true;
        this.onWindowResize();
        console.log('Original procedural MonkeyMoji character created');
        return this.avatar;
    }

    setAccessory(category, style) {
        const options = this.accessories?.[category];
        if (!options) return;
        if (style !== 'none' && !options.has(style)) {
            const group = category === 'headwear' ? createHeadwear(style) : createEyewear(style);
            options.set(style, group);
            this.modelRoot.add(group);
        }
        for (const [name, group] of options) group.visible = name === style;
    }

    onWindowResize() {
        const width = this.canvas.clientWidth || window.innerWidth;
        const height = this.canvas.clientHeight || window.innerHeight;
        this.camera.aspect = width / Math.max(1, height);
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(width, height, false);
    }

    setVideoSource(videoElement) {
        this.video = videoElement;
        if (!videoElement) return;
        if (this.videoTexture) this.videoTexture.dispose();
        this.videoTexture = new THREE.VideoTexture(videoElement);
        this.videoTexture.colorSpace = THREE.SRGBColorSpace;
        this.videoTexture.minFilter = THREE.LinearFilter;
        this.videoTexture.magFilter = THREE.LinearFilter;
        if (this.mode === 'overlay') this.scene.background = this.videoTexture;
    }

    setMode(mode) {
        this.mode = mode;
        if (mode === 'overlay') this.scene.background = this.videoTexture || null;
        else if (mode === 'greenscreen') this.scene.background = new THREE.Color(0x00ff00);
        else if (mode === 'bluescreen') this.scene.background = new THREE.Color(0x0000ff);
        else if (mode === 'studio') this.scene.background = this.studioTexture || new THREE.Color(0xead6bd);
        else this.scene.background = null;
    }

    fitHeadOverlay(position, rotation, depth, visibleWidth, visibleHeight, coverageScale, offsetX, offsetY) {
        // Landmarks describe the face, so allow extra space above the brow
        // for the upper head and a smaller margin below the chin.
        const turn = Math.sin(THREE.MathUtils.clamp(rotation.yaw, -Math.PI / 2, Math.PI / 2));
        const bend = Math.max(0, -Math.sin(rotation.pitch));
        const sideMargin = this.fitSpan.width * (0.08 + 0.38 * Math.abs(turn));
        const topMargin = this.fitSpan.height * (0.34 + 0.95 * bend);
        const bottomMargin = this.fitSpan.height * 0.08;
        const targetWidth = Math.min(1, this.fitSpan.width + 2 * sideMargin) * coverageScale
            + 2 * Math.abs(offsetX) / visibleWidth;
        const targetHeight = Math.min(1.15, this.fitSpan.height + topMargin + bottomMargin) * coverageScale
            + 2 * Math.abs(offsetY) / visibleHeight;
        const targetX = (position.x + this.fitSpan.width * turn * 0.22) * 2 - 1 + 2 * offsetX / visibleWidth;
        const targetY = 1 - (position.y - (topMargin - bottomMargin) / 2) * 2 + 2 * offsetY / visibleHeight;
        this.avatar.position.set(targetX * visibleWidth / 2, targetY * visibleHeight / 2, depth);
        this.avatar.scale.setScalar(Math.max(targetWidth * visibleWidth / 9, targetHeight * visibleHeight / 10));

        // Measure the actual, rotated head in screen space. Ears don't count
        // toward face coverage, and perspective shifts the projected center.
        const vertices = this.head.geometry.attributes.position;
        const point = new THREE.Vector3();
        this.camera.updateMatrixWorld();
        for (let pass = 0; pass < 3; pass++) {
            this.avatar.updateMatrixWorld(true);
            let left = Infinity, right = -Infinity, bottom = Infinity, top = -Infinity;
            for (let i = 0; i < vertices.count; i += 2) {
                point.fromBufferAttribute(vertices, i).applyMatrix4(this.head.matrixWorld).project(this.camera);
                left = Math.min(left, point.x);
                right = Math.max(right, point.x);
                bottom = Math.min(bottom, point.y);
                top = Math.max(top, point.y);
            }
            this.avatar.position.x += (targetX - (left + right) / 2) * visibleWidth / 2;
            this.avatar.position.y += (targetY - (bottom + top) / 2) * visibleHeight / 2;
            this.avatar.scale.multiplyScalar(Math.max(2 * targetWidth / (right - left), 2 * targetHeight / (top - bottom)));
        }
    }

    updateTracking(data, settings) {
        if (!this.isLoaded || !data?.detected) {
            this.fitSpan = null;
            return;
        }
        const { position, rotation, faceWidth, faceHeight, blendshapes } = data;
        const { headScale = 1.25, neckOffsetY = 0, neckOffsetX = 0, depthOffsetZ = 0, mouthMultiplier = 1.4, smileMultiplier = 1.3, eyeBlinkMultiplier = 1.1, browMultiplier = 1.2, earPhysics = true, rotMultiplier = 1 } = settings;
        const factor = this.mode === 'overlay' ? rotMultiplier : rotMultiplier * 0.9;
        this.avatar.rotation.set(-rotation.pitch * factor, -rotation.yaw * factor, -rotation.roll * factor);
        if (this.mode === 'overlay') {
            const autoFit = settings.autoFit !== false && Number.isFinite(faceHeight) && faceHeight > 0;
            const hasBounds = Number.isFinite(faceHeight) && faceHeight > 0 && Number.isFinite(faceWidth) && faceWidth > 0;
            this.fitSpan = hasBounds ? {
                width: THREE.MathUtils.lerp(this.fitSpan?.width ?? faceWidth, faceWidth, 0.32),
                height: THREE.MathUtils.lerp(this.fitSpan?.height ?? faceHeight, faceHeight, 0.32)
            } : null;
            const depth = autoFit && this.fitSpan ? THREE.MathUtils.clamp((this.fitSpan.height - 0.32) * 45, -16, 16) : depthOffsetZ;
            const distance = Math.max(1, this.camera.position.z - depth);
            const visibleHeight = 2 * Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)) * distance;
            const visibleWidth = visibleHeight * this.camera.aspect;
            if (this.fitSpan) {
                const offsetX = autoFit ? 0 : neckOffsetX;
                const offsetY = autoFit ? 0 : neckOffsetY;
                const coverageScale = Math.max(1, headScale / 1.28);
                this.fitHeadOverlay(position, rotation, depth, visibleWidth, visibleHeight, coverageScale, offsetX, offsetY);
            } else {
                this.avatar.position.set((position.x - 0.5) * visibleWidth + neckOffsetX, -(position.y - 0.5) * visibleHeight + neckOffsetY, depth);
                this.avatar.scale.setScalar(faceWidth * visibleWidth * headScale * 1.08 / this.modelSize.x);
            }
        } else {
            this.avatar.position.set(0, neckOffsetY * 0.5, depthOffsetZ);
            const distance = Math.max(1, this.camera.position.z - depthOffsetZ);
            const visibleHeight = 2 * Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)) * distance;
            this.avatar.scale.setScalar((visibleHeight * 0.62 * headScale) / this.modelSize.y);
        }
        const aspect = this.video?.videoWidth / this.video?.videoHeight;
        const gap = measureLipGap(data.landmarks, Number.isFinite(aspect) && aspect > 0 ? aspect : 1);
        if (earPhysics) this.updateEarPhysics(rotation.yaw, rotation.roll);
        return this.applyExpressions(blendshapes || {}, { mouthMultiplier, smileMultiplier, eyeBlinkMultiplier, browMultiplier }, gap);
    }

    applyExpressions(bs, multipliers, gap) {
        const jaw = clamp01(bs.jawOpen);
        const close = clamp01(bs.mouthClose);
        const smileL = clamp01((bs.mouthSmileLeft || 0) * multipliers.smileMultiplier);
        const smileR = clamp01((bs.mouthSmileRight || 0) * multipliers.smileMultiplier);
        const smile = (smileL + smileR) * 0.5;
        const frownL = clamp01(bs.mouthFrownLeft);
        const frownR = clamp01(bs.mouthFrownRight);
        const pucker = clamp01((bs.mouthPucker || 0) * 1.55);
        const funnel = clamp01((bs.mouthFunnel || 0) * 1.5);
        const stretchL = clamp01(bs.mouthStretchLeft);
        const stretchR = clamp01(bs.mouthStretchRight);
        const press = (clamp01(bs.mouthPressLeft) + clamp01(bs.mouthPressRight)) * 0.5;
        const rollUpper = clamp01(bs.mouthRollUpper);
        const rollLower = clamp01(bs.mouthRollLower);
        const shrugUpper = clamp01(bs.mouthShrugUpper);
        const shrugLower = clamp01(bs.mouthShrugLower);
        const upperUpL = clamp01(bs.mouthUpperUpLeft);
        const upperUpR = clamp01(bs.mouthUpperUpRight);
        const lowerDownL = clamp01(bs.mouthLowerDownLeft);
        const lowerDownR = clamp01(bs.mouthLowerDownRight);
        const tongueOut = clamp01(bs.tongueOut);
        const mouthSide = clamp01(bs.mouthRight) - clamp01(bs.mouthLeft);
        const aperture = solveMouthAperture(gap, jaw, close, multipliers.mouthMultiplier);
        const widthL = Math.max(0.56, 1 + smileL * 0.18 + stretchL * 0.22 - pucker * 0.4 - funnel * 0.25);
        const widthR = Math.max(0.56, 1 + smileR * 0.18 + stretchR * 0.22 - pucker * 0.4 - funnel * 0.25);
        const leftX = -1.08 * widthL;
        const rightX = 1.08 * widthR;
        const centerX = mouthSide * 0.16;
        const upperCenterY = 0.08 + shrugUpper * 0.16 + (upperUpL + upperUpR) * 0.07 - rollUpper * 0.08;
        const lowerCenterY = upperCenterY - 0.04 * (1 - press * 0.6)
            - aperture * (0.92 + shrugLower * 0.08 - rollLower * 0.08);
        const leftCornerY = -0.02 + smileL * 0.3 - frownL * 0.24;
        const rightCornerY = -0.02 + smileR * 0.3 - frownR * 0.24;

        this.mouthGroup.position.x = mouthSide * 0.18;
        this.jawGroup.position.y = this.mouthGroup.position.y + lowerCenterY;
        this.jawGroup.position.x = mouthSide * 0.25;
        this.updateMouthSurface(leftX, rightX, centerX, leftCornerY, rightCornerY,
            upperCenterY, lowerCenterY, 0.035 + pucker * 0.09 + funnel * 0.04);

        const upperExposure = clamp01((aperture - 0.16) * 3.5) * (1 - pucker);
        const lowerExposure = clamp01((aperture - 0.42) * 2.5) * (1 - pucker);
        this.upperTeeth.visible = upperExposure > 0.01;
        this.lowerTeeth.visible = lowerExposure > 0.01;
        this.upperTeeth.scale.x = upperExposure;
        this.lowerTeeth.scale.x = lowerExposure;
        const teethWidth = Math.max(0.62, (widthL + widthR) * 0.5 - pucker * 0.22);
        this.upperTeeth.scale.y = teethWidth;
        this.lowerTeeth.scale.y = teethWidth * 0.9;
        this.upperTeeth.position.set(centerX, upperCenterY - 0.13, 0.42);
        this.lowerTeeth.position.y = 0.08 + lowerDownL * 0.04 + lowerDownR * 0.04;
        this.lowerTeeth.position.z = 0.37;

        this.tongue.visible = aperture > 0.12 && tongueOut > 0.12;
        this.tongue.position.set(centerX * 0.5, 0.12 - tongueOut * 0.18, 0.12 + tongueOut * 0.52);
        this.tongue.scale.set(0.54 + tongueOut * 0.18, 0.09 + tongueOut * 0.16, 0.1 + tongueOut * 0.08);
        this.tongue.rotation.x = -tongueOut * 0.45;

        const blinkL = clamp01((bs.eyeBlinkLeft || 0) * multipliers.eyeBlinkMultiplier);
        const blinkR = clamp01((bs.eyeBlinkRight || 0) * multipliers.eyeBlinkMultiplier);
        this.leftEye.scale.y = Math.max(0.07, 1.35 * (1 - blinkL));
        this.rightEye.scale.y = Math.max(0.07, 1.35 * (1 - blinkR));
        this.leftIris.scale.y = Math.max(0.05, 0.65 * (1 - blinkL));
        this.rightIris.scale.y = Math.max(0.05, 0.65 * (1 - blinkR));
        this.leftPupil.scale.y = Math.max(0.03, 0.34 * (1 - blinkL));
        this.rightPupil.scale.y = Math.max(0.03, 0.34 * (1 - blinkR));
        const lookX = (clamp01(bs.eyeLookOutRight) + clamp01(bs.eyeLookInLeft)) - (clamp01(bs.eyeLookOutLeft) + clamp01(bs.eyeLookInRight));
        const lookY = (clamp01(bs.eyeLookUpLeft) + clamp01(bs.eyeLookUpRight)) - (clamp01(bs.eyeLookDownLeft) + clamp01(bs.eyeLookDownRight));
        this.leftIris.position.set(-1.45 + lookX * 0.24, 1.18 + lookY * 0.2, 4.22);
        this.rightIris.position.set(1.45 + lookX * 0.24, 1.18 + lookY * 0.2, 4.22);
        this.leftPupil.position.set(-1.45 + lookX * 0.28, 1.16 + lookY * 0.23, 4.38);
        this.rightPupil.position.set(1.45 + lookX * 0.28, 1.16 + lookY * 0.23, 4.38);

        const innerUp = clamp01((bs.browInnerUp || 0) * multipliers.browMultiplier);
        const downL = clamp01((bs.browDownLeft || 0) * multipliers.browMultiplier);
        const downR = clamp01((bs.browDownRight || 0) * multipliers.browMultiplier);
        const outerL = clamp01((bs.browOuterUpLeft || 0) * multipliers.browMultiplier);
        const outerR = clamp01((bs.browOuterUpRight || 0) * multipliers.browMultiplier);
        this.leftBrow.position.y = 2.67 + innerUp * 0.32 + outerL * 0.34 - downL * 0.42;
        this.rightBrow.position.y = 2.67 + innerUp * 0.32 + outerR * 0.34 - downR * 0.42;
        this.leftBrow.rotation.z = Math.PI / 2 - innerUp * 0.18 + downL * 0.22;
        this.rightBrow.rotation.z = Math.PI / 2 + innerUp * 0.18 - downR * 0.22;
        this.muzzle.scale.x = 2.45 + clamp01(bs.cheekPuff) * 0.28 + smile * 0.15;
        return aperture;
    }

    updateEarPhysics(yaw, roll) {
        const deltaYaw = yaw - this.prevYaw;
        const deltaRoll = roll - this.prevRoll;
        this.prevYaw = yaw;
        this.prevRoll = roll;
        const spring = (position, velocity, force) => {
            velocity += -0.26 * position - 0.18 * velocity + force;
            position = THREE.MathUtils.clamp(position + velocity, -0.34, 0.34);
            return [position, velocity];
        };
        [this.earPosL, this.earVelL] = spring(this.earPosL, this.earVelL, -deltaYaw * 0.9 - deltaRoll * 0.6);
        [this.earPosR, this.earVelR] = spring(this.earPosR, this.earVelR, deltaYaw * 0.9 - deltaRoll * 0.6);
        this.leftEarGroup.rotation.z = this.earPosL;
        this.rightEarGroup.rotation.z = this.earPosR;
    }

    render() {
        this.renderer.render(this.scene, this.camera);
    }
}
