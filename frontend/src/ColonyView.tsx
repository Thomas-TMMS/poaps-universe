import { useEffect, useRef, useState, type ReactNode } from "react";
const home = { x: 0, y: 0, z: 1 };
export default function ColonyView({ children }: { children: ReactNode }) {
  const frame = useRef<HTMLDivElement>(null);
  const [camera, set] = useState(home);
  const drag = useRef<{
    x: number;
    y: number;
    id: number;
    moved: boolean;
  } | null>(null);
  function zoom(delta: number) {
    set((c) => {
      const z = Math.min(2.5, Math.max(1, c.z + delta));
      return z === 1
        ? home
        : {
            z,
            x: (c.x * (z - 1)) / (c.z - 1 || 1),
            y: (c.y * (z - 1)) / (c.z - 1 || 1),
          };
    });
  }
  useEffect(() => {
    const node = frame.current!;
    function wheel(e: WheelEvent) {
      if (e.ctrlKey || !e.deltaY) return;
      e.preventDefault();
      zoom(e.deltaY < 0 ? 0.125 : -0.125);
    }
    function reset() {
      set(home);
    }
    node.addEventListener("wheel", wheel, { passive: false });
    window.addEventListener("resize", reset);
    return () => {
      node.removeEventListener("wheel", wheel);
      window.removeEventListener("resize", reset);
    };
  }, []);
  return (
    <div className="colonyView" ref={frame}>
      <div
        className="viewPort"
        style={{
          touchAction: camera.z > 1 ? "none" : "auto",
          cursor: camera.z > 1 ? "grab" : "auto",
        }}
        onPointerDown={(e) => {
          drag.current = null;
          if (camera.z > 1 && e.button === 0)
            drag.current = {
              id: e.pointerId,
              x: e.clientX,
              y: e.clientY,
              moved: false,
            };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d || d.id !== e.pointerId || !e.buttons) return;
          const dx = e.clientX - d.x,
            dy = e.clientY - d.y;
          if (!d.moved && Math.hypot(dx, dy) < 6) return;
          d.moved = true;
          e.currentTarget.setPointerCapture(d.id);
          const bounds =
            e.currentTarget.firstElementChild!.getBoundingClientRect();
          const clamp = (n: number, v: number) =>
            Math.max(-v * 0.45, Math.min(v * 0.45, n));
          set((c) => ({
            z: c.z,
            x: clamp(c.x + dx, bounds.width),
            y: clamp(c.y + dy, bounds.height),
          }));
          d.x = e.clientX;
          d.y = e.clientY;
        }}
        onPointerCancel={() => (drag.current = null)}
        onClickCapture={(e) => {
          if (e.detail && drag.current?.moved) {
            e.preventDefault();
            e.stopPropagation();
          }
          drag.current = null;
        }}
      >
        <div
          className="field"
          style={{
            transform:
              "translate(" +
              camera.x +
              "px," +
              camera.y +
              "px) scale(" +
              camera.z +
              ")",
          }}
        >
          {children}
        </div>
      </div>
      <div className="lens">
        <button
          disabled={camera.z <= 1}
          onClick={() => zoom(-0.25)}
          aria-label="Zoom out"
        >
          −
        </button>
        <button
          aria-label="Reset view"
          title="Reset view"
          onClick={() => set(home)}
        >
          {Math.round(camera.z * 100)}% ⟲
        </button>
        <button
          disabled={camera.z >= 2.5}
          onClick={() => zoom(0.25)}
          aria-label="Zoom in"
        >
          +
        </button>
      </div>
    </div>
  );
}
