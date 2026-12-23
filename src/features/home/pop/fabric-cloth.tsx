"use client";

import { useEffect, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";

// « Touchez la matière » : la photo d'une pièce imprimée sur un vrai tissu en 3D, pincé en haut
// par deux pinces. Il ondule tout seul, et se creuse là où passe la main (souris ou doigt).
// Three.js n'est chargé que lorsque le bloc approche de l'écran ; sans WebGL ou avec
// « réduire les animations », la photo reste simplement posée.
export function FabricCloth({ href, imageUrl, title, price }: { href: string; imageUrl: string; title: string; price: string }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let disposed = false;
    let stop: (() => void) | undefined;

    const start = async () => {
      const THREE = await import("three");
      if (disposed) return;

      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
      if (!gl) return;

      const renderer = new THREE.WebGLRenderer({ canvas, context: gl as WebGLRenderingContext, antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      canvas.className = "pp-fabric__canvas";
      canvas.setAttribute("aria-hidden", "true");

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
      camera.position.set(0, -0.1, 7.7);

      scene.add(new THREE.AmbientLight(0xffffff, 0.85));
      const sun = new THREE.DirectionalLight(0xfff3f8, 3.2);
      sun.position.set(-3.5, 2.5, 2.2);
      const fill = new THREE.DirectionalLight(0xffd6e7, 0.9);
      fill.position.set(3, -1, 3);
      scene.add(fill);
      scene.add(sun);

      const width = 3;
      const height = 3.75;
      const columns = window.innerWidth < 768 ? 28 : 44;
      const rows = Math.round(columns * 1.25);
      const geometry = new THREE.PlaneGeometry(width, height, columns, rows);
      const rest = Float32Array.from(geometry.attributes.position.array);
      const position = geometry.attributes.position as InstanceType<typeof THREE.BufferAttribute>;

      const texture = await new THREE.TextureLoader().loadAsync(imageUrl).catch(() => null);
      if (disposed || !texture) {
        renderer.dispose();
        geometry.dispose();
        return;
      }
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

      // Le cadrage « cover » de la photo dans le tissu au format 4/5.
      const image = texture.image as { width: number; height: number };
      const ratio = image.width / image.height / (width / height);
      if (ratio > 1) {
        texture.repeat.set(1 / ratio, 1);
        texture.offset.set((1 - 1 / ratio) / 2, 0);
      } else {
        texture.repeat.set(1, ratio);
        texture.offset.set(0, (1 - ratio) / 2);
      }

      const material = new THREE.MeshStandardMaterial({ map: texture, side: THREE.DoubleSide, roughness: 0.85, metalness: 0 });
      const cloth = new THREE.Mesh(geometry, material);
      scene.add(cloth);

      const raycaster = new THREE.Raycaster();
      const pointer = new THREE.Vector2(9, 9);
      const touch = new THREE.Vector3(99, 99, 0);
      let pressure = 0;
      let targetPressure = 0;

      host.appendChild(canvas);
      setLive(true);

      const resize = () => {
        const { clientWidth, clientHeight } = host;
        renderer.setSize(clientWidth, clientHeight, false);
        camera.aspect = clientWidth / Math.max(1, clientHeight);
        camera.updateProjectionMatrix();
      };
      resize();
      const observer = new ResizeObserver(resize);
      observer.observe(host);

      const onMove = (event: PointerEvent) => {
        const box = host.getBoundingClientRect();
        pointer.set(((event.clientX - box.left) / box.width) * 2 - 1, -((event.clientY - box.top) / box.height) * 2 + 1);
        raycaster.setFromCamera(pointer, camera);
        const hit = raycaster.intersectObject(cloth)[0];
        if (hit) {
          touch.copy(cloth.worldToLocal(hit.point.clone()));
          targetPressure = 1;
        } else {
          targetPressure = 0;
        }
      };
      const onLeave = () => {
        targetPressure = 0;
      };
      host.addEventListener("pointermove", onMove);
      host.addEventListener("pointerleave", onLeave);

      let visible = true;
      const seen = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
      });
      seen.observe(host);

      const clock = new THREE.Clock();
      let frame = 0;
      const tick = () => {
        frame = requestAnimationFrame(tick);
        if (!visible || document.hidden) return;

        const time = clock.getElapsedTime();
        pressure += (targetPressure - pressure) * 0.08;
        const array = position.array as Float32Array;

        for (let index = 0; index < array.length; index += 3) {
          const x = rest[index];
          const y = rest[index + 1];
          // Tenu par le haut : plus on descend, plus le tissu est libre de bouger.
          const free = (height / 2 - y) / height;
          const wind =
            Math.sin(x * 2.1 + time * 1.7) * 0.13 +
            Math.sin(y * 3.3 - time * 2.3) * 0.08 +
            Math.sin((x + y) * 5.5 + time * 3.1) * 0.025;
          const distance = Math.hypot(x - touch.x, y - touch.y);
          const dent = Math.exp(-distance * distance * 3.2) * -0.55 * pressure;
          const ripple = Math.sin(distance * 9 - time * 7) * Math.exp(-distance * 1.6) * 0.08 * pressure;
          array[index] = x + Math.sin(y * 2 + time * 1.4) * 0.05 * free;
          array[index + 1] = y - (wind * wind) * 0.6 * free;
          array[index + 2] = (wind + ripple) * free * 1.4 + dent * (0.35 + free);
        }

        position.needsUpdate = true;
        geometry.computeVertexNormals();
        cloth.rotation.y = Math.sin(time * 0.45) * 0.12 + pointer.x * 0.08 * pressure;
        cloth.rotation.x = -0.04 + pointer.y * 0.05 * pressure;
        renderer.render(scene, camera);
      };
      tick();

      stop = () => {
        cancelAnimationFrame(frame);
        observer.disconnect();
        seen.disconnect();
        host.removeEventListener("pointermove", onMove);
        host.removeEventListener("pointerleave", onLeave);
        geometry.dispose();
        material.dispose();
        texture.dispose();
        renderer.dispose();
        canvas.remove();
      };
    };

    // Three.js ne se charge que lorsque le tissu approche de l'écran.
    const near = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          near.disconnect();
          void start();
        }
      },
      { rootMargin: "300px" },
    );
    near.observe(host);

    return () => {
      disposed = true;
      near.disconnect();
      stop?.();
    };
  }, [imageUrl]);

  return (
    <Link prefetch={false} href={href} className="pp-fabric" data-live={live || undefined}>
      <span className="pp-fabric__pegs" aria-hidden="true">
        <span className="pp-line__peg" />
        <span className="pp-line__peg" />
      </span>
      <div ref={hostRef} className="pp-fabric__stage">
        {/* eslint-disable-next-line @next/next/no-img-element -- l'image de repli, remplacée par le tissu */}
        <img src={imageUrl} alt="" className="pp-fabric__still" loading="lazy" />
      </div>
      <span className="pp-fabric__label">
        <span className="pp-fabric__name" dir="auto">{title}</span>
        <span className="pp-fabric__price">{price}</span>
      </span>
    </Link>
  );
}
