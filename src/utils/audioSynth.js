// Web Audio API synthesizer for EarCandy3D tactile analog interactions
let sharedCtx = null;

const MUTE_STORAGE_KEY = "earcandy_sound_muted";

function readInitialMuteState() {
    try {
        if (typeof window !== "undefined" && window.localStorage) {
            return window.localStorage.getItem(MUTE_STORAGE_KEY) === "true";
        }
    } catch {
        // Ignore storage errors
    }
    return false;
}

let soundMuted = readInitialMuteState();
const muteListeners = new Set();

export function isSoundMuted() {
    return soundMuted;
}

export function setSoundMuted(nextMuted) {
    const normalized = Boolean(nextMuted);
    if (soundMuted === normalized) return;
    soundMuted = normalized;
    try {
        if (typeof window !== "undefined" && window.localStorage) {
            window.localStorage.setItem(MUTE_STORAGE_KEY, String(soundMuted));
        }
    } catch {
        // Ignore storage errors
    }
    muteListeners.forEach((listener) => {
        try {
            listener(soundMuted);
        } catch {
            // Ignore listener errors
        }
    });
}

export function subscribeSoundMuted(listener) {
    if (typeof listener !== "function") return () => {};
    muteListeners.add(listener);
    return () => {
        muteListeners.delete(listener);
    };
}

function getAudioContext() {
    if (typeof window === "undefined") return null;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!sharedCtx) {
        sharedCtx = new Ctx();
    }
    if (sharedCtx.state === "suspended") {
        sharedCtx.resume().catch(() => {});
    }
    return sharedCtx;
}

// C-major pentatonic scale: C5, D5, E5, G5, A5
const PENTATONIC_FREQS = [523.25, 587.33, 659.25, 783.99, 880.0];

/**
 * Warm analog triangle + sine synth pluck tuned to the C-major pentatonic scale.
 * Click plays a full warm pluck; hover plays a softer, briefer shimmer pluck.
 */
export function playPentatonicNote(index, isHover = false) {
    if (soundMuted) return;
    try {
        const ctx = getAudioContext();
        if (!ctx) return;
        // Avoid queueing hover plucks while autoplay policy keeps context suspended
        if (isHover && ctx.state === "suspended") return;

        const safeIdx =
            ((Math.floor(Number(index) || 0) % PENTATONIC_FREQS.length) +
                PENTATONIC_FREQS.length) %
            PENTATONIC_FREQS.length;
        const freq = PENTATONIC_FREQS[safeIdx];
        const now = ctx.currentTime;

        const triOsc = ctx.createOscillator();
        const triGain = ctx.createGain();
        triOsc.type = "triangle";
        triOsc.frequency.setValueAtTime(freq, now);

        const sineOsc = ctx.createOscillator();
        const sineGain = ctx.createGain();
        sineOsc.type = "sine";
        sineOsc.frequency.setValueAtTime(freq, now);

        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(isHover ? 1800 : 2800, now);
        filter.frequency.exponentialRampToValueAtTime(
            isHover ? 900 : 1100,
            now + (isHover ? 0.14 : 0.34)
        );

        if (isHover) {
            triGain.gain.setValueAtTime(0.001, now);
            triGain.gain.linearRampToValueAtTime(0.028, now + 0.008);
            triGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

            sineGain.gain.setValueAtTime(0.001, now);
            sineGain.gain.linearRampToValueAtTime(0.042, now + 0.01);
            sineGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        } else {
            triGain.gain.setValueAtTime(0.001, now);
            triGain.gain.linearRampToValueAtTime(0.11, now + 0.008);
            triGain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);

            sineGain.gain.setValueAtTime(0.001, now);
            sineGain.gain.linearRampToValueAtTime(0.15, now + 0.01);
            sineGain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
        }

        triOsc.connect(triGain);
        sineOsc.connect(sineGain);
        triGain.connect(filter);
        sineGain.connect(filter);
        filter.connect(ctx.destination);

        const stopAt = now + (isHover ? 0.2 : 0.46);
        triOsc.start(now);
        sineOsc.start(now);
        triOsc.stop(stopAt);
        sineOsc.stop(stopAt);
    } catch {
        // Ignore audio playback errors if autoplay policy blocks it
    }
}

/**
 * Punchy analog kick drum thump for product card pedal flip:
 * sine pitch drop 155 Hz -> 42 Hz + subtle crisp beater click.
 */
export function playKickDrum() {
    if (soundMuted) return;
    try {
        const ctx = getAudioContext();
        if (!ctx) return;
        const now = ctx.currentTime;

        // Low-end sub body
        const bodyOsc = ctx.createOscillator();
        const bodyGain = ctx.createGain();
        bodyOsc.type = "sine";
        bodyOsc.frequency.setValueAtTime(155, now);
        bodyOsc.frequency.exponentialRampToValueAtTime(42, now + 0.14);

        bodyGain.gain.setValueAtTime(0.65, now);
        bodyGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

        bodyOsc.connect(bodyGain);
        bodyGain.connect(ctx.destination);
        bodyOsc.start(now);
        bodyOsc.stop(now + 0.26);

        // Beater transient click
        const clickOsc = ctx.createOscillator();
        const clickGain = ctx.createGain();
        clickOsc.type = "triangle";
        clickOsc.frequency.setValueAtTime(920, now);
        clickOsc.frequency.exponentialRampToValueAtTime(140, now + 0.025);

        clickGain.gain.setValueAtTime(0.24, now);
        clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);

        clickOsc.connect(clickGain);
        clickGain.connect(ctx.destination);
        clickOsc.start(now);
        clickOsc.stop(now + 0.035);
    } catch {
        // Ignore audio playback errors if autoplay policy blocks it
    }
}

/**
 * Metallic 1/4" TRS jack snap + warm major-7th analog chime for checkout confirm.
 */
export function playAuxPlugIn() {
    if (soundMuted) return;
    try {
        const ctx = getAudioContext();
        if (!ctx) return;
        const now = ctx.currentTime;

        // 1. Metallic mechanical snap
        const snapOsc = ctx.createOscillator();
        const snapGain = ctx.createGain();
        snapOsc.type = "triangle";
        snapOsc.frequency.setValueAtTime(1450, now);
        snapOsc.frequency.exponentialRampToValueAtTime(210, now + 0.04);

        snapGain.gain.setValueAtTime(0.32, now);
        snapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.048);

        snapOsc.connect(snapGain);
        snapGain.connect(ctx.destination);
        snapOsc.start(now);
        snapOsc.stop(now + 0.055);

        // 2. Warm analog confirmation arpeggio (C5 - E5 - G5 - B5)
        [523.25, 659.25, 783.99, 987.77].forEach((freq, idx) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            const start = now + 0.05 + idx * 0.045;
            osc.type = "sine";
            osc.frequency.setValueAtTime(freq, start);

            gain.gain.setValueAtTime(0.001, start);
            gain.gain.linearRampToValueAtTime(0.11, start + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.001, start + 0.52);

            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(start);
            osc.stop(start + 0.58);
        });
    } catch {
        // Ignore audio errors
    }
}

/**
 * Subtle tactile mechanical detent click for rotary knobs and synth switches.
 */
export function playKnobTick() {
    if (soundMuted) return;
    try {
        const ctx = getAudioContext();
        if (!ctx) return;
        const now = ctx.currentTime;

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(680, now);
        osc.frequency.exponentialRampToValueAtTime(240, now + 0.018);

        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.02);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.025);
    } catch {
        // Ignore audio errors
    }
}
