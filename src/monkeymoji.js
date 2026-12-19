/** Original procedural MonkeyMoji character built from Three.js primitives. */
import * as THREE from 'three';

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

    async load() {
        const fur = new THREE.MeshStandardMaterial({ color: 0x8a4f27, roughness: 0.82 });
        const furLight = new THREE.MeshStandardMaterial({ color: 0xc8793d, roughness: 0.78 });
        const skin = new THREE.MeshStandardMaterial({ color: 0xe5aa72, roughness: 0.72 });
        const innerEar = new THREE.MeshStandardMaterial({ color: 0xe89486, roughness: 0.8 });
        const dark = new THREE.MeshStandardMaterial({ color: 0x21130d, roughness: 0.55 });
        const eyeWhite = new THREE.MeshStandardMaterial({ color: 0xfff9e9, roughness: 0.25 });
        const iris = new THREE.MeshStandardMaterial({ color: 0x3b2415, roughness: 0.28 });
        const black = new THREE.MeshStandardMaterial({ color: 0x080604, roughness: 0.18 });
        const mouth = new THREE.MeshStandardMaterial({ color: 0x3a1011, roughness: 0.7 });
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
        this.nose = this.makeMesh(sphere(24, 16), dark, [0, -0.25, 4.62], [0.8, 0.55, 0.38]);
        this.makeMesh(sphere(12, 8), black, [-0.27, -0.28, 4.94], [0.12, 0.1, 0.06]);
        this.makeMesh(sphere(12, 8), black, [0.27, -0.28, 4.94], [0.12, 0.1, 0.06]);

        // The upper mouth remains anchored while only the lower jaw moves.
        // This produces much more natural speech than translating one mouth mesh.
        this.mouthGroup = new THREE.Group();
        this.mouthGroup.position.set(0, -1.72, 4.34);
        this.modelRoot.add(this.mouthGroup);
        this.mouthCavity = this.makeMesh(sphere(28, 18), mouth, [0, -0.12, 0], [1.48, 0.24, 0.18], this.mouthGroup);
        this.upperLip = this.makeMesh(new THREE.TorusGeometry(0.76, 0.13, 10, 28, Math.PI), skin, [0, 0.02, 0.22], [1.45, 0.75, 0.65], this.mouthGroup);
        this.leftMouthCorner = this.makeMesh(sphere(16, 12), mouth, [-1.1, -0.02, 0.18], [0.12, 0.12, 0.08], this.mouthGroup);
        this.rightMouthCorner = this.makeMesh(sphere(16, 12), mouth, [1.1, -0.02, 0.18], [0.12, 0.12, 0.08], this.mouthGroup);
        this.upperTeeth = this.makeMesh(new THREE.CapsuleGeometry(0.13, 1.05, 4, 12), teethMaterial, [0, -0.16, 0.13], [1, 1, 0.7], this.mouthGroup);
        this.upperTeeth.rotation.z = Math.PI / 2;

        this.jawGroup = new THREE.Group();
        this.jawGroup.position.set(0, -1.77, 4.36);
        this.modelRoot.add(this.jawGroup);
        this.lowerLip = this.makeMesh(new THREE.TorusGeometry(0.76, 0.13, 10, 28, Math.PI), skin, [0, -0.05, 0.22], [1.45, 0.75, 0.65], this.jawGroup);
        this.lowerLip.rotation.z = Math.PI;
        this.lowerTeeth = this.makeMesh(new THREE.CapsuleGeometry(0.11, 0.92, 4, 12), teethMaterial, [0, 0.08, 0.12], [1, 1, 0.7], this.jawGroup);
        this.lowerTeeth.rotation.z = Math.PI / 2;
        this.tongue = this.makeMesh(sphere(20, 12), tongueMaterial, [0, -0.34, 0.16], [0.85, 0.17, 0.11], this.jawGroup);

        const box = new THREE.Box3().setFromObject(this.modelRoot);
        const center = box.getCenter(new THREE.Vector3());
        box.getSize(this.modelSize);
        this.modelRoot.position.sub(center);
        this.isLoaded = true;
        this.onWindowResize();
        console.log('Original procedural MonkeyMoji character created');
        return this.avatar;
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

    updateTracking(data, settings) {
        if (!this.isLoaded || !data?.detected) return;
        const { position, rotation, faceWidth, blendshapes } = data;
        const { headScale = 1.25, neckOffsetY = 0, neckOffsetX = 0, depthOffsetZ = 0, mouthMultiplier = 1.4, smileMultiplier = 1.3, eyeBlinkMultiplier = 1.1, browMultiplier = 1.2, earPhysics = true, rotMultiplier = 1 } = settings;
        if (this.mode === 'overlay') {
            const distance = Math.max(1, this.camera.position.z - depthOffsetZ);
            const visibleHeight = 2 * Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)) * distance;
            const visibleWidth = visibleHeight * this.camera.aspect;
            this.avatar.position.set((position.x - 0.5) * visibleWidth + neckOffsetX, -(position.y - 0.5) * visibleHeight + neckOffsetY, depthOffsetZ);
            this.avatar.scale.setScalar((faceWidth * visibleWidth * headScale * 1.08) / Math.max(0.001, this.modelSize.x));
        } else {
            this.avatar.position.set(0, neckOffsetY * 0.5, depthOffsetZ);
            const distance = Math.max(1, this.camera.position.z - depthOffsetZ);
            const visibleHeight = 2 * Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)) * distance;
            this.avatar.scale.setScalar((visibleHeight * 0.62 * headScale) / this.modelSize.y);
        }
        const factor = this.mode === 'overlay' ? rotMultiplier : rotMultiplier * 0.9;
        this.avatar.rotation.set(-rotation.pitch * factor, -rotation.yaw * factor, -rotation.roll * factor);
        this.applyExpressions(blendshapes || {}, { mouthMultiplier, smileMultiplier, eyeBlinkMultiplier, browMultiplier });
        if (earPhysics) this.updateEarPhysics(rotation.yaw, rotation.roll);
    }

    applyExpressions(bs, multipliers) {
        // MediaPipe reports a small jaw value even at rest. A stronger dead
        // zone stops the character looking open-mouthed while the user is still.
        const jaw = clamp01(Math.max(0, (bs.jawOpen || 0) - 0.075) * 1.85 * multipliers.mouthMultiplier);
        const smileL = clamp01((bs.mouthSmileLeft || 0) * multipliers.smileMultiplier);
        const smileR = clamp01((bs.mouthSmileRight || 0) * multipliers.smileMultiplier);
        const smile = (smileL + smileR) * 0.5;
        const frownL = clamp01(bs.mouthFrownLeft);
        const frownR = clamp01(bs.mouthFrownRight);
        const pucker = clamp01(Math.max(bs.mouthPucker || 0, bs.mouthFunnel || 0) * 1.5);
        const mouthSide = clamp01(bs.mouthRight) - clamp01(bs.mouthLeft);
        const width = Math.max(0.64, 1 + smile * 0.18 - pucker * 0.36);
        this.mouthGroup.position.x = mouthSide * 0.18;
        this.jawGroup.position.y = -1.77 - jaw * 0.52;
        this.jawGroup.position.x = mouthSide * 0.25;
        this.mouthCavity.position.y = -0.1 - jaw * 0.2;
        this.mouthCavity.scale.set(1.42 * width, 0.16 + jaw * 0.9, 0.16 + pucker * 0.3);
        this.upperLip.scale.set(1.38 * width, 0.64 + pucker * 0.28, 0.58 + pucker * 0.32);
        this.lowerLip.scale.set(1.38 * width, 0.64 + jaw * 0.14 + pucker * 0.28, 0.58 + pucker * 0.32);
        this.upperTeeth.visible = jaw > 0.2 && pucker < 0.68;
        this.lowerTeeth.visible = jaw > 0.58 && pucker < 0.62;
        this.upperTeeth.scale.y = width;
        this.lowerTeeth.scale.y = width * 0.92;
        this.tongue.visible = jaw > 0.48;
        this.tongue.position.y = -0.25 - jaw * 0.08;
        this.tongue.scale.x = 0.85 * width;

        // Each corner follows its own smile/frown score, preserving asymmetry.
        const leftCornerY = -0.02 + smileL * 0.28 - frownL * 0.22;
        const rightCornerY = -0.02 + smileR * 0.28 - frownR * 0.22;
        this.leftMouthCorner.position.set(-1.1 * width, leftCornerY, 0.2 + pucker * 0.25);
        this.rightMouthCorner.position.set(1.1 * width, rightCornerY, 0.2 + pucker * 0.25);
        this.upperLip.rotation.z = (smileR - smileL + frownL - frownR) * 0.12;
        this.lowerLip.rotation.z = Math.PI + (smileR - smileL + frownL - frownR) * 0.1;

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
