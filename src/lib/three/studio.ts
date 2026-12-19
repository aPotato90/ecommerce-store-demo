import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

/** The studio backdrop: the same stone tone as --surface, in both themes. */
export const STUDIO_BACKGROUND = "#dfdcd6";

export type Studio = {
  scene: THREE.Scene;
  dispose: () => void;
};

/**
 * Window light from the left, a soft fill, three's built-in RoomEnvironment for reflections
 * (no HDR download) and a floor that fades into the backdrop so there is no horizon.
 */
export function createStudio(
  renderer: THREE.WebGLRenderer,
  shadowMapSize = 2048,
): Studio {
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.VSMShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(STUDIO_BACKGROUND);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  scene.environment = environment;
  scene.environmentIntensity = 0.55;

  const floorGeometry = new THREE.PlaneGeometry(2000, 2000);
  const floorMaterial = new THREE.MeshStandardMaterial({
    color: STUDIO_BACKGROUND,
    roughness: 1,
  });
  const floor = new THREE.Mesh(floorGeometry, floorMaterial);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const key = new THREE.DirectionalLight("#ffffff", 2.2);
  key.position.set(-40, 34, 18);
  key.castShadow = true;
  key.shadow.mapSize.set(shadowMapSize, shadowMapSize);
  key.shadow.radius = 14;
  key.shadow.blurSamples = 24;
  Object.assign(key.shadow.camera, {
    left: -40,
    right: 40,
    top: 40,
    bottom: -40,
    near: 1,
    far: 140,
  });
  scene.add(key);

  const fill = new THREE.DirectionalLight("#e6eef2", 0.35);
  fill.position.set(30, 10, 30);
  scene.add(fill);

  return {
    scene,
    dispose: () => {
      environment.dispose();
      floorGeometry.dispose();
      floorMaterial.dispose();
      key.shadow.map?.dispose();
    },
  };
}

export type Framing = {
  target: THREE.Vector3;
  distance: number;
  elevation: number;
};

/** Places the camera so `subject` fills `fill` of the frame, about `elevation`° above. */
export function frame(
  camera: THREE.PerspectiveCamera,
  subject: THREE.Object3D,
  { fill = 0.72, elevation = 12 } = {},
): Framing {
  const box = new THREE.Box3().setFromObject(subject);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const vFov = THREE.MathUtils.degToRad(camera.fov);
  const fitH = size.y / fill / (2 * Math.tan(vFov / 2));
  const fitW = Math.max(size.x, size.z) / fill / (2 * Math.tan(vFov / 2) * camera.aspect);
  const distance = Math.max(fitH, fitW) + Math.max(size.x, size.z) / 2;
  const el = THREE.MathUtils.degToRad(elevation);
  const target = new THREE.Vector3(center.x, center.y - size.y * 0.04, center.z);
  camera.position.set(
    center.x,
    center.y + Math.sin(el) * distance,
    center.z + Math.cos(el) * distance,
  );
  camera.lookAt(target);
  camera.near = distance / 50;
  camera.far = distance * 10;
  camera.updateProjectionMatrix();
  return { target, distance, elevation };
}

/** Fades the floor into the backdrop just behind the subject. */
export function fadeFloor(scene: THREE.Scene, distance: number) {
  scene.fog = new THREE.Fog(STUDIO_BACKGROUND, distance * 1.05, distance * 2.2);
}
