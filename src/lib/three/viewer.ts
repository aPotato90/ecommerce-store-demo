import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

import { FRAMING } from "../shop/stills";
import type { GlazeId, ModelSpec } from "../shop/types";
import { buildBandingWheel, buildPiece, disposeObject } from "./models";
import { createStudio, fadeFloor, frame } from "./studio";

export type ViewerMode = "product" | "wheel";

export type ViewerOptions = {
  model: ModelSpec;
  glaze: GlazeId;
  mode: ViewerMode;
  /** Plates and bowls: framed from higher up, like their stills. */
  flat?: boolean;
  /** Accessible name for the canvas. */
  label: string;
  onFirstFrame?: () => void;
  onContextLost?: () => void;
};

export type Viewer = {
  setGlaze: (glaze: GlazeId, label: string) => void;
  /** Turns the camera (product) or the wheel (wheel mode) by the given angles in radians. */
  nudge: (azimuth: number, polar?: number) => void;
  zoom: (factor: number) => void;
  view: (view: "front" | "top") => void;
  reset: () => void;
  dispose: () => void;
};

const MAX_PIXEL_RATIO = 2;
const TWEEN_MS = 380;
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

/**
 * One WebGL renderer per viewer, drawn on demand: a frame is rendered only while something
 * moves (a drag, inertia, a tween, a resize). It stops drawing when off-screen or when the tab
 * is hidden, and frees every GPU resource on dispose.
 */
export function createViewer(host: HTMLElement, options: ViewerOptions): Viewer {
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: "default",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO));
  const canvas = renderer.domElement;
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", options.label);
  canvas.style.display = "block";
  canvas.style.width = "100%";
  canvas.style.height = "100%";

  const width = Math.max(1, host.clientWidth);
  const height = Math.max(1, host.clientHeight);
  renderer.setSize(width, height, false);

  const studio = createStudio(renderer, 1024);
  const subject = new THREE.Group();
  let piece = buildPiece(options.model, options.glaze);
  let wheelTop = 0;
  if (options.mode === "wheel") {
    const { wheel, top } = buildBandingWheel();
    wheelTop = top;
    piece.position.y = top;
    subject.add(wheel);
  }
  subject.add(piece);
  subject.rotation.y = FRAMING.yaw;
  studio.scene.add(subject);

  const preset =
    options.mode === "wheel"
      ? FRAMING.wheel
      : options.flat
        ? FRAMING.flat
        : FRAMING.piece;
  const camera = new THREE.PerspectiveCamera(FRAMING.fov, width / height, 0.1, 1000);
  const framing = frame(camera, subject, {
    fill: preset.fill,
    elevation: preset.elevation,
  });
  fadeFloor(studio.scene, framing.distance);
  const home = camera.position.clone();

  // Product mode orbits the camera. Wheel mode turns the banding wheel itself under a fixed
  // camera and light, the way a potter would, and coasts to a stop when let go.
  const controls = new OrbitControls(camera, canvas);
  controls.target.copy(framing.target);
  controls.enableDamping = true;
  controls.dampingFactor = 0.085;
  controls.enablePan = false;
  controls.rotateSpeed = 0.7;
  controls.minDistance = framing.distance * 0.55;
  controls.maxDistance = framing.distance * 1.35;
  controls.minPolarAngle = 0.12;
  controls.maxPolarAngle = Math.PI / 2 - 0.05; // never under the floor
  controls.enabled = options.mode === "product";
  controls.enableZoom = options.mode === "product";
  controls.update();

  let spin = 0;
  let dragging: { id: number; x: number; t: number } | null = null;
  const onPointerDown = (event: PointerEvent) => {
    if (options.mode !== "wheel" || !event.isPrimary) return;
    dragging = { id: event.pointerId, x: event.clientX, t: performance.now() };
    spin = 0;
    tween = null;
    canvas.setPointerCapture(event.pointerId);
  };
  const onPointerMove = (event: PointerEvent) => {
    if (!dragging || event.pointerId !== dragging.id) return;
    const now = performance.now();
    const delta =
      ((event.clientX - dragging.x) / Math.max(1, host.clientWidth)) * Math.PI * 1.6;
    subject.rotation.y += delta;
    // Angular velocity per 16 ms frame, smoothed, so a flick keeps the wheel turning.
    const dt = Math.max(1, now - dragging.t);
    spin = spin * 0.4 + (delta / dt) * 16 * 0.6;
    dragging.x = event.clientX;
    dragging.t = now;
    request();
  };
  const onPointerUp = (event: PointerEvent) => {
    if (!dragging || event.pointerId !== dragging.id) return;
    if (performance.now() - dragging.t > 80) spin = 0; // held still before letting go
    dragging = null;
    request();
  };
  if (options.mode === "wheel") {
    canvas.style.touchAction = "pan-y";
    canvas.style.cursor = "grab";
    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointercancel", onPointerUp);
  }

  // Plain scrolling must scroll the page. Zoom only with a pinch (ctrlKey) or Ctrl/Cmd + wheel.
  const onWheel = (event: WheelEvent) => {
    if (!event.ctrlKey && !event.metaKey) event.stopImmediatePropagation();
  };
  canvas.addEventListener("wheel", onWheel, { capture: true });

  let frameId = 0;
  let visible = true;
  let firstFrame = true;
  let tween: { from: THREE.Vector3; to: THREE.Vector3; start: number } | null = null;
  let disposed = false;

  const draw = () => {
    renderer.render(studio.scene, camera);
    if (firstFrame) {
      firstFrame = false;
      options.onFirstFrame?.();
    }
  };

  const tick = (now: number) => {
    frameId = 0;
    if (disposed || !visible) return;
    let moving = false;
    if (tween) {
      const t = Math.min(1, (now - tween.start) / TWEEN_MS);
      camera.position.lerpVectors(tween.from, tween.to, easeOut(t));
      if (t < 1) moving = true;
      else tween = null;
    }
    // update() returns true while damping is still settling.
    if (controls.enabled && controls.update()) moving = true;
    if (!dragging && Math.abs(spin) > 0.0004) {
      subject.rotation.y += spin;
      spin *= 0.955;
      moving = true;
    }
    draw();
    // controls.update() may already have scheduled the next frame through its "change"
    // event; never queue a second one, or callbacks double every frame.
    if (moving && !frameId) frameId = requestAnimationFrame(tick);
  };

  const request = () => {
    if (!frameId && !disposed && visible) frameId = requestAnimationFrame(tick);
  };
  controls.addEventListener("change", request);
  controls.addEventListener("start", () => {
    tween = null;
    request();
  });

  const resizeObserver = new ResizeObserver(() => {
    const w = Math.max(1, host.clientWidth);
    const h = Math.max(1, host.clientHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    request();
  });
  resizeObserver.observe(host);

  const updateVisibility = (onScreen: boolean) => {
    visible = onScreen && document.visibilityState === "visible";
    if (visible) request();
  };
  let onScreen = true;
  const intersection = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    updateVisibility(onScreen);
  });
  intersection.observe(host);
  const onVisibility = () => updateVisibility(onScreen);
  document.addEventListener("visibilitychange", onVisibility);

  const onContextLost = (event: Event) => {
    event.preventDefault();
    options.onContextLost?.();
  };
  canvas.addEventListener("webglcontextlost", onContextLost);

  host.appendChild(canvas);
  draw();

  const goTo = (position: THREE.Vector3) => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      camera.position.copy(position);
      controls.update();
      request();
      return;
    }
    tween = { from: camera.position.clone(), to: position, start: performance.now() };
    request();
  };

  const spherical = new THREE.Spherical();
  const offset = new THREE.Vector3();

  return {
    setGlaze(glaze, label) {
      if (piece.userData.glaze === glaze) return;
      const next = buildPiece(options.model, glaze);
      next.position.y = wheelTop;
      subject.remove(piece);
      disposeObject(piece);
      piece = next;
      subject.add(piece);
      canvas.setAttribute("aria-label", label);
      request();
    },
    nudge(azimuth, polar = 0) {
      if (options.mode === "wheel") {
        spin = azimuth / 22; // a push: coasts about the requested angle
        request();
        return;
      }
      offset.copy(camera.position).sub(controls.target);
      spherical.setFromVector3(offset);
      spherical.theta += azimuth;
      spherical.phi = THREE.MathUtils.clamp(
        spherical.phi + polar,
        controls.minPolarAngle,
        controls.maxPolarAngle,
      );
      goTo(new THREE.Vector3().setFromSpherical(spherical).add(controls.target));
    },
    zoom(factor) {
      if (!controls.enableZoom) return;
      offset.copy(camera.position).sub(controls.target);
      const length = THREE.MathUtils.clamp(
        offset.length() * factor,
        controls.minDistance,
        controls.maxDistance,
      );
      goTo(offset.setLength(length).add(controls.target).clone());
    },
    view(which) {
      const elevation = THREE.MathUtils.degToRad(
        which === "top" ? preset.topElevation : preset.elevation,
      );
      const position = new THREE.Vector3(
        framing.target.x,
        framing.target.y + Math.sin(elevation) * framing.distance,
        framing.target.z + Math.cos(elevation) * framing.distance,
      );
      goTo(position);
    },
    reset() {
      spin = 0;
      if (options.mode === "wheel") {
        subject.rotation.y = FRAMING.yaw;
        request();
        return;
      }
      goTo(home.clone());
    },
    dispose() {
      disposed = true;
      if (frameId) cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      intersection.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("wheel", onWheel, { capture: true });
      canvas.removeEventListener("webglcontextlost", onContextLost);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointercancel", onPointerUp);
      controls.dispose();
      disposeObject(subject);
      studio.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
