"use client";

import { useEffect, useRef } from "react";
import { isPaused, onPausedChange } from "@/components/motion/paused";
import { shaders, type ShaderName } from "./shaders";

const VERTEX = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";

function build(gl: WebGLRenderingContext, fragment: string) {
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (process.env.NODE_ENV === "development" && !gl.getShaderParameter(shader, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(shader));
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

// A full-size canvas for one fragment shader. One shader pixel covers `pixel` CSS pixels: the blocks are
// the look, and they keep the cost low. It draws only while on screen, once if motion is reduced or
// paused, and leaves the background of its parent showing if WebGL is missing.
// `image` is passed to the shader as uImage. Scenes can set the canvas's `progress` data attribute (0 to 1).
export function ShaderCanvas({ shader, pixel = 4, image, className = "" }: { shader: ShaderName; pixel?: number; image?: string; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let stop = () => {};

    // Compiling waits until the canvas is close to the screen
    const near = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      near.disconnect();
      stop = start();
    }, { rootMargin: "60% 0px" });
    near.observe(canvas);

    function start() {
      const gl = canvas.getContext("webgl", { alpha: true, antialias: false, powerPreference: "low-power" });
      const program = gl && build(gl, shaders[shader]);
      if (!gl || !program) { canvas.hidden = true; return () => {}; }
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const corner = gl.getAttribLocation(program, "a");
      gl.enableVertexAttribArray(corner);
      gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
      const at = (name: string) => gl.getUniformLocation(program, name);
      const uniform = { size: at("uSize"), time: at("uTime"), pointer: at("uPointer"), progress: at("uProgress"), ratio: at("uRatio") };

      const events = new AbortController();
      const { signal } = events;
      let frame = 0;
      let visible = false;
      let last = 0;
      let time = 12; // starts part-way in, so a single still frame is a good one
      const pointer = { x: 0, y: 0, toX: 0, toY: 0 };
      const progress = () => Number(canvas.dataset.progress ?? 1);

      const draw = () => {
        gl.uniform2f(uniform.size, canvas.width, canvas.height);
        gl.uniform1f(uniform.time, time);
        gl.uniform2f(uniform.pointer, pointer.x, pointer.y);
        gl.uniform1f(uniform.progress, progress());
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      };
      const loop = (now: number) => {
        frame = requestAnimationFrame(loop);
        if (now - last < 30) return; // about 30 frames a second is enough at this grain
        time += Math.min(now - last, 60) / 1000;
        last = now;
        pointer.x += (pointer.toX - pointer.x) * 0.08;
        pointer.y += (pointer.toY - pointer.y) * 0.08;
        draw();
      };
      const update = () => {
        cancelAnimationFrame(frame);
        frame = 0;
        if (!visible || document.hidden) return;
        if (still.matches || isPaused()) draw();
        else frame = requestAnimationFrame(loop);
      };

      const resize = new ResizeObserver(() => {
        canvas.width = Math.max(1, Math.round(canvas.clientWidth / pixel));
        canvas.height = Math.max(1, Math.round(canvas.clientHeight / pixel));
        gl.viewport(0, 0, canvas.width, canvas.height);
        draw();
      });
      resize.observe(canvas);
      const view = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); });
      view.observe(canvas);
      const stopListening = onPausedChange(update);
      still.addEventListener("change", update, { signal });
      document.addEventListener("visibilitychange", update, { signal });
      canvas.addEventListener("progress", () => { if (!frame && visible) draw(); }, { signal });
      canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); canvas.hidden = true; visible = false; update(); }, { signal });
      addEventListener("pointermove", (e) => {
        const box = canvas.getBoundingClientRect();
        pointer.toX = ((e.clientX - box.left) / box.width) * 2 - 1;
        pointer.toY = 1 - ((e.clientY - box.top) / box.height) * 2;
      }, { signal, passive: true });

      if (image) {
        const picture = new Image();
        picture.onload = () => {
          if (signal.aborted) return;
          gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, picture);
          for (const [key, value] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, key, value);
          gl.uniform1f(uniform.ratio, picture.naturalWidth / picture.naturalHeight);
          draw();
        };
        picture.src = image;
      }

      return () => {
        cancelAnimationFrame(frame);
        events.abort();
        stopListening();
        resize.disconnect();
        view.disconnect();
        gl.deleteProgram(program);
      };
    }

    return () => { near.disconnect(); stop(); };
  }, [shader, pixel, image]);

  return <canvas ref={ref} aria-hidden data-shader className={`pointer-events-none absolute inset-0 size-full [image-rendering:pixelated] ${className}`} />;
}
