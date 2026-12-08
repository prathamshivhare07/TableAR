import React, {
    useEffect,
    useRef,
    useState,
    forwardRef,
    useImperativeHandle,
} from "react";

let loaderPromise = null;

function loadModelViewer() {
    if (loaderPromise) return loaderPromise;

    loaderPromise = new Promise((resolve, reject) => {
        if (
            window.customElements &&
            window.customElements.get("model-viewer")
        ) {
            resolve();
            return;
        }

        const s = document.createElement("script");
        s.type = "module";
        s.src = "https://unpkg.com/@google/model-viewer/dist/model-viewer.min.js";
        s.onload = () => resolve();
        s.onerror = () => reject(new Error("Failed to load model-viewer"));
        document.head.appendChild(s);
    });

    return loaderPromise;
}

const ModelViewer = forwardRef(function ModelViewer(
    {
        src,
        iosSrc,
        poster,
        alt = "3D dish preview",
        ar = true,
        autoRotate = true,
        cameraControls = true,
        interactionPrompt = "auto",
        cameraOrbit,
        fieldOfView,
        onUserInteract,
        className = "",
        style = {},
        ...rest
    },
    forwardedRef
) {
    const [ready, setReady] = useState(false);
    const ref = useRef(null);
    const onInteractRef = useRef(onUserInteract);
    onInteractRef.current = onUserInteract;

    useImperativeHandle(forwardedRef, () => ({
        activateAR() {
            if (ref.current?.activateAR) {
                ref.current.activateAR();
            }
        },
        setCamera({ orbit, target, fov, exposure } = {}) {
            const mv = ref.current;
            if (!mv) return;
            if (orbit !== undefined) mv.cameraOrbit = orbit;
            if (target !== undefined) mv.cameraTarget = target;
            if (fov !== undefined) mv.fieldOfView = fov;
            if (exposure !== undefined) mv.exposure = exposure;
        },
        getElement() {
            return ref.current;
        },
    }));

    useEffect(() => {
        loadModelViewer()
            .then(() => setReady(true))
            .catch(() => setReady(false));
    }, []);

    useEffect(() => {
        if (!ready || !ref.current) return;
        const mv = ref.current;

        const onCameraChange = (e) => {
            if (e?.detail?.source === "user-interaction" && onInteractRef.current) {
                onInteractRef.current(e.detail);
            }
        };

        mv.addEventListener("camera-change", onCameraChange);
        return () => {
            mv.removeEventListener("camera-change", onCameraChange);
        };
    }, [ready]);

    if (!ready) {
        return (
            <div
                className={`flex items-center justify-center bg-[#EAE0D0]/60 ${className}`}
                style={style}
                data-testid="model-viewer-loading"
            >
                <div className="text-[11px] uppercase tracking-[0.2em] text-[#6A584C] font-semibold">
                    Preparing 3D Plate…
                </div>
            </div>
        );
    }

    return React.createElement(
        "model-viewer",
        {
            ref,
            src,
            "ios-src": iosSrc,
            poster,
            alt,
            ar: ar ? true : undefined,
            "ar-modes": "webxr scene-viewer quick-look",
            "ar-scale": "fixed",
            "ar-placement": "floor",
            "camera-controls": cameraControls ? true : undefined,
            "auto-rotate": autoRotate ? true : undefined,
            "disable-zoom": rest.disableZoom ? true : undefined,
            "interaction-prompt": interactionPrompt,
            "camera-orbit": cameraOrbit,
            "field-of-view": fieldOfView,
            "shadow-intensity": "1",
            "shadow-softness": "1",
            "environment-image": "neutral",
            exposure: "1.1",
            loading: "eager",
            reveal: "auto",
            className,
            style: {
                width: "100%",
                height: "100%",
                background: "transparent",
                ...style,
            },
            "data-testid": "model-viewer",
            ...rest,
        },
        React.createElement("div", { slot: "ar-button", style: { display: "none" } }),
        React.createElement(
            "div",
            {
                slot: "interaction-prompt",
                className: "absolute inset-0 flex items-center justify-center pointer-events-none"
            },
            React.createElement(
                "div",
                {
                    className: "bg-[#271811]/88 text-[#FAF6F0] px-6 py-2.5 rounded-full font-semibold text-xs tracking-wide backdrop-blur-md border border-[#FAF6F0]/20 animate-pulse shadow-lg"
                },
                "Move phone slowly to scan the table…"
            )
        )
    );
});

export default ModelViewer;
