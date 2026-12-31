import { useCallback, useEffect, useState } from "react";
import {
    isSoundMuted,
    playKnobTick,
    setSoundMuted,
    subscribeSoundMuted,
} from "../utils/audioSynth";

export function useSoundMuted() {
    const [soundMuted, setLocalSoundMuted] = useState(() => isSoundMuted());

    useEffect(() => subscribeSoundMuted(setLocalSoundMuted), []);

    const toggleSoundMuted = useCallback(() => {
        const nextMuted = !isSoundMuted();
        setSoundMuted(nextMuted);
        if (!nextMuted) {
            playKnobTick();
        }
    }, []);

    return [soundMuted, toggleSoundMuted];
}
