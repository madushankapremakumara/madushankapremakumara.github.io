import * as THREE from "three";
import { chamberById } from "@/data/chambers";
import { buildForge } from "./forge";

/**
 * The keep engine: pure TypeScript + Three.js, no React.
 *
 * React mounts a <canvas> and hands it here; this module owns the
 * scene, camera, lights, and render loop, and returns a dispose()
 * that tears everything down. Per-frame work never touches React.
 */

export interface KeepHandle {
  dispose: () => void;
}

export interface KeepOptions {
  /** Called as the visitor walks, with progress from 0 to 1. */
  onProgress?: (progress: number) => void;
  /** Called when the visitor enters or leaves a chamber stop. */
  onChamber?: (chamberId: string | null) => void;
}

const STONE = new THREE.Color("#554b74");
const STONE_DARK = new THREE.Color("#3a3352");
const FLOOR = new THREE.Color("#2b2539");
const ROOF = new THREE.Color("#241e33");

function box(
  scene: THREE.Scene,
  material: THREE.Material,
  size: [number, number, number],
  position: [number, number, number],
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
  mesh.position.set(...position);
  scene.add(mesh);
  return mesh;
}

export function createKeep(
  canvas: HTMLCanvasElement,
  options: KeepOptions = {},
): KeepHandle {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.3;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#0b0a0f");
  scene.fog = new THREE.FogExp2("#0b0a0f", 0.016);

  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 120);
  camera.position.set(0, 2, 14);
  camera.rotation.order = "YXZ";

  // --- Lights -------------------------------------------------------
  const moonlight = new THREE.DirectionalLight("#c9d4e3", 2.4);
  moonlight.position.set(-6, 12, 4);
  scene.add(moonlight);
  scene.add(new THREE.HemisphereLight("#46538a", "#241a12", 1.15));

  // The visitor's torch. It will follow the look direction once the
  // camera rig exists; for the greybox it hangs beside the camera.
  const torch = new THREE.PointLight("#ffb347", 90, 26, 1.7);
  torch.position.set(0.8, 2.3, 13.2);
  scene.add(torch);

  // --- Materials ----------------------------------------------------
  const stone = new THREE.MeshStandardMaterial({ color: STONE, roughness: 0.95 });
  const stoneDark = new THREE.MeshStandardMaterial({ color: STONE_DARK, roughness: 0.95 });
  const floorMat = new THREE.MeshStandardMaterial({ color: FLOOR, roughness: 0.9 });
  const roofMat = new THREE.MeshStandardMaterial({ color: ROOF, roughness: 1 });

  // --- Courtyard ----------------------------------------------------
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 90), floorMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.z = -18;
  scene.add(ground);

  // Two flanking towers with conical roofs.
  for (const side of [-1, 1]) {
    const tower = new THREE.Mesh(
      new THREE.CylinderGeometry(2.4, 2.8, 11, 10),
      stone,
    );
    tower.position.set(side * 7.6, 5.5, -3);
    scene.add(tower);

    const roof = new THREE.Mesh(new THREE.ConeGeometry(3.1, 3.4, 10), roofMat);
    roof.position.set(side * 7.6, 12.7, -3);
    scene.add(roof);

    // A lit window slit in each tower.
    const windowGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(0.35, 0.9),
      new THREE.MeshBasicMaterial({ color: "#ffb347", side: THREE.DoubleSide }),
    );
    windowGlow.position.set(side * 6.7, 7.6, -0.7);
    windowGlow.rotation.y = side * -0.4;
    scene.add(windowGlow);
  }

  // The gatehouse arch the visitor walks through.
  box(scene, stone, [1.4, 6.4, 1.4], [-2.6, 3.2, -4]);
  box(scene, stone, [1.4, 6.4, 1.4], [2.6, 3.2, -4]);
  box(scene, stoneDark, [6.6, 1.5, 1.6], [0, 6.9, -4]);
  box(scene, stoneDark, [10.5, 4.5, 1.2], [-7.6, 2.25, -4]);
  box(scene, stoneDark, [10.5, 4.5, 1.2], [7.6, 2.25, -4]);

  // --- The great hall beyond ---------------------------------------
  // Receding pillars and cross-beams, fading into fog. Chamber
  // doorways will open between these pillars in later steps.
  for (let i = 0; i < 8; i++) {
    const z = -8 - i * 5;
    box(scene, stone, [0.9, 6.2, 0.9], [-3.4, 3.1, z]);
    box(scene, stone, [0.9, 6.2, 0.9], [3.4, 3.1, z]);
    box(scene, stoneDark, [7.7, 0.7, 0.8], [0, 6.2, z]);

    // Brazier glow alternating down the hall.
    const brazier = new THREE.PointLight("#ff6b35", 26, 11, 1.8);
    brazier.position.set(i % 2 === 0 ? -2.7 : 2.7, 1.6, z);
    scene.add(brazier);
  }

  // Hall side walls and the far end, lost in fog. The left wall
  // is segmented to leave the Forge opening (z -8.8 to -12.2)
  // with a lintel above it.
  box(scene, stoneDark, [0.8, 7, 4.8], [-4.3, 3.5, -6.4]);
  box(scene, stoneDark, [0.8, 7, 35.8], [-4.3, 3.5, -30.1]);
  box(scene, stoneDark, [0.8, 2.8, 3.4], [-4.3, 5.6, -10.5]);
  const forge = buildForge(
    scene,
    stone,
    stoneDark,
    chamberById("forge")?.accent ?? "#ff6b35",
  );
  box(scene, stoneDark, [0.8, 7, 44], [4.3, 3.5, -26]);
  box(scene, stoneDark, [9.4, 7.5, 0.8], [0, 3.75, -48]);

  // --- Camera rig ---------------------------------------------------
  // Scroll walks the hall, mouse looks around. Targets are set by
  // input events; the render loop eases the camera toward them, so
  // movement glides instead of snapping to each wheel tick.
  const WALK_START_Z = 14;
  const WALK_END_Z = -36;
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  let progressTarget = 0;
  let progress = 0;
  let yawTarget = 0;
  let pitchTarget = 0;
  let yaw = 0;
  let pitch = 0;
  let lastReported = -1;

  const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

  // Chamber stops along the walk. Near a stop, the path drifts
  // toward that side of the hall and the view turns to face the
  // chamber; the visitor's mouse look adds on top of that.
  const STOPS = [
    { id: "forge", progress: 0.44, side: -1 },
  ] as const;
  let activeChamber: string | null = null;

  // Smooth 0→1→0 bump centred on a stop, `width` either side.
  function stopInfluence(progressValue: number, centre: number, width: number) {
    const d = Math.abs(progressValue - centre) / width;
    if (d >= 1) return 0;
    const smooth = 1 - d * d * (3 - 2 * d);
    return smooth;
  }

  function onWheel(event: WheelEvent) {
    if (event.ctrlKey) return; // let the browser zoom
    event.preventDefault();
    progressTarget = clamp01(progressTarget + event.deltaY * 0.00035);
  }

  function onMouseMove(event: MouseEvent) {
    const nx = (event.clientX / window.innerWidth) * 2 - 1;
    const ny = (event.clientY / window.innerHeight) * 2 - 1;
    yawTarget = -nx * 0.55;
    pitchTarget = -ny * 0.32;
  }

  let touchX: number | null = null;
  let touchY: number | null = null;

  function onTouchStart(event: TouchEvent) {
    touchX = event.touches[0].clientX;
    touchY = event.touches[0].clientY;
  }

  function onTouchMove(event: TouchEvent) {
    if (touchX === null || touchY === null) return;
    event.preventDefault();
    const x = event.touches[0].clientX;
    const y = event.touches[0].clientY;
    // Swipe up walks forward; swipe sideways looks around.
    progressTarget = clamp01(progressTarget + (touchY - y) * 0.0012);
    yawTarget = THREE.MathUtils.clamp(yawTarget + (x - touchX) * 0.003, -0.7, 0.7);
    touchX = x;
    touchY = y;
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "ArrowDown" || event.key === "PageDown") {
      progressTarget = clamp01(progressTarget + 0.08);
    } else if (event.key === "ArrowUp" || event.key === "PageUp") {
      progressTarget = clamp01(progressTarget - 0.08);
    } else if (event.key === "Home") {
      progressTarget = 0;
    } else if (event.key === "End") {
      progressTarget = 1;
    }
  }

  window.addEventListener("wheel", onWheel, { passive: false });
  window.addEventListener("mousemove", onMouseMove);
  window.addEventListener("touchstart", onTouchStart, { passive: true });
  window.addEventListener("touchmove", onTouchMove, { passive: false });
  window.addEventListener("keydown", onKeyDown);

  // --- Resize + render loop ----------------------------------------
  function resize() {
    const width = canvas.clientWidth || window.innerWidth;
    const height = canvas.clientHeight || window.innerHeight;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener("resize", resize);

  const clock = new THREE.Clock();
  let frame = 0;
  let running = true;

  function tick() {
    if (!running) return;
    frame = requestAnimationFrame(tick);
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;

    // Frame-rate independent easing toward the input targets.
    const ease = reducedMotion ? 1 : 1 - Math.exp(-dt * 3.2);
    progress += (progressTarget - progress) * ease;
    yaw += (yawTarget - yaw) * ease;
    pitch += (pitchTarget - pitch) * ease;

    const walkZ = THREE.MathUtils.lerp(WALK_START_Z, WALK_END_Z, progress);
    const bob = reducedMotion ? 0 : Math.sin(progress * 90) * 0.035;

    let driftX = 0;
    let baseYaw = 0;
    let nearest: string | null = null;
    for (const stop of STOPS) {
      const influence = stopInfluence(progress, stop.progress, 0.08);
      driftX += stop.side * influence * 0.9;
      baseYaw += -stop.side * influence * 0.68;
      if (Math.abs(progress - stop.progress) < 0.05) nearest = stop.id;
    }
    if (nearest !== activeChamber) {
      activeChamber = nearest;
      options.onChamber?.(nearest);
    }

    camera.position.set(
      Math.sin(progress * 45) * 0.08 + driftX,
      2 + bob,
      walkZ,
    );
    camera.rotation.set(pitch, yaw + baseYaw, 0);
    forge.update(t);

    // The torch rides beside the camera, so it lights what you face.
    const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
    const right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
    torch.position
      .copy(camera.position)
      .addScaledVector(right, 0.55)
      .addScaledVector(forward, 0.6);
    torch.position.y += 0.25;

    if (Math.abs(progress - lastReported) > 0.001) {
      lastReported = progress;
      options.onProgress?.(progress);
    }
    // Torch flicker: two overlapping sine waves read as flame.
    torch.intensity = 90 + Math.sin(t * 11) * 7 + Math.sin(t * 23 + 1.7) * 5;
    renderer.render(scene, camera);
  }
  tick();

  return {
    dispose() {
      running = false;
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("keydown", onKeyDown);
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          const materials = Array.isArray(object.material)
            ? object.material
            : [object.material];
          materials.forEach((material) => material.dispose());
        }
      });
      renderer.dispose();
    },
  };
}