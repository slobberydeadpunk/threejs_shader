import { useEffect, useRef } from "react";
import * as THREE from "three";

interface PreviewCanvasProps {
  vertexShader: string;
  fragmentShader: string;
  errors: string[];
}

export function PreviewCanvas({
  vertexShader,
  fragmentShader,
  errors,
}: PreviewCanvasProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) {
      return;
    }

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog("#020b16", 4, 9);

    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 50);
    camera.position.set(0, 0.1, 2.6);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor("#020813", 1);
    host.appendChild(renderer.domElement);

    const uniforms = {
      u_time: { value: 0 },
    };

    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms,
      transparent: true,
    });

    // Use a moderate detail level so preview is always visible and responsive.
    const mesh = new THREE.Mesh(new THREE.IcosahedronGeometry(0.92, 4), material);
    scene.add(mesh);

    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(1.65, 64),
      new THREE.MeshBasicMaterial({
        color: "#081b2f",
        transparent: true,
        opacity: 0.35,
      }),
    );
    floor.rotation.x = -Math.PI * 0.5;
    floor.position.y = -1.1;
    scene.add(floor);

    const clock = new THREE.Clock();
    let rafId = 0;

    const resize = () => {
      const width = host.clientWidth;
      const height = host.clientHeight;
      // Keep CSS display size synced with container, otherwise only a clipped portion may be visible.
      renderer.setSize(width, height);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(host);

    const tick = () => {
      uniforms.u_time.value = clock.getElapsedTime();
      mesh.rotation.y += 0.0026;
      mesh.rotation.x += 0.0009;
      renderer.render(scene, camera);
      rafId = window.requestAnimationFrame(tick);
    };
    tick();

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
      material.dispose();
      mesh.geometry.dispose();
      floor.geometry.dispose();
      (floor.material as THREE.Material).dispose();
      renderer.dispose();
      if (host.contains(renderer.domElement)) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [fragmentShader, vertexShader]);

  return (
    <section className="preview-panel">
      <header>
        <h2>Live Preview</h2>
        <span>Three.js ShaderMaterial</span>
      </header>
      <div className="preview-canvas" ref={hostRef} />
      {errors.length ? (
        <div className="preview-errors">
          <strong>Compiler messages</strong>
          <ul>
            {errors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
