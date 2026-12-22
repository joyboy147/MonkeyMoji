const unit = (value) => Math.max(0, Math.min(1, value));

export function measureLipGap(landmarks, aspect) {
    const upper = landmarks?.[13];
    const lower = landmarks?.[14];
    const leftEye = landmarks?.[33];
    const rightEye = landmarks?.[263];
    if (!upper || !lower || !leftEye || !rightEye) return null;
    // Eye distance is a steadier reference than mouth width during a pucker.
    const distance = (a, b) => Math.hypot((a.x - b.x) * aspect, a.y - b.y, (a.z - b.z) * aspect);
    const eyeSpan = distance(leftEye, rightEye);
    const ratio = distance(upper, lower) / eyeSpan;
    return eyeSpan > 0.005 && Number.isFinite(ratio) ? ratio : null;
}

export function solveMouthAperture(gap, jaw, close, gain) {
    if (gap == null) return unit(Math.max(0, jaw - 0.055) * 1.55 * gain * (1 - close));
    // Use the visible lip gap for closure and small syllables. Preserve some
    // extra jaw travel on open vowels without forcing the lips apart at rest.
    const opening = unit((gap - 0.015) * 3.5 * gain);
    return unit(opening + unit(opening * 3) * jaw * 0.14);
}
