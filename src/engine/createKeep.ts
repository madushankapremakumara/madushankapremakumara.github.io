import * as THREE from "three";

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

export function createKeep(canvas: HTMLCanvasElement): KeepHandle {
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
  camera.lookAt(0, 2.6, -10);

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

  // Hall side walls and the far end, lost in fog.
  box(scene, stoneDark, [0.8, 7, 44], [-4.3, 3.5, -26]);
  box(scene, stoneDark, [0.8, 7, 44], [4.3, 3.5, -26]);
  box(scene, stoneDark, [9.4, 7.5, 0.8], [0, 3.75, -48]);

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
    const t = clock.getElapsedTime();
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