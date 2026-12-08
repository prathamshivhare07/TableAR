import React, { useEffect, useRef } from "react";
import { useMotionValueEvent, useReducedMotion } from "framer-motion";

function pad3(n) {
    return String(n).padStart(3, "0");
}

function easeInOutSine(t) {
    return -(Math.cos(Math.PI * Math.max(0, Math.min(1, t))) - 1) / 2;
}

function drawCover(ctx, img, cw, ch, focusX = 0.5, focusY = 0.5, alpha = 1) {
    if (!img || !img.naturalWidth || !img.naturalHeight || alpha <= 0.002) return;
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const scale = Math.max(cw / iw, ch / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    const dx = (cw - dw) * focusX;
    const dy = (ch - dh) * focusY;

    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.drawImage(img, dx, dy, dw, dh);
    ctx.restore();
}

function getNearestReady(bucket, targetIdx) {
    if (!bucket || bucket.length === 0) return null;
    if (bucket[targetIdx]?.complete && bucket[targetIdx]?.naturalWidth > 0) {
        return bucket[targetIdx];
    }
    for (let offset = 1; offset < bucket.length; offset++) {
        const prev = targetIdx - offset;
        if (prev >= 0 && bucket[prev]?.complete && bucket[prev]?.naturalWidth > 0) {
            return bucket[prev];
        }
        const next = targetIdx + offset;
        if (next < bucket.length && bucket[next]?.complete && bucket[next]?.naturalWidth > 0) {
            return bucket[next];
        }
    }
    return null;
}

function drawInterpolatedClip(ctx, bucket, pLocal, cw, ch, focusX, overallAlpha = 1) {
    const n = bucket?.length || 0;
    if (n === 0 || overallAlpha <= 0.002) return;

    const clampedLocal = Math.max(0, Math.min(1, pLocal));
    const exactIdx = clampedLocal * Math.max(0, n - 1);
    const idxA = Math.floor(exactIdx);
    const idxB = Math.min(n - 1, idxA + 1);
    const frac = exactIdx - idxA;

    const imgA = getNearestReady(bucket, idxA);
    if (overallAlpha >= 0.995) {
        drawCover(ctx, imgA, cw, ch, focusX, 0.5, 1);
        if (idxB !== idxA && frac > 0.015) {
            const imgB = getNearestReady(bucket, idxB);
            if (imgB && imgB !== imgA) {
                drawCover(ctx, imgB, cw, ch, focusX, 0.5, frac);
            }
        }
    } else {
        drawCover(ctx, imgA, cw, ch, focusX, 0.5, overallAlpha);
    }
}

/**
 * Progressive high-DPI HTML5 <canvas> frame-sequence scrubber with sub-frame
 * optical interpolation chaining Clip 1 -> Clip 2 -> Clip 3 seamlessly.
 */
export default function FlowCanvasStage({
    progress,
    manifest,
    fallbackImg,
    className = "",
}) {
    const prefersReducedMotion = useReducedMotion();
    const wrapRef = useRef(null);
    const canvasRef = useRef(null);
    const framesRef = useRef({ clip1: [], clip2: [], clip3: [] });
    const latestProgressRef = useRef(0);
    const rafRef = useRef(null);

    const drawAtProgress = useRef(null);
    drawAtProgress.current = (v) => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const cw = canvas.width;
        const ch = canvas.height;
        if (!cw || !ch) return;

        const { clip1, clip2, clip3 } = framesRef.current;
        const hasClip3 = clip3.length > 0;
        const tl = {
            clip1End: manifest?.timeline?.clip1End ?? (hasClip3 ? 0.32 : 0.44),
            crossfade1Start: manifest?.timeline?.crossfade1Start ?? (hasClip3 ? 0.315 : 0.42),
            crossfade1End: manifest?.timeline?.crossfade1End ?? (hasClip3 ? 0.345 : 0.50),
            clip2Start: manifest?.timeline?.clip2Start ?? (hasClip3 ? 0.34 : 0.48),
            clip2End: manifest?.timeline?.clip2End ?? (hasClip3 ? 0.71 : 0.87),
            crossfade2Start: manifest?.timeline?.crossfade2Start ?? 0.705,
            crossfade2End: manifest?.timeline?.crossfade2End ?? 0.73,
            clip3Start: manifest?.timeline?.clip3Start ?? 0.725,
            clip3End: manifest?.timeline?.clip3End ?? 0.93,
        };

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.clearRect(0, 0, cw, ch);

        const clamped = Math.max(0, Math.min(1, v));
        const isPortrait = ch > cw;
        const spreadFocusX = isPortrait ? 0.64 : 0.58;

        const mapClip1 = (t) => Math.max(0, Math.min(1, t / Math.max(0.01, tl.clip1End)));
        const mapClip2 = (t) => {
            const lin = Math.max(0, Math.min(1, (t - tl.clip2Start) / Math.max(0.01, tl.clip2End - tl.clip2Start)));
            return lin;
        };
        const mapClip3 = (t) => {
            const lin = Math.max(0, Math.min(1, (t - tl.clip3Start) / Math.max(0.01, tl.clip3End - tl.clip3Start)));
            return 1 - Math.pow(1 - lin, 1.25);
        };

        const focusForClip2 = (p2) => 0.5 + (spreadFocusX - 0.5) * easeInOutSine(Math.min(1, p2 * 1.4));
        const focusForClip3 = (p3) => spreadFocusX + (0.5 - spreadFocusX) * easeInOutSine(Math.min(1, p3 * 1.2));

        if (clamped <= tl.crossfade1Start) {
            drawInterpolatedClip(ctx, clip1, mapClip1(clamped), cw, ch, 0.5, 1);
        } else if (clamped < tl.crossfade1End) {
            const blend1 = easeInOutSine((clamped - tl.crossfade1Start) / Math.max(0.001, tl.crossfade1End - tl.crossfade1Start));
            const p2 = mapClip2(clamped);
            drawInterpolatedClip(ctx, clip1, mapClip1(clamped), cw, ch, 0.5, 1);
            drawInterpolatedClip(ctx, clip2, p2, cw, ch, focusForClip2(p2), blend1);
        } else if (!hasClip3 || clamped <= tl.crossfade2Start) {
            const p2 = mapClip2(clamped);
            drawInterpolatedClip(ctx, clip2, p2, cw, ch, focusForClip2(p2), 1);
        } else if (clamped < tl.crossfade2End) {
            const blend2 = easeInOutSine((clamped - tl.crossfade2Start) / Math.max(0.001, tl.crossfade2End - tl.crossfade2Start));
            const p2 = mapClip2(clamped);
            const p3 = mapClip3(clamped);
            drawInterpolatedClip(ctx, clip2, p2, cw, ch, focusForClip2(p2), 1);
            drawInterpolatedClip(ctx, clip3, p3, cw, ch, focusForClip3(p3), blend2);
        } else {
            const p3 = mapClip3(clamped);
            drawInterpolatedClip(ctx, clip3, p3, cw, ch, focusForClip3(p3), 1);
        }
    };

    // Size canvas cleanly to devicePixelRatio & container rect
    useEffect(() => {
        if (prefersReducedMotion || !wrapRef.current || !canvasRef.current) return;
        const wrap = wrapRef.current;
        const canvas = canvasRef.current;

        const updateSize = () => {
            const rect = wrap.getBoundingClientRect();
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            const targetW = Math.max(1, Math.round(rect.width * dpr));
            const targetH = Math.max(1, Math.round(rect.height * dpr));
            if (canvas.width !== targetW || canvas.height !== targetH) {
                canvas.width = targetW;
                canvas.height = targetH;
                drawAtProgress.current?.(latestProgressRef.current);
            }
        };

        latestProgressRef.current = typeof progress?.get === "function" ? progress.get() : 0;
        updateSize();
        drawAtProgress.current?.(latestProgressRef.current);
        const ro = new ResizeObserver(updateSize);
        ro.observe(wrap);
        window.addEventListener("resize", updateSize);
        return () => {
            ro.disconnect();
            window.removeEventListener("resize", updateSize);
            if (rafRef.current) cancelAnimationFrame(rafRef.current);
        };
    }, [prefersReducedMotion, progress]);

    // Progressive two-stage frame loader across Clip 1 -> Clip 2 -> Clip 3
    useEffect(() => {
        if (prefersReducedMotion || !manifest) return;
        let cancelled = false;
        const isSmallViewport = typeof window !== "undefined" && window.innerWidth < 768;

        const configs = [
            { key: "clip1", cfg: manifest.clip1 },
            { key: "clip2", cfg: manifest.clip2 },
            ...(manifest.clip3 ? [{ key: "clip3", cfg: manifest.clip3 }] : []),
        ];

        const buckets = { clip1: [], clip2: [], clip3: [] };
        for (const { key, cfg } of configs) {
            buckets[key] = new Array(cfg?.count || 0).fill(null);
        }
        framesRef.current = buckets;

        const loadOne = (bucket, base, idx) =>
            new Promise((resolve) => {
                if (cancelled) return resolve();
                const img = new Image();
                img.decoding = "async";
                img.onload = () => {
                    if (cancelled) return resolve();
                    bucket[idx] = img;
                    if (idx === 0) {
                        drawAtProgress.current?.(latestProgressRef.current);
                    }
                    resolve();
                };
                img.onerror = () => resolve();
                img.src = `${base}/frame_${pad3(idx)}.webp`;
            });

        async function loadAllProgressively() {
            // Stage 1: Frame 0 of each clip + stride-4 keyframes for immediate silky scrub
            const priorityTasks = [];
            for (const { key, cfg } of configs) {
                const base = isSmallViewport ? cfg.baseMobile : cfg.baseDesktop;
                const n = cfg.count;
                for (let i = 0; i < n; i += 4) {
                    priorityTasks.push(loadOne(buckets[key], base, i));
                }
            }
            await Promise.all(priorityTasks);
            if (cancelled) return;
            drawAtProgress.current?.(latestProgressRef.current);

            // Stage 2: Sequential batched fill across Clip 1 -> Clip 2 -> Clip 3
            const queue = [];
            for (const { key, cfg } of configs) {
                const base = isSmallViewport ? cfg.baseMobile : cfg.baseDesktop;
                const n = cfg.count;
                for (let i = 1; i < n; i++) {
                    if (i % 4 !== 0) queue.push([buckets[key], base, i]);
                }
            }

            const BATCH = 18;
            for (let offset = 0; offset < queue.length; offset += BATCH) {
                if (cancelled) return;
                await Promise.all(queue.slice(offset, offset + BATCH).map(([b, base, idx]) => loadOne(b, base, idx)));
            }
            if (!cancelled) {
                drawAtProgress.current?.(latestProgressRef.current);
            }
        }

        loadAllProgressively();
        return () => {
            cancelled = true;
        };
    }, [manifest, prefersReducedMotion]);

    // Subscribe to Framer Motion scroll progress with zero React re-renders
    useMotionValueEvent(progress, "change", (v) => {
        latestProgressRef.current = v;
        if (prefersReducedMotion) return;
        if (rafRef.current) cancelAnimationFrame(rafRef.current);
        rafRef.current = requestAnimationFrame(() => {
            drawAtProgress.current?.(v);
        });
    });

    if (prefersReducedMotion) {
        return (
            <div className={`relative w-full h-full overflow-hidden ${className}`}>
                <img
                    src={fallbackImg}
                    alt="Artisan gourmet burger on ceramic plate"
                    className="w-full h-full object-cover"
                />
            </div>
        );
    }

    return (
        <div ref={wrapRef} className={`relative w-full h-full overflow-hidden bg-[#DFD3C1] ${className}`}>
            {/* Initial instant fallback under canvas until frame 0 paints */}
            {fallbackImg && (
                <img
                    src={fallbackImg}
                    alt=""
                    aria-hidden="true"
                    className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none"
                />
            )}
            <canvas
                ref={canvasRef}
                aria-hidden="true"
                className="relative z-10 block w-full h-full"
            />
        </div>
    );
}
