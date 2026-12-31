import { useRef, useState } from "react";
import { playKnobTick } from "../../../utils/audioSynth";
import "./SpeedLever.css";

const MIN_RPM = 16;
const MAX_RPM = 78;

function clampRpm(val) {
    return Math.round(Math.max(MIN_RPM, Math.min(MAX_RPM, val)) * 10) / 10;
}

export default function SpeedLever({ rpm, onChange }) {
    const trackRef = useRef(null);
    const [isDragging, setIsDragging] = useState(false);
    const lastTickRef = useRef(Math.round(rpm / 8));

    // Top of track = MAX_RPM (78), bottom of track = MIN_RPM (16)
    const ratio = (rpm - MIN_RPM) / (MAX_RPM - MIN_RPM);
    const capTopPct = 10 + (1 - ratio) * 80;

    const updateFromClientY = (clientY) => {
        const track = trackRef.current;
        if (!track) return;
        const rect = track.getBoundingClientRect();
        const pad = rect.height * 0.1;
        const usable = rect.height - pad * 2;
        const rawRatio = 1 - (clientY - (rect.top + pad)) / usable;
        const clampedRatio = Math.max(0, Math.min(1, rawRatio));
        const nextRpm = clampRpm(MIN_RPM + clampedRatio * (MAX_RPM - MIN_RPM));

        const tickBucket = Math.round(nextRpm / 8);
        if (tickBucket !== lastTickRef.current) {
            lastTickRef.current = tickBucket;
            playKnobTick();
        }
        onChange(nextRpm);
    };

    const handlePointerDown = (e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        setIsDragging(true);
        updateFromClientY(e.clientY);
    };

    const handlePointerMove = (e) => {
        if (!isDragging) return;
        updateFromClientY(e.clientY);
    };

    const handlePointerUp = () => {
        if (!isDragging) return;
        setIsDragging(false);
    };

    const handleKeyDown = (e) => {
        if (e.key === "ArrowUp" || e.key === "ArrowRight") {
            e.preventDefault();
            playKnobTick();
            onChange(clampRpm(rpm + 4));
        } else if (e.key === "ArrowDown" || e.key === "ArrowLeft") {
            e.preventDefault();
            playKnobTick();
            onChange(clampRpm(rpm - 4));
        }
    };

    return (
        <div className="speed-lever-module">
            <span className="speed-lever-title">SPEED</span>

            <div
                ref={trackRef}
                role="slider"
                tabIndex={0}
                aria-label="Drag speed lever to adjust turntable RPM"
                aria-valuemin={MIN_RPM}
                aria-valuemax={MAX_RPM}
                aria-valuenow={rpm}
                aria-valuetext={`${rpm.toFixed(1)} RPM`}
                className={`speed-lever-well${isDragging ? " is-dragging" : ""}`}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                onKeyDown={handleKeyDown}
            >
                <div className="speed-ticks speed-ticks--left" aria-hidden="true">
                    <span className="speed-tick speed-tick--major" />
                    <span className="speed-tick" />
                    <span className="speed-tick speed-tick--accent" />
                    <span className="speed-tick" />
                    <span className="speed-tick speed-tick--major" />
                </div>

                <div className="speed-ticks speed-ticks--right" aria-hidden="true">
                    <span className="speed-tick speed-tick--major" />
                    <span className="speed-tick" />
                    <span className="speed-tick speed-tick--accent" />
                    <span className="speed-tick" />
                    <span className="speed-tick speed-tick--major" />
                </div>

                <div className="speed-slot-groove" aria-hidden="true" />

                <div
                    className="speed-lever-cap"
                    style={{ top: `${capTopPct}%` }}
                    aria-hidden="true"
                >
                    <span className="speed-lever-notch" />
                </div>
            </div>

            <span className="speed-lever-readout">{rpm.toFixed(1)} RPM</span>
        </div>
    );
}
