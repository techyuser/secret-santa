import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { canRenderWebGL, createSoftDiscTexture, getOptimalDpr } from './webglUtils';

/**
 * Subtle lazy-loaded Three.js atmospheric bokeh layer for the Hero section.
 * Focuses exclusively on warm champagne tree-light embers with gentle mouse
 * parallax — avoiding duplicate snow over the global depth snowfall canvas.
 */
export function HeroAtmosphere3D() {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!canRenderWebGL()) return;
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: true,
        powerPreference: 'low-power',
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(getOptimalDpr());
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      40
    );
    camera.position.z = 10;

    const goldTex = createSoftDiscTexture('rgba(239, 210, 140, 0.92)');

    const isMobile = window.innerWidth < 768;
    const emberCount = isMobile ? 14 : 26;
    const emberPositions = new Float32Array(emberCount * 3);
    const emberPhases: number[] = [];

    for (let i = 0; i < emberCount; i++) {
      // Positioned softly around the right-side Christmas tree region
      emberPositions[i * 3] = 1.4 + Math.random() * 5.2;
      emberPositions[i * 3 + 1] = -2.4 + Math.random() * 4.8;
      emberPositions[i * 3 + 2] = -2.5 + Math.random() * 3.2;
      emberPhases.push(Math.random() * Math.PI * 2);
    }

    const emberGeo = new THREE.BufferGeometry();
    emberGeo.setAttribute('position', new THREE.BufferAttribute(emberPositions, 3));
    const emberMat = new THREE.PointsMaterial({
      map: goldTex,
      size: 0.34,
      transparent: true,
      opacity: 0.2,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const emberPoints = new THREE.Points(emberGeo, emberMat);
    scene.add(emberPoints);

    const mouseTarget = { x: 0, y: 0 };
    const mouseCurrent = { x: 0, y: 0 };

    const handleMove = (e: MouseEvent) => {
      mouseTarget.x = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      mouseTarget.y = -((e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1);
    };
    window.addEventListener('mousemove', handleMove, { passive: true });

    const handleResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / Math.max(container.clientHeight, 1);
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', handleResize, { passive: true });

    let isHidden = document.hidden;
    const handleVisibility = () => {
      isHidden = document.hidden;
    };
    document.addEventListener('visibilitychange', handleVisibility);

    let animId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const animate = (now: number) => {
      animId = window.requestAnimationFrame(animate);
      if (isHidden) {
        lastTime = now;
        return;
      }

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;

      mouseCurrent.x += (mouseTarget.x - mouseCurrent.x) * 0.03;
      mouseCurrent.y += (mouseTarget.y - mouseCurrent.y) * 0.03;
      camera.position.x = mouseCurrent.x * 0.3;
      camera.position.y = mouseCurrent.y * 0.18;
      camera.lookAt(0, 0, 0);

      const emberAttr = emberGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < emberCount; i++) {
        const y = emberAttr.getY(i) + Math.sin(elapsed * 0.45 + emberPhases[i]) * 0.035 * dt;
        emberAttr.setY(i, y);
      }
      emberAttr.needsUpdate = true;
      emberMat.opacity = 0.16 + Math.sin(elapsed * 0.85) * 0.045;

      renderer.render(scene, camera);
    };

    animId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibility);
      renderer.dispose();
      emberGeo.dispose();
      emberMat.dispose();
      goldTex.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="absolute inset-0 z-[2] pointer-events-none"
    />
  );
}

export default HeroAtmosphere3D;
