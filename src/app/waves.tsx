"use client";
import { useRef, useEffect } from "react";
export function Waves() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!,
      ctx = canvas.getContext("2d")!,
      parent = canvas.parentElement!;
    if (!ctx) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0,
      last = 0,
      visible = false,
      aim = 0,
      offset = 0;
    function paint(t: number) {
      const w = canvas.clientWidth,
        h = canvas.clientHeight,
        width = w * 0.285;
      if (!w || !h) return;
      ctx.clearRect(0, 0, w, h);
      offset += (aim - offset) * 0.05;
      for (let side = 0; side < 2; side++) {
        ctx.save();
        if (side) {
          ctx.translate(w, 0);
          ctx.scale(-1, 1);
        }
        const rgb = side ? "46,206,246" : "156,98,255",
          phase = t * 0.52 + side * 3.6;
        const y = (x: number, n: number) =>
          h *
            (0.585 +
              0.082 * Math.sin(phase + 6 * x + n * 1.9) +
              0.107 * Math.sin(phase * 0.61 + 8 * x - 1.5 * n) +
              n * 0.12) +
          offset * (1 - x);
        const gradient = ctx.createLinearGradient(0, 0, width, 0);
        gradient.addColorStop(0, "rgba(" + rgb + ",.6)");
        gradient.addColorStop(0.48, "rgba(" + rgb + ",.32)");
        gradient.addColorStop(1, "rgba(" + rgb + ",0)");
        ctx.strokeStyle = gradient;
        ctx.lineWidth = 0.8;
        for (let j = 0; j < 23; j++) {
          const n = j / 22;
          ctx.beginPath();
          for (let k = 0; k <= 72; k++)
            ctx.lineTo((k * width) / 72, y(k / 72, n));
          ctx.stroke();
          if (j % 5 === 0) {
            const x = (t * 0.095 + j * 0.141 + side * 0.31) % 1;
            ctx.globalAlpha = Math.sin(Math.PI * x);
            ctx.shadowBlur = 9;
            ctx.shadowColor = "rgb(" + rgb + ")";
            ctx.fillStyle = side ? "#83f4ff" : "#d5baff";
            ctx.beginPath();
            ctx.arc(width * x, y(x, n), 1.8, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;
            ctx.globalAlpha = 1;
          }
        }
        ctx.restore();
      }
    }
    function tick(ms: number) {
      frame = 0;
      if (reduced.matches || !visible || document.hidden) return;
      if (ms - last > 32) {
        paint(ms / 1000);
        last = ms;
      }
      frame = requestAnimationFrame(tick);
    }
    function resume() {
      if (reduced.matches) paint(0);
      else if (!frame) frame = requestAnimationFrame(tick);
    }
    const resize = new ResizeObserver(() => {
      const d = Math.min(devicePixelRatio, 2);
      canvas.width = canvas.clientWidth * d;
      canvas.height = canvas.clientHeight * d;
      ctx.setTransform(d, 0, 0, d, 0, 0);
      paint(0);
      resume();
    });
    const watch = new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
      resume();
    });
    function move(e: PointerEvent) {
      aim =
        (e.clientY -
          parent.getBoundingClientRect().top -
          parent.clientHeight / 2) *
        0.12;
    }
    resize.observe(canvas);
    watch.observe(canvas);
    parent.addEventListener("pointermove", move);
    reduced.addEventListener("change", resume);
    document.addEventListener("visibilitychange", resume);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      watch.disconnect();
      parent.removeEventListener("pointermove", move);
      reduced.removeEventListener("change", resume);
      document.removeEventListener("visibilitychange", resume);
    };
  }, []);
  return <canvas ref={ref} className="waves" aria-hidden="true" />;
}
