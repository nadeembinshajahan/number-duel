"use client";

import { useEffect, useState } from "react";

interface GameTimerProps {
    startTime: number; // Timestamp when game started
}

export function GameTimer({ startTime }: GameTimerProps) {
    const [elapsed, setElapsed] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setElapsed(Date.now() - startTime);
        }, 100); // Update every 100ms for smooth seconds

        return () => clearInterval(interval);
    }, [startTime]);

    const formatTime = (ms: number) => {
        const totalSeconds = Math.floor(ms / 1000);
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        return `${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
    };

    return (
        <div className="font-mono text-xl font-bold text-white/80 bg-black/20 px-3 py-1 rounded-lg">
            {formatTime(elapsed)}
        </div>
    );
}
