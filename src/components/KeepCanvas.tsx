"use client";

import { useEffect, useRef, useState } from "react";
import ChamberPanel from "./ChamberPanel";
import styles from "./KeepCanvas.module.css";

/**
 * Mounts the Three.js keep behind the HTML shell.
 *
 * The engine is dynamically imported inside the effect, so the
 * Three.js chunk downloads after first paint — the hero text is
 * readable before the 3D world arrives. If WebGL is unavailable,
 * this renders nothing and the gradient fallback shell remains.
 */
export default function KeepCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);
  const [activeChamber, setActiveChamber] = useState<string | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let handle: { dispose: () => void } | undefined;
    let cancelled = false;

    import("@/engine/createKeep")
      .then(({ createKeep }) => {
        if (cancelled) return;
        handle = createKeep(canvas, {
          onProgress: (progress) => {
            document.documentElement.style.setProperty(
              "--keep-progress",
              progress.toFixed(4),
            );
          },
          onChamber: setActiveChamber,
        });
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });

    return () => {
      cancelled = true;
      handle?.dispose();
    };
  }, []);

  if (failed) return null;

  return (
    <>
      <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
      {activeChamber && <ChamberPanel chamberId={activeChamber} />}
    </>
  );
}