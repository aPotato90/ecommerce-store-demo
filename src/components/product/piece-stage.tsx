"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";

import type { GlazeId, ModelSpec } from "@/lib/shop/types";
import { afterLoadAndIdle, useGate } from "@/lib/three/use-gate";
import type { Viewer, ViewerMode } from "@/lib/three/viewer";
import { cn } from "@/lib/utils";

export type StagePiece = {
  name: string;
  model: ModelSpec;
  flat: boolean;
};

type StageState = "idle" | "loading" | "ready" | "failed";

const TURN = Math.PI / 12; // 15° per arrow key press

/**
 * A rendered still of the piece that can become a live 3D view. The still always paints first
 * (it is the LCP image and the fallback). Capable desktops swap in 3D after load and idle;
 * phones get a "Rotate in 3D" button; reduced motion, Save-Data and no-WebGL get the still only.
 */
export function PieceStage({
  piece,
  glaze,
  glazeLabel,
  mode,
  still,
  alt,
  sizes,
  priority = false,
  view = "front",
  hint,
  overlay,
  className,
}: {
  piece: StagePiece;
  glaze: GlazeId;
  glazeLabel: string;
  mode: ViewerMode;
  still: { src: string; width: number; height: number };
  alt: string;
  sizes: string;
  priority?: boolean;
  view?: "front" | "top";
  hint: string;
  /** Drawn over the stage (e.g. a glaze tile), without tearing down the 3D view. */
  overlay?: React.ReactNode;
  className?: string;
}) {
  const gate = useGate();
  const [requested, setRequested] = useState(false);
  const [state, setState] = useState<StageState>("idle");
  const hostRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<Viewer | null>(null);
  const hintId = useId();
  const label = `${piece.name} in ${glazeLabel}, 3D view`;

  const wants3d = gate?.mode === "auto" || (gate?.mode === "tap" && requested);

  // Latest values for the async loader, without re-running it on every glaze change.
  const latest = useRef({ glaze, label, view });
  useEffect(() => {
    latest.current = { glaze, label, view };
  });

  useEffect(() => {
    const host = hostRef.current;
    if (!wants3d || !host) return;
    const controller = new AbortController();
    let viewer: Viewer | null = null;
    (async () => {
      if (gate?.mode === "auto" && !requested) await afterLoadAndIdle(controller.signal);
      if (controller.signal.aborted) return;
      setState("loading");
      try {
        const { createViewer } = await import("@/lib/three/viewer");
        if (controller.signal.aborted) return;
        viewer = createViewer(host, {
          model: piece.model,
          glaze: latest.current.glaze,
          mode,
          flat: piece.flat,
          label: latest.current.label,
          onFirstFrame: () => {
            if (!controller.signal.aborted) setState("ready");
          },
          onContextLost: () => {
            viewer?.dispose();
            viewer = viewerRef.current = null;
            setState("failed");
          },
        });
        viewerRef.current = viewer;
        if (latest.current.view !== "front") viewer.view(latest.current.view);
      } catch {
        if (!controller.signal.aborted) setState("failed");
      }
    })();
    return () => {
      controller.abort();
      viewer?.dispose();
      viewerRef.current = null;
      setState("idle");
    };
  }, [wants3d, gate?.mode, requested, piece.model, piece.flat, mode]);

  useEffect(() => {
    viewerRef.current?.setGlaze(glaze, label);
  }, [glaze, label]);

  useEffect(() => {
    viewerRef.current?.view(view);
  }, [view]);

  const ready = state === "ready";

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const viewer = viewerRef.current;
    if (!viewer || event.target !== event.currentTarget) return;
    const actions: Record<string, () => void> = {
      ArrowLeft: () => viewer.nudge(-TURN),
      ArrowRight: () => viewer.nudge(TURN),
      ArrowUp: () => viewer.nudge(0, -TURN / 1.5),
      ArrowDown: () => viewer.nudge(0, TURN / 1.5),
      "+": () => viewer.zoom(0.85),
      "=": () => viewer.zoom(0.85),
      "-": () => viewer.zoom(1 / 0.85),
      Home: () => viewer.reset(),
      "0": () => viewer.reset(),
    };
    const action = actions[event.key];
    if (!action) return;
    event.preventDefault();
    action();
  };

  const keysHint =
    mode === "wheel"
      ? "Arrow keys turn the wheel."
      : "Arrow keys turn it, plus and minus zoom.";

  return (
    <div className={className} data-viewer={state} data-gate={gate?.mode ?? "pending"}>
      <div
        className="relative overflow-hidden bg-surface"
        style={{ aspectRatio: `${still.width} / ${still.height}` }}
      >
        <Image
          src={still.src}
          alt={alt}
          width={still.width}
          height={still.height}
          sizes={sizes}
          preload={priority}
          fetchPriority={priority ? "high" : undefined}
          loading={priority ? "eager" : "lazy"}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div
          ref={hostRef}
          // Focusable only once there is something to turn.
          tabIndex={ready ? 0 : -1}
          role={ready ? "group" : undefined}
          aria-roledescription={ready ? "3D viewer" : undefined}
          aria-label={ready ? label : undefined}
          aria-describedby={ready ? hintId : undefined}
          aria-hidden={ready ? undefined : true}
          onKeyDown={onKeyDown}
          className={cn(
            "absolute inset-0 transition-opacity duration-300 ease-(--ease-out) focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-ring",
            ready ? "opacity-100" : "pointer-events-none opacity-0",
          )}
        />
        {overlay}
        {gate?.mode === "tap" && !requested && !overlay && (
          <button
            type="button"
            onClick={() => setRequested(true)}
            className="press text-step-small absolute bottom-3 left-3 inline-flex min-h-11 items-center bg-background px-4 font-medium text-foreground hover:underline"
          >
            Rotate in 3D
          </button>
        )}
      </div>
      <div className="text-step-small mt-3 flex min-h-11 items-center justify-between gap-4 text-muted-foreground">
        <p id={hintId} aria-live="polite">
          {ready
            ? `${hint} ${keysHint}`
            : state === "loading"
              ? "Loading the 3D view…"
              : state === "failed"
                ? "3D isn't available on this device, so here is the photo."
                : null}
        </p>
        {ready && (
          <button
            type="button"
            onClick={() => viewerRef.current?.reset()}
            className="inline-flex min-h-11 shrink-0 items-center font-medium text-foreground underline"
          >
            Reset view
          </button>
        )}
      </div>
    </div>
  );
}
