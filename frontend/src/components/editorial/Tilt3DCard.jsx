import React, { useRef, useState } from "react";
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from "framer-motion";

/**
 * Pointer-tracked 3D perspective wrapper with live warm studio spotlight for showcase cards.
 */
export default function Tilt3DCard({ children, className = "", maxTilt = 9 }) {
    const prefersReducedMotion = useReducedMotion();
    const cardRef = useRef(null);
    const [hovered, setHovered] = useState(false);
    const rx = useMotionValue(0);
    const ry = useMotionValue(0);
    const spotX = useMotionValue(50);
    const spotY = useMotionValue(50);

    const springConfig = { stiffness: 280, damping: 22, mass: 0.32 };
    const springRx = useSpring(rx, springConfig);
    const springRy = useSpring(ry, springConfig);
    const springSpotX = useSpring(spotX, { stiffness: 320, damping: 28 });
    const springSpotY = useSpring(spotY, { stiffness: 320, damping: 28 });
    const scale = useSpring(hovered ? 1.026 : 1, springConfig);
    const spotlightBg = useMotionTemplate`radial-gradient(260px circle at ${springSpotX}% ${springSpotY}%, rgba(255, 250, 240, 0.62), rgba(154, 77, 46, 0.08) 46%, transparent 74%)`;

    function handleMove(e) {
        if (prefersReducedMotion || !cardRef.current) return;
        const rect = cardRef.current.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width;
        const ny = (e.clientY - rect.top) / rect.height;
        rx.set(-(ny - 0.5) * maxTilt * 2);
        ry.set((nx - 0.5) * maxTilt * 2);
        spotX.set(nx * 100);
        spotY.set(ny * 100);
    }

    function handleEnter() {
        setHovered(true);
    }

    function handleLeave() {
        setHovered(false);
        rx.set(0);
        ry.set(0);
        spotX.set(50);
        spotY.set(50);
    }

    if (prefersReducedMotion) {
        return <div className={className}>{children}</div>;
    }

    return (
        <div style={{ perspective: 1100 }} className="w-full">
            <motion.div
                ref={cardRef}
                onMouseEnter={handleEnter}
                onMouseMove={handleMove}
                onMouseLeave={handleLeave}
                style={{
                    rotateX: springRx,
                    rotateY: springRy,
                    scale,
                    transformStyle: "preserve-3d",
                }}
                className={`relative ${className}`}
            >
                {children}
                <motion.div
                    aria-hidden="true"
                    style={{ background: spotlightBg }}
                    className={`pointer-events-none absolute inset-0 rounded-[26px] transition-opacity duration-200 ${hovered ? "opacity-100" : "opacity-0"}`}
                />
            </motion.div>
        </div>
    );
}
