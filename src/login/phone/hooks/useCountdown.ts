import { useEffect, useState } from "react";

function secondsUntil(targetEpochMs: number | undefined): number {
    if (targetEpochMs === undefined) {
        return 0;
    }
    return Math.max(0, Math.ceil((targetEpochMs - Date.now()) / 1000));
}

/** 距离服务端给出的时间点（epoch 毫秒）还剩多少秒，每秒刷新，到 0 停止。 */
export function useCountdown(targetEpochMs: number | undefined): number {
    const [secondsLeft, setSecondsLeft] = useState(() => secondsUntil(targetEpochMs));

    useEffect(() => {
        setSecondsLeft(secondsUntil(targetEpochMs));
        if (secondsUntil(targetEpochMs) === 0) {
            return;
        }
        const timer = window.setInterval(() => {
            const next = secondsUntil(targetEpochMs);
            setSecondsLeft(next);
            if (next === 0) {
                window.clearInterval(timer);
            }
        }, 1000);
        return () => window.clearInterval(timer);
    }, [targetEpochMs]);

    return secondsLeft;
}
