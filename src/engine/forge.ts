import * as THREE from "three";

/**
 * The Forge: first project chamber, opening off the left side of
 * the great hall. Greybox-plus — hearth, anvil, and the relic —
 * built from primitives until the detail pass.
 *
 * Returns an update(t) for the relic animation. All geometry and
 * materials are disposed by the engine's scene traversal.
 */

export interface ForgeHandle {
  update: (t: number) => void;
}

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

export function buildForge(
  scene: THREE.Scene,
  stone: THREE.Material,
  stoneDark: THREE.Material,
  accent: string,
): ForgeHandle {
  const iron = new THREE.MeshStandardMaterial({
    color: "#3c3f4a",
    roughness: 0.45,
    metalness: 0.85,
  });
  const coalGlow = new THREE.MeshStandardMaterial({
    color: "#1a0d08",
    emissive: new THREE.Color(accent),
    emissiveIntensity: 1.5,
    roughness: 1,
  });

  // Alcove shell: back wall, side walls, ceiling. The hall's left
  // wall has an opening (built in createKeep) facing this space.
  box(scene, stoneDark, [0.8, 7, 6.4], [-11, 3.5, -10.5]); // back
  box(scene, stoneDark, [6.8, 7, 0.8], [-7.6, 3.5, -7.3]); // near side
  box(scene, stoneDark, [6.8, 7, 0.8], [-7.6, 3.5, -13.7]); // far side
  box(scene, stoneDark, [7.6, 0.7, 7.2], [-7.6, 6.4, -10.5]); // ceiling

  // The hearth against the back wall: stone surround, chimney,
  // and a bed of glowing coals.
  box(scene, stone, [1.6, 3.4, 3.6], [-10, 1.7, -10.5]);
  box(scene, stone, [1.1, 3.2, 1.4], [-10.2, 5, -10.5]);
  box(scene, coalGlow, [0.9, 0.5, 2.4], [-9.5, 0.85, -10.5]);

  const hearthLight = new THREE.PointLight(accent, 28, 14, 1.8);
  hearthLight.position.set(-8.8, 1.6, -10.5);
  scene.add(hearthLight);

  // The anvil, centre of the alcove.
  box(scene, iron, [0.55, 0.75, 0.55], [-6.2, 0.38, -11.5]); // stump block
  box(scene, iron, [1.5, 0.32, 0.5], [-6.2, 0.92, -11.5]); // anvil top

  // The relic: a slowly turning iron ring with an ember core,
  // hovering over the anvil. This is the garage system.
  const relic = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.09, 12, 40), iron);
  const core = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.26),
    new THREE.MeshStandardMaterial({
      color: "#200f08",
      emissive: new THREE.Color(accent),
      emissiveIntensity: 2.2,
      roughness: 0.4,
    }),
  );
  relic.add(ring, core);
  relic.position.set(-6.2, 2.1, -11.5);
  scene.add(relic);

  const relicLight = new THREE.PointLight(accent, 10, 8, 1.8);
  relicLight.position.copy(relic.position);
  scene.add(relicLight);

  return {
    update(t: number) {
      ring.rotation.y = t * 0.6;
      ring.rotation.x = Math.sin(t * 0.4) * 0.35;
      core.rotation.y = -t * 0.9;
      relic.position.y = 2.1 + Math.sin(t * 1.3) * 0.07;
      hearthLight.intensity =
        28 + Math.sin(t * 9.3) * 3.5 + Math.sin(t * 17.7 + 2.1) * 2.5;
    },
  };
}