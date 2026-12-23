import { useEffect, useRef } from "react";

// Generate a fixed, layered sky once, independently of orbital movement.
export default function Sky() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!,
      g = c.getContext("2d")!;
    let seed = 2178;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const tile = Float32Array.from({ length: 65536 }, random);
    function noise(x: number, y: number) {
      const a = Math.floor(x),
        b = Math.floor(y),
        k = (u: number, v: number) => tile[(u & 255) + 256 * (v & 255)];
      let f = x - a,
        h = y - b;
      f = f * f * (3 - 2 * f);
      h = h * h * (3 - 2 * h);
      return (
        (k(a, b) * (1 - f) + k(a + 1, b) * f) * (1 - h) +
        (k(a, b + 1) * (1 - f) + k(a + 1, b + 1) * f) * h
      );
    }
    const w = 1200,
      h = 800,
      im = g.createImageData(w, h);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        let v = 0;
        for (let f = 1; f <= 128; f *= 2)
          v += (noise((x * f) / 140, (y * f) / 110) - 0.5) / f ** 0.57;
        const d = (y + x * 0.46 - 705 + v * 84) / 105;
        const b =
          Math.exp(-d * d) * Math.max(0, 0.39 + v) * 0.84 +
          0.19 * Math.max(0, v);
        const l = x / w,
          at = 4 * (x + y * w);
        im.data.set(
          [5 + 12 * l + 74 * b * l, 10 + 47 * b, 25 + 9 * l + 101 * b, 255],
          at,
        );
      }
    g.putImageData(im, 0, 0);
    for (let i = 0; i < 2300; i++) {
      const x = random() * w,
        y = random() * h,
        s = random() ** 7;
      g.fillStyle = "rgba(195,222,255," + (0.18 + random() * 0.72) + ")";
      if (i % 96 === 0) {
        g.shadowColor = "#69d9ff";
        g.shadowBlur = 6;
        g.fillRect(x - 3, y, 7, 0.6);
        g.fillRect(x, y - 3, 0.6, 7);
      }
      g.beginPath();
      g.arc(x, y, 0.32 + s * 0.94, 0, Math.PI * 2);
      g.fill();
      g.shadowBlur = 0;
    }
  }, []);
  return (
    <canvas aria-hidden className="sky" width="1200" height="800" ref={ref} />
  );
}
