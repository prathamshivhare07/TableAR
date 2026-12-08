"""
Table.AR — Google Flow Video / Zip Frame-Sequence Pipeline & Cue Analyzer
=========================================================================
Extracts deduplicated, smoothly paced WebP frame sequences (desktop 1080p +
mobile 720p tiers) from 2 or 3 continuous Google Flow clips or ezgif `.zip`
splits, cleans the bottom-right corner 4-point star watermark cleanly across
both sunlit cream and darker ceramic shadows, updates `flow-anchor-start.jpg`,
outputs `frontend/src/data/flowScrollManifest.json`, and saves a calibration
contact sheet.

Usage:
  python scripts/prepare_flow_frames.py \
      --clip1 Brioche_burger_levitating_upward_79fd672a_1080p-ezgif-split.zip \
      --clip2 Burger_assembly_and_food_arrange_99c75214_1080p-ezgif-split.zip \
      --clip3 Studio_camera_moving_past_food_54e130e5_1080p-ezgif-split.zip \
      --clean-watermark
"""

import argparse
from concurrent.futures import ThreadPoolExecutor
import json
import os
import shutil
import zipfile
from pathlib import Path

import cv2
import numpy as np
from PIL import Image


ROOT_DIR = Path(__file__).resolve().parent.parent
PUBLIC_FRAMES_DIR = ROOT_DIR / "frontend" / "public" / "flow-frames"
ANCHOR_START_PATH = ROOT_DIR / "frontend" / "src" / "assets" / "studio" / "flow-anchor-start.jpg"
MANIFEST_PATH = ROOT_DIR / "frontend" / "src" / "data" / "flowScrollManifest.json"


def _sample_edge_hex(frame_bgr: np.ndarray, y0: int, y1: int, x0: int, x1: int) -> str:
    patch = frame_bgr[y0:y1, x0:x1]
    bgr = patch.mean(axis=(0, 1)).astype(int)
    return f"#{bgr[2]:02X}{bgr[1]:02X}{bgr[0]:02X}"


def _build_star_template(ref_patch: np.ndarray, clip_max: float = 42.0, blur: bool = True) -> tuple[np.ndarray, float]:
    """
    Estimate the subtle corner 4-point star watermark offset from an uncluttered
    tabletop corner patch relative to its perimeter plane.
    """
    f = ref_patch.astype(np.float32)
    h, w = f.shape[:2]
    lb = f[:, :6].mean(axis=1, keepdims=True)
    rb = f[:, -6:].mean(axis=1, keepdims=True)
    tx = np.linspace(0, 1, w).reshape(1, w, 1)
    tb = f[:6, :].mean(axis=0, keepdims=True)
    bb = f[-6:, :].mean(axis=0, keepdims=True)
    ty = np.linspace(0, 1, h).reshape(h, 1, 1)
    bg = 0.5 * (lb * (1.0 - tx) + rb * tx) + 0.5 * (tb * (1.0 - ty) + bb * ty)

    d = np.clip(f - bg, 0.0, clip_max)
    lum = d.mean(axis=2, keepdims=True)
    m = np.clip((lum - 1.5) / 3.0, 0.0, 1.0)
    if blur:
        m = cv2.GaussianBlur(m[:, :, 0], (3, 3), 0.5)[..., None]
    return (d * m).astype(np.float32), float(bg.mean())


def _clean_star_watermark(
    fr: np.ndarray,
    ys: slice,
    xs: slice,
    sd_sharp: np.ndarray,
    ref_luma_sharp: float,
    sd_soft: np.ndarray,
    ref_luma_soft: float,
) -> np.ndarray:
    """
    Cancel the corner 4-point star proportionally to local background brightness
    (neutral luminance scaling up to 2.55x over darker ceramic/shadow while
    leaving bright cream tabletop 1.0x clean).
    """
    patch_u8 = fr[ys, xs]
    lap = float(cv2.Laplacian(cv2.cvtColor(patch_u8, cv2.COLOR_BGR2GRAY), cv2.CV_32F).var())
    use_sharp = lap > 32.0
    sd = sd_sharp if use_sharp else sd_soft
    ref_luma = ref_luma_sharp if use_sharp else ref_luma_soft

    out = fr.copy()
    patch = patch_u8.astype(np.float32)
    bg_est = cv2.GaussianBlur(patch.mean(axis=2), (17, 17), 4.5)[..., None]
    scale = np.clip((252.0 - bg_est) / max(18.0, 252.0 - ref_luma), 1.0, 2.55)
    sd_luma = sd.mean(axis=2, keepdims=True)
    delta = np.where(scale > 1.05, sd_luma * scale, sd)
    out[ys, xs] = np.clip(patch - delta, 0, 255).astype(np.uint8)
    return out


def _read_frames_source(src_path: Path, dedup_threshold: float = 0.08, trim_tail_static: bool = False) -> list[np.ndarray]:
    raw: list[np.ndarray] = []
    if src_path.suffix.lower() == ".zip":
        with zipfile.ZipFile(src_path) as zf:
            names = sorted([n for n in zf.namelist() if n.lower().endswith((".png", ".jpg", ".jpeg", ".webp"))])
            for n in names:
                arr = np.frombuffer(zf.read(n), np.uint8)
                im = cv2.imdecode(arr, cv2.IMREAD_COLOR)
                if im is not None:
                    raw.append(im)
    else:
        cap = cv2.VideoCapture(str(src_path))
        if not cap.isOpened():
            raise RuntimeError(f"Could not open video: {src_path}")
        while True:
            ret, fr = cap.read()
            if not ret:
                break
            raw.append(fr)
        cap.release()

    if not raw:
        raise RuntimeError(f"No frames read from {src_path}")

    # Deduplicate frozen repeat frames (e.g. every-5th-frame ezgif 20->24fps repeat)
    grays = [cv2.cvtColor(f, cv2.COLOR_BGR2GRAY).astype(np.float32) for f in raw]
    deduped = [raw[0]]
    dedup_grays = [grays[0]]
    for i in range(1, len(raw)):
        diff = float(np.mean(np.abs(grays[i] - dedup_grays[-1])))
        if diff >= dedup_threshold or i == len(raw) - 1:
            deduped.append(raw[i])
            dedup_grays.append(grays[i])

    if not trim_tail_static or len(deduped) < 12:
        return deduped

    tail_diffs = [0.0] + [
        float(np.mean(np.abs(dedup_grays[i] - dedup_grays[i - 1])))
        for i in range(1, len(dedup_grays))
    ]
    end_idx = len(deduped) - 1
    while end_idx > int(len(deduped) * 0.80) and tail_diffs[end_idx] < 0.05:
        end_idx -= 1
    # Keep 2 calm frames past motion end so the finale settles completely clear on sunlit cream
    end_idx = min(len(deduped) - 1, end_idx + 2)
    return deduped[: end_idx + 1]


def _prepare_hd_frame(fr: np.ndarray, target_w: int, target_h: int) -> np.ndarray:
    """
    Preserve crisp native 1080p textures when already at target resolution, or
    perform gentle Y-channel luminance sharpening only when upscaling smaller inputs.
    """
    h0, w0 = fr.shape[:2]
    if w0 == target_w and h0 == target_h:
        return fr
    if target_w < w0:
        return cv2.resize(fr, (target_w, target_h), interpolation=cv2.INTER_AREA)

    # Upscale path (only when source is smaller than desktop target)
    clean = cv2.fastNlMeansDenoisingColored(fr, None, h=2.2, hColor=3.5, templateWindowSize=7, searchWindowSize=15)
    up = cv2.resize(clean, (target_w, target_h), interpolation=cv2.INTER_LANCZOS4)
    ycrcb = cv2.cvtColor(up, cv2.COLOR_BGR2YCrCb)
    y, cr, cb = cv2.split(ycrcb)
    blur_y = cv2.GaussianBlur(y, (0, 0), sigmaX=1.05)
    y = cv2.addWeighted(y, 1.32, blur_y, -0.32, 0)
    return cv2.cvtColor(cv2.merge([y, cr, cb]), cv2.COLOR_YCrCb2BGR)


def _export_clip(
    frames: list[np.ndarray],
    out_desktop: Path,
    out_mobile: Path,
    desktop_width: int,
    mobile_width: int,
    quality: int,
    clean_watermark: bool,
    star_ctx: tuple | None = None,
) -> dict:
    for d in (out_desktop, out_mobile):
        if d.exists():
            shutil.rmtree(d)
        d.mkdir(parents=True, exist_ok=True)

    count = len(frames)
    h0, w0, _ = frames[0].shape
    dh = int(round(h0 * (desktop_width / w0)))
    mh = int(round(h0 * (mobile_width / w0)))

    def process_one(idx: int):
        fr = frames[idx]
        if clean_watermark and star_ctx is not None:
            ys, xs, sd_sharp, l_sharp, sd_soft, l_soft = star_ctx
            if h0 == 1080 and w0 == 1920:
                fr = _clean_star_watermark(fr, ys, xs, sd_sharp, l_sharp, sd_soft, l_soft)
            else:
                fr = fr.copy()
                # Scale coordinates proportionally if non-1080p input
                sy, sx = h0 / 1080.0, w0 / 1920.0
                ys_s = slice(int(round(ys.start * sy)), int(round(ys.stop * sy)))
                xs_s = slice(int(round(xs.start * sx)), int(round(xs.stop * sx)))
                ph, pw = ys_s.stop - ys_s.start, xs_s.stop - xs_s.start
                sd_r = cv2.resize(sd_soft, (pw, ph), interpolation=cv2.INTER_AREA) * 0.85
                fr[ys_s, xs_s] = np.clip(fr[ys_s, xs_s].astype(np.float32) - sd_r, 0, 255).astype(np.uint8)

        fr_desk = _prepare_hd_frame(fr, desktop_width, dh)
        fr_mob = cv2.resize(fr_desk, (mobile_width, mh), interpolation=cv2.INTER_AREA)

        desk_file = out_desktop / f"frame_{idx:03d}.webp"
        mob_file = out_mobile / f"frame_{idx:03d}.webp"

        Image.fromarray(cv2.cvtColor(fr_desk, cv2.COLOR_BGR2RGB)).save(
            desk_file, format="WEBP", quality=quality, method=4
        )
        Image.fromarray(cv2.cvtColor(fr_mob, cv2.COLOR_BGR2RGB)).save(
            mob_file, format="WEBP", quality=max(85, quality - 4), method=4
        )

        progress_local = idx / max(1, count - 1)
        cue = None
        if idx in (0, int(count * 0.25), int(count * 0.5), int(count * 0.75), count - 1):
            cue = {
                "frame": idx,
                "t": round(progress_local, 3),
                "topLeft": _sample_edge_hex(fr_desk, 0, int(dh * 0.14), 0, int(desktop_width * 0.16)),
                "bottomLeft": _sample_edge_hex(fr_desk, int(dh * 0.85), dh, 0, int(desktop_width * 0.16)),
            }

        sheet_fr = fr_desk if (idx % max(1, count // 6) == 0 or idx == count - 1) else None
        return idx, desk_file.stat().st_size, mob_file.stat().st_size, cue, sheet_fr

    desktop_bytes = 0
    mobile_bytes = 0
    cues = []
    exported_for_sheet: list[tuple[int, np.ndarray]] = []

    workers = min(8, max(2, os.cpu_count() or 4))
    with ThreadPoolExecutor(max_workers=workers) as ex:
        for idx, d_sz, m_sz, cue, s_fr in ex.map(process_one, range(count)):
            desktop_bytes += d_sz
            mobile_bytes += m_sz
            if cue is not None:
                cues.append(cue)
            if s_fr is not None:
                exported_for_sheet.append((idx, s_fr))

    return {
        "count": count,
        "desktopWidth": desktop_width,
        "desktopHeight": dh,
        "mobileWidth": mobile_width,
        "mobileHeight": mh,
        "desktopMB": round(desktop_bytes / (1024 * 1024), 2),
        "mobileMB": round(mobile_bytes / (1024 * 1024), 2),
        "cues": cues,
        "sheetSamples": exported_for_sheet[:6],
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--clip1", required=True)
    ap.add_argument("--clip2", required=True)
    ap.add_argument("--clip3", default="")
    ap.add_argument("--desktop-width", type=int, default=1920)
    ap.add_argument("--mobile-width", type=int, default=1280)
    ap.add_argument("--quality", type=int, default=90)
    ap.add_argument("--clean-watermark", action="store_true")
    ap.add_argument("--contact-sheet", default="")
    args = ap.parse_args()

    c1_frames = _read_frames_source(Path(args.clip1), dedup_threshold=0.08, trim_tail_static=False)
    c2_frames = _read_frames_source(Path(args.clip2), dedup_threshold=0.08, trim_tail_static=False)
    c3_frames = _read_frames_source(Path(args.clip3), dedup_threshold=0.08, trim_tail_static=True) if args.clip3 else []

    star_ctx = None
    if args.clean_watermark:
        ys, xs = slice(855, 945), slice(1695, 1785)
        ref_sharp = c1_frames[0][ys, xs]
        ref_soft = c3_frames[-1][ys, xs] if c3_frames else c1_frames[min(60, len(c1_frames) - 1)][ys, xs]
        sd_sharp, l_sharp = _build_star_template(ref_sharp, clip_max=42.0, blur=False)
        sd_soft, l_soft = _build_star_template(ref_soft, clip_max=35.0, blur=True)
        star_ctx = (ys, xs, sd_sharp, l_sharp, sd_soft, l_soft)

    r1 = _export_clip(
        c1_frames,
        PUBLIC_FRAMES_DIR / "desktop" / "clip1",
        PUBLIC_FRAMES_DIR / "mobile" / "clip1",
        desktop_width=args.desktop_width,
        mobile_width=args.mobile_width,
        quality=args.quality,
        clean_watermark=args.clean_watermark,
        star_ctx=star_ctx,
    )
    r2 = _export_clip(
        c2_frames,
        PUBLIC_FRAMES_DIR / "desktop" / "clip2",
        PUBLIC_FRAMES_DIR / "mobile" / "clip2",
        desktop_width=args.desktop_width,
        mobile_width=args.mobile_width,
        quality=args.quality,
        clean_watermark=args.clean_watermark,
        star_ctx=star_ctx,
    )

    # Save cleaned frame 0 as crisp fallback anchor image matching canvas dimensions
    if r1["sheetSamples"]:
        ANCHOR_START_PATH.parent.mkdir(parents=True, exist_ok=True)
        cv2.imwrite(str(ANCHOR_START_PATH), r1["sheetSamples"][0][1], [cv2.IMWRITE_JPEG_QUALITY, 92])

    manifest: dict = {
        "clip1": {
            "count": r1["count"],
            "baseDesktop": "/flow-frames/desktop/clip1",
            "baseMobile": "/flow-frames/mobile/clip1",
            "desktopSize": [r1["desktopWidth"], r1["desktopHeight"]],
            "mobileSize": [r1["mobileWidth"], r1["mobileHeight"]],
            "desktopMB": r1["desktopMB"],
            "mobileMB": r1["mobileMB"],
            "cues": r1["cues"],
        },
        "clip2": {
            "count": r2["count"],
            "baseDesktop": "/flow-frames/desktop/clip2",
            "baseMobile": "/flow-frames/mobile/clip2",
            "desktopSize": [r2["desktopWidth"], r2["desktopHeight"]],
            "mobileSize": [r2["mobileWidth"], r2["mobileHeight"]],
            "desktopMB": r2["desktopMB"],
            "mobileMB": r2["mobileMB"],
            "cues": r2["cues"],
        },
        "timeline": {
            "clip1End": 0.44,
            "crossfade1Start": 0.42,
            "crossfade1End": 0.50,
            "clip2Start": 0.48,
            "clip2End": 0.87,
        },
    }

    sheet_groups = [("CLIP1", r1["sheetSamples"]), ("CLIP2", r2["sheetSamples"])]
    r3 = None
    if c3_frames:
        r3 = _export_clip(
            c3_frames,
            PUBLIC_FRAMES_DIR / "desktop" / "clip3",
            PUBLIC_FRAMES_DIR / "mobile" / "clip3",
            desktop_width=args.desktop_width,
            mobile_width=args.mobile_width,
            quality=args.quality,
            clean_watermark=args.clean_watermark,
            star_ctx=star_ctx,
        )
        manifest["clip3"] = {
            "count": r3["count"],
            "baseDesktop": "/flow-frames/desktop/clip3",
            "baseMobile": "/flow-frames/mobile/clip3",
            "desktopSize": [r3["desktopWidth"], r3["desktopHeight"]],
            "mobileSize": [r3["mobileWidth"], r3["mobileHeight"]],
            "desktopMB": r3["desktopMB"],
            "mobileMB": r3["mobileMB"],
            "cues": r3["cues"],
        }
        manifest["timeline"] = {
            "clip1End": 0.34,
            "crossfade1Start": 0.30,
            "crossfade1End": 0.35,
            "clip2Start": 0.32,
            "clip2End": 0.72,
            "crossfade2Start": 0.68,
            "crossfade2End": 0.73,
            "clip3Start": 0.70,
            "clip3End": 0.96,
        }
        sheet_groups.append(("CLIP3", r3["sheetSamples"]))

    MANIFEST_PATH.parent.mkdir(parents=True, exist_ok=True)
    MANIFEST_PATH.write_text(json.dumps(manifest, indent=2), encoding="utf-8")

    if args.contact_sheet:
        rows = []
        for label, samples in sheet_groups:
            thumbs = []
            for fidx, fr in samples:
                th = cv2.resize(fr, (320, 180), interpolation=cv2.INTER_AREA)
                cv2.putText(th, f"{label} #{fidx:03d}", (10, 24), cv2.FONT_HERSHEY_SIMPLEX, 0.55, (39, 24, 17), 2)
                thumbs.append(th)
            rows.append(np.hstack(thumbs))
        sheet = np.vstack(rows)
        Path(args.contact_sheet).parent.mkdir(parents=True, exist_ok=True)
        cv2.imwrite(args.contact_sheet, sheet)

    msg = (
        f"Exported Clip1 ({r1['count']} frames: desktop {r1['desktopMB']}MB, mobile {r1['mobileMB']}MB) "
        f"+ Clip2 ({r2['count']} frames: desktop {r2['desktopMB']}MB, mobile {r2['mobileMB']}MB)"
    )
    if r3:
        msg += f" + Clip3 ({r3['count']} frames: desktop {r3['desktopMB']}MB, mobile {r3['mobileMB']}MB)"
    print(msg)


if __name__ == "__main__":
    main()
