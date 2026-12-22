import * as THREE from 'three';

const material = (color, metalness = 0) => new THREE.MeshStandardMaterial({ color, metalness, roughness: 0.55 });

function mesh(group, geometry, surface, x, y, z) {
    const part = new THREE.Mesh(geometry, surface);
    part.position.set(x, y, z);
    group.add(part);
    return part;
}

export function createHeadwear(style) {
    const group = new THREE.Group();
    const black = material(0x262039);
    const red = material(0xc92340);
    const white = material(0xfff1de);
    const brim = (radius, surface, y = 4.45) =>
        mesh(group, new THREE.CylinderGeometry(radius, radius, 0.22, 40), surface, 0, y, 0);

    if (style === 'hat') {
        brim(3.2, black);
        mesh(group, new THREE.CylinderGeometry(1.94, 2.12, 2.1, 36), black, 0, 5.55, 0);
        mesh(group, new THREE.CylinderGeometry(2.15, 2.18, 0.32, 36), red, 0, 4.78, 0);
    } else if (style === 'cap') {
        const denim = material(0x435963);
        const visor = material(0x303e45);
        mesh(group, new THREE.SphereGeometry(1, 36, 24), denim, 0, 4.55, 0).scale.set(2.75, 1.25, 2.57);
        const peak = mesh(group, new THREE.SphereGeometry(1, 36, 16), visor, 0, 4.26, 2.4);
        peak.scale.set(2.26, 0.17, 1.61);
        peak.rotation.x = 0.14;
        mesh(group, new THREE.SphereGeometry(0.18, 12, 8), visor, 0, 5.81, 0);
        mesh(group, new THREE.BoxGeometry(0.66, 0.26, 0.07), material(0xc5a883), 0, 4.89, 2.48);
    } else if (style === 'christmas' || style === 'birthday') {
        const santa = style === 'christmas';
        const fabric = santa ? red : material(0x703cd0);
        const trim = santa ? white : material(0xffaf39);
        const height = santa ? 3.05 : 2.95;
        const radius = santa ? 2.48 : 1.86;
        const cone = mesh(group, new THREE.ConeGeometry(radius, height, 40, santa ? 18 : 1), fabric, 0, 4.55 + height / 2, 0);
        if (santa) {
            const points = cone.geometry.attributes.position;
            for (let i = 0; i < points.count; i++) {
                const t = (points.getY(i) + height / 2) / height;
                points.setX(i, points.getX(i) + 1.65 * t * t);
                points.setY(i, points.getY(i) - 0.48 * t * t);
            }
            cone.geometry.computeVertexNormals();
        }
        if (santa) {
            const cuff = mesh(group, new THREE.TorusGeometry(radius - 0.1, 0.37, 14, 40), trim, 0, 4.57, 0);
            cuff.rotation.x = Math.PI / 2;
            cuff.scale.y = 0.93;
        } else {
            brim(radius + 0.1, trim, 4.6);
        }
        mesh(group, new THREE.SphereGeometry(santa ? 0.48 : 0.29, 20, 14), trim,
            santa ? 1.65 : 0, 4.55 + height - (santa ? 0.48 : 0), 0);
        if (!santa) {
            for (let i = 0; i < 12; i++) {
                const angle = i * 2.4;
                const t = 0.16 + (i % 4) * 0.16;
                const r = radius * (1 - t);
                mesh(group, new THREE.SphereGeometry(0.12, 10, 8), trim,
                    Math.sin(angle) * r, 4.55 + height * t, Math.cos(angle) * r);
            }
        }
    } else if (style === 'halo') {
        const gold = new THREE.MeshStandardMaterial({ color: 0xffd45b, emissive: 0x8b5200, emissiveIntensity: 0.65 });
        mesh(group, new THREE.TorusGeometry(2.15, 0.19, 16, 64), gold, 0, 6.3, 0).rotation.x = Math.PI / 2;
    } else if (style === 'horns') {
        const crimson = material(0x9e2036);
        for (const side of [-1, 1]) {
            const horn = new THREE.ConeGeometry(0.7, 2.05, 32, 16);
            const vertices = horn.attributes.position;
            for (let i = 0; i < vertices.count; i++) {
                const t = vertices.getY(i) / 2.05 + 0.5;
                vertices.setX(i, vertices.getX(i) + side * (0.55 * t - 1.35 * t * t));
                vertices.setZ(i, vertices.getZ(i) + 0.45 * t * t);
            }
            horn.computeVertexNormals();
            mesh(group, horn, crimson, side * 2.05, 5.0, 0.65);
        }
    } else if (style === 'wukong') {
        const gold = material(0xffbd32, 0.48);
        const bandPoints = Array.from({ length: 64 }, (_, i) => {
            const angle = i * Math.PI / 32;
            const front = Math.cos(angle);
            return new THREE.Vector3(3.65 * Math.sin(angle), 3.47 - 0.16 * front,
                (front > 0 ? 3.96 : 3.05) * front);
        });
        const bandPath = new THREE.CatmullRomCurve3(bandPoints, true);
        mesh(group, new THREE.TubeGeometry(bandPath, 96, 0.16, 12, true), gold, 0, 0, 0);

        // Mirrored scrolls rise from the front of the circlet.
        for (const side of [-1, 1]) {
            const points = [
                [1.72, 3.33, 3.50], [1.33, 3.56, 3.73], [1.13, 4.03, 3.78],
                [0.82, 4.39, 3.82], [0.39, 4.41, 3.87], [0.18, 4.10, 3.92],
                [0.36, 3.87, 3.96], [0.63, 3.91, 3.95], [0.72, 4.12, 3.91]
            ].map(([x, y, z]) => new THREE.Vector3(side * x, y, z));
            mesh(group, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 48, 0.15, 12),
                gold, 0, 0, 0);
        }
        group.scale.setScalar(0.61);
        group.position.y = 2.75;
    } else if (style === 'crown') {
        const gold = material(0xffba26, 0.42);
        const jewel = material(0xbf214e);
        brim(2.45, gold, 4.65).scale.y = 2.3;
        for (let i = 0; i < 8; i++) {
            const angle = i * Math.PI / 4;
            const x = Math.sin(angle) * 1.92;
            const z = Math.cos(angle) * 1.92;
            mesh(group, new THREE.ConeGeometry(0.78, 1.54, 4), gold, x, 5.55, z).rotation.y = angle + Math.PI / 4;
            mesh(group, new THREE.SphereGeometry(0.19, 16, 12), jewel, x, 6.35, z);
        }
    }
    return group;
}

function partyFrame(style) {
    const points = [];
    const count = style === 'stars' ? 10 : 48;
    for (let i = 0; i < count; i++) {
        const angle = i * Math.PI * 2 / count;
        if (style === 'stars') {
            const radius = i % 2 === 0 ? 1.26 : 0.83;
            points.push(new THREE.Vector3(Math.sin(angle) * radius, Math.cos(angle) * radius, 0));
        } else {
            const x = Math.sin(angle) ** 3 * 1.18;
            const y = (13 * Math.cos(angle) - 5 * Math.cos(2 * angle) - 2 * Math.cos(3 * angle) - Math.cos(4 * angle)) / 16;
            points.push(new THREE.Vector3(x, y + 0.15, 0));
        }
    }
    const outline = new THREE.CatmullRomCurve3(points, true, 'catmullrom', 0.18);
    return new THREE.TubeGeometry(outline, 80, 0.105, 8, true);
}

export function createEyewear(style) {
    const group = new THREE.Group();
    const sunglasses = style === 'sunglasses';
    const party = style === 'stars' || style === 'hearts';
    const frame = material(style === 'stars' ? 0xffb321 : style === 'hearts' ? 0xea426e : sunglasses ? 0x23202c : 0x463030);
    const outline = party ? partyFrame(style) : new THREE.TorusGeometry(1, 0.095, 10, 36);
    for (const x of [-1.45, 1.45]) {
        mesh(group, outline, frame, x, 1.23, 4.63)
            .scale.set(party ? 1 : 1.18, sunglasses ? 0.93 : 1.2, 1);
        if (sunglasses) {
            mesh(group, new THREE.SphereGeometry(1, 28, 16), material(0x29203a), x, 1.23, 4.6)
                .scale.set(1.15, 0.89, 0.16);
        }
        const arm = mesh(group, new THREE.BoxGeometry(0.15, 0.16, 2), frame,
            Math.sign(x) * 2.63, 1.43, 3.65);
        arm.rotation.y = -Math.sign(x) * 0.28;
    }
    mesh(group, new THREE.CapsuleGeometry(0.09, 0.52, 4, 12), frame, 0, 1.57, 4.63).rotation.z = Math.PI / 2;
    return group;
}
