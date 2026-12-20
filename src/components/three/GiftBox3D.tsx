import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  canRenderWebGL,
  createLinenTextures,
  createSlateTexture,
  createSoftDiscTexture,
  getOptimalDpr,
} from './webglUtils';

interface GiftBox3DProps {
  isOpening: boolean;
  onClick?: () => void;
  className?: string;
}

function easeOutCubic(x: number): number {
  return 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3);
}

function easeInOutCubic(x: number): number {
  const t = Math.max(0, Math.min(1, x));
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutQuart(x: number): number {
  return 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 4);
}

function segment(t: number, start: number, end: number): number {
  return Math.max(0, Math.min(1, (t - start) / (end - start)));
}

function createLightBeamTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 256, 0, 0);
  grad.addColorStop(0.0, 'rgba(255, 224, 148, 0.72)');
  grad.addColorStop(0.28, 'rgba(239, 204, 128, 0.36)');
  grad.addColorStop(0.68, 'rgba(223, 192, 122, 0.11)');
  grad.addColorStop(1.0, 'rgba(223, 192, 122, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 256);
  const tex = new THREE.CanvasTexture(canvas);
  return tex;
}

/**
 * Studio-lit Three.js PBR emerald-green linen gift box with champagne-gold
 * satin ribbon, sculpted bow, hollow gold-lined interior, rising wax-sealed
 * reveal envelope, soft golden light shaft, and choreographed ember burst.
 */
export function GiftBox3D({ isOpening, onClick, className = '' }: GiftBox3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const openingRef = useRef(isOpening);
  const hoveredRef = useRef(false);
  const [fallback, setFallback] = useState(() => !canRenderWebGL());

  useEffect(() => {
    openingRef.current = isOpening;
  }, [isOpening]);

  useEffect(() => {
    if (fallback) return;
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      queueMicrotask(() => setFallback(true));
      return;
    }

    renderer.setPixelRatio(getOptimalDpr());
    renderer.setSize(container.clientWidth, Math.max(container.clientHeight, 1));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      34,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      50
    );
    const baseCamPos = new THREE.Vector3(3.15, 2.25, 4.75);
    camera.position.copy(baseCamPos);
    camera.lookAt(0, -0.05, 0);

    // Procedural PBR Textures
    const { bumpMap: linenBump, roughnessMap: linenRough } = createLinenTextures(3);
    const slateTex = createSlateTexture();
    const glowTex = createSoftDiscTexture('rgba(255, 232, 168, 1)');
    const beamTex = createLightBeamTexture();

    // Shared Materials
    const boxMaterial = new THREE.MeshStandardMaterial({
      color: 0x113a2d,
      roughness: 0.84,
      metalness: 0.05,
      bumpMap: linenBump,
      bumpScale: 0.018,
      roughnessMap: linenRough,
    });

    const goldLiningMaterial = new THREE.MeshStandardMaterial({
      color: 0xc9a359,
      roughness: 0.34,
      metalness: 0.68,
      emissive: 0x5c3f10,
      emissiveIntensity: 0.22,
    });

    const ribbonMaterial = new THREE.MeshStandardMaterial({
      color: 0xdfc07a,
      roughness: 0.26,
      metalness: 0.76,
      emissive: 0x453008,
      emissiveIntensity: 0.14,
    });

    const plinthMaterial = new THREE.MeshStandardMaterial({
      color: 0x10141c,
      roughness: 0.72,
      metalness: 0.2,
      bumpMap: slateTex,
      bumpScale: 0.014,
    });

    const envelopeMaterial = new THREE.MeshStandardMaterial({
      color: 0xf4ecdc,
      roughness: 0.78,
      metalness: 0.04,
      emissive: 0x3b2c12,
      emissiveIntensity: 0.12,
    });

    const envelopeFlapMaterial = new THREE.MeshStandardMaterial({
      color: 0xeae0cb,
      roughness: 0.74,
      metalness: 0.06,
      emissive: 0x2f210b,
      emissiveIntensity: 0.1,
    });

    const waxSealMaterial = new THREE.MeshStandardMaterial({
      color: 0x8e2430,
      roughness: 0.3,
      metalness: 0.18,
      emissive: 0x3a070d,
      emissiveIntensity: 0.22,
    });

    // Studio Lighting
    const ambient = new THREE.AmbientLight(0x232d3d, 0.72);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff1d4, 3.0);
    keyLight.position.set(4.5, 6.4, 4.2);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 18;
    keyLight.shadow.camera.left = -3.8;
    keyLight.shadow.camera.right = 3.8;
    keyLight.shadow.camera.top = 3.8;
    keyLight.shadow.camera.bottom = -3.8;
    keyLight.shadow.radius = 4;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x7ca7cf, 1.45);
    rimLight.position.set(-4.5, 3.4, -3.6);
    scene.add(rimLight);

    const emeraldFill = new THREE.PointLight(0x2e8e6c, 1.5, 9);
    emeraldFill.position.set(-2.4, 0.9, 2.6);
    scene.add(emeraldFill);

    const hoverLight = new THREE.PointLight(0xffe09a, 0.65, 8);
    hoverLight.position.set(1.5, 2.8, 2.5);
    scene.add(hoverLight);

    // Warm interior magic light revealed as lid lifts
    const innerGlowLight = new THREE.PointLight(0xffd584, 0, 8);
    innerGlowLight.position.set(0, 0.35, 0);
    scene.add(innerGlowLight);

    const envelopeGlowLight = new THREE.PointLight(0xffe8b5, 0, 6);
    envelopeGlowLight.position.set(0, 1.35, 0.5);
    scene.add(envelopeGlowLight);

    // Ground Plinth
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.16, 3.6), plinthMaterial);
    plinth.position.y = -0.7;
    plinth.receiveShadow = true;
    plinth.castShadow = true;
    scene.add(plinth);

    // Track disposable geometries
    const geometries: THREE.BufferGeometry[] = [];
    const trackGeo = <T extends THREE.BufferGeometry>(geo: T): T => {
      geometries.push(geo);
      return geo;
    };

    // Main Gift Assembly
    const giftGroup = new THREE.Group();
    giftGroup.position.y = -0.02;
    scene.add(giftGroup);

    // Dimensions
    const baseSize = 1.66;
    const baseHeight = 1.16;
    const wallT = 0.085;

    // Build hollow base box (4 walls + floor + gold satin lining)
    const wallFBGeo = trackGeo(new THREE.BoxGeometry(baseSize, baseHeight, wallT));
    const wallLRGeo = trackGeo(new THREE.BoxGeometry(wallT, baseHeight, baseSize - wallT * 2));
    const floorGeo = trackGeo(new THREE.BoxGeometry(baseSize, wallT, baseSize));

    const frontWall = new THREE.Mesh(wallFBGeo, boxMaterial);
    frontWall.position.set(0, 0, baseSize / 2 - wallT / 2);
    const backWall = new THREE.Mesh(wallFBGeo, boxMaterial);
    backWall.position.set(0, 0, -baseSize / 2 + wallT / 2);
    const leftWall = new THREE.Mesh(wallLRGeo, boxMaterial);
    leftWall.position.set(-baseSize / 2 + wallT / 2, 0, 0);
    const rightWall = new THREE.Mesh(wallLRGeo, boxMaterial);
    rightWall.position.set(baseSize / 2 - wallT / 2, 0, 0);
    const bottomFloor = new THREE.Mesh(floorGeo, boxMaterial);
    bottomFloor.position.set(0, -baseHeight / 2 + wallT / 2, 0);

    [frontWall, backWall, leftWall, rightWall, bottomFloor].forEach((m) => {
      m.castShadow = true;
      m.receiveShadow = true;
      giftGroup.add(m);
    });

    // Gold satin inner lining (glows softly when box opens)
    const linerInner = baseSize - wallT * 2 - 0.01;
    const linerH = baseHeight - wallT - 0.02;
    const linerFloor = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(linerInner, 0.03, linerInner)),
      goldLiningMaterial
    );
    linerFloor.position.y = -baseHeight / 2 + wallT + 0.015;
    giftGroup.add(linerFloor);

    const linerFBGeo = trackGeo(new THREE.BoxGeometry(linerInner, linerH, 0.02));
    const linerLRGeo = trackGeo(new THREE.BoxGeometry(0.02, linerH, linerInner));
    const linerF = new THREE.Mesh(linerFBGeo, goldLiningMaterial);
    linerF.position.set(0, 0.02, linerInner / 2 - 0.01);
    const linerB = new THREE.Mesh(linerFBGeo, goldLiningMaterial);
    linerB.position.set(0, 0.02, -linerInner / 2 + 0.01);
    const linerL = new THREE.Mesh(linerLRGeo, goldLiningMaterial);
    linerL.position.set(-linerInner / 2 + 0.01, 0.02, 0);
    const linerR = new THREE.Mesh(linerLRGeo, goldLiningMaterial);
    linerR.position.set(linerInner / 2 - 0.01, 0.02, 0);
    [linerF, linerB, linerL, linerR].forEach((m) => giftGroup.add(m));

    // Gold rim trim around top opening
    const rimBarFB = trackGeo(new THREE.BoxGeometry(baseSize + 0.01, 0.035, 0.035));
    const rimBarLR = trackGeo(new THREE.BoxGeometry(0.035, 0.035, baseSize + 0.01));
    const rimF = new THREE.Mesh(rimBarFB, goldLiningMaterial);
    rimF.position.set(0, baseHeight / 2, baseSize / 2 - wallT / 2);
    const rimB = new THREE.Mesh(rimBarFB, goldLiningMaterial);
    rimB.position.set(0, baseHeight / 2, -baseSize / 2 + wallT / 2);
    const rimL = new THREE.Mesh(rimBarLR, goldLiningMaterial);
    rimL.position.set(-baseSize / 2 + wallT / 2, baseHeight / 2, 0);
    const rimR = new THREE.Mesh(rimBarLR, goldLiningMaterial);
    rimR.position.set(baseSize / 2 - wallT / 2, baseHeight / 2, 0);
    [rimF, rimB, rimL, rimR].forEach((m) => giftGroup.add(m));

    // Outer Satin Ribbons on Base
    const ribbonT = 0.022;
    const ribbonW = 0.24;
    const baseRibbonFB = trackGeo(new THREE.BoxGeometry(ribbonW, baseHeight + 0.004, ribbonT));
    const baseRibbonLR = trackGeo(new THREE.BoxGeometry(ribbonT, baseHeight + 0.004, ribbonW));

    const rFront = new THREE.Mesh(baseRibbonFB, ribbonMaterial);
    rFront.position.set(0, 0, baseSize / 2 + ribbonT / 2 - 0.002);
    const rBack = new THREE.Mesh(baseRibbonFB, ribbonMaterial);
    rBack.position.set(0, 0, -baseSize / 2 - ribbonT / 2 + 0.002);
    const rLeft = new THREE.Mesh(baseRibbonLR, ribbonMaterial);
    rLeft.position.set(-baseSize / 2 - ribbonT / 2 + 0.002, 0, 0);
    const rRight = new THREE.Mesh(baseRibbonLR, ribbonMaterial);
    rRight.position.set(baseSize / 2 + ribbonT / 2 - 0.002, 0, 0);
    [rFront, rBack, rLeft, rRight].forEach((m) => {
      m.castShadow = true;
      m.receiveShadow = true;
      giftGroup.add(m);
    });

    // Rising Wax-Sealed Reveal Envelope inside the box
    const envelopeGroup = new THREE.Group();
    envelopeGroup.position.set(0, -0.1, 0);
    envelopeGroup.scale.setScalar(0.86);
    giftGroup.add(envelopeGroup);

    const envBody = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.18, 0.78, 0.055)),
      envelopeMaterial
    );
    envBody.castShadow = true;
    envelopeGroup.add(envBody);

    // Envelope gold trim frame
    const envTrim = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.22, 0.82, 0.025)),
      goldLiningMaterial
    );
    envTrim.position.z = -0.018;
    envelopeGroup.add(envTrim);

    // Envelope triangular flap illusion
    const flapGeo = trackGeo(new THREE.ConeGeometry(0.68, 0.42, 4));
    flapGeo.rotateY(Math.PI / 4);
    flapGeo.rotateX(Math.PI);
    const envFlap = new THREE.Mesh(flapGeo, envelopeFlapMaterial);
    envFlap.scale.set(1.22, 1.0, 0.06);
    envFlap.position.set(0, 0.18, 0.032);
    envelopeGroup.add(envFlap);

    // Crimson Wax Seal on envelope center
    const sealGeo = trackGeo(new THREE.CylinderGeometry(0.145, 0.155, 0.036, 28));
    sealGeo.rotateX(Math.PI / 2);
    const waxSeal = new THREE.Mesh(sealGeo, waxSealMaterial);
    waxSeal.position.set(0, 0.01, 0.048);
    waxSeal.castShadow = true;
    envelopeGroup.add(waxSeal);

    const sealRim = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.115, 0.012, 10, 28)),
      goldLiningMaterial
    );
    sealRim.position.set(0, 0.01, 0.068);
    envelopeGroup.add(sealRim);

    // Volumetric Golden Light Shaft emerging from box interior
    const beamMat = new THREE.MeshBasicMaterial({
      map: beamTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    const beamGeo = trackGeo(new THREE.CylinderGeometry(1.45, 0.62, 2.9, 32, 1, true));
    const lightBeam = new THREE.Mesh(beamGeo, beamMat);
    lightBeam.position.set(0, 1.7, 0);
    giftGroup.add(lightBeam);

    // Inner soft radiant glow plane sitting just inside the rim
    const coreGlowMat = new THREE.MeshBasicMaterial({
      map: glowTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      color: 0xffd782,
    });
    const coreGlow = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(2.1, 2.1)), coreGlowMat);
    coreGlow.rotation.x = -Math.PI / 2;
    coreGlow.position.y = baseHeight / 2 - 0.04;
    giftGroup.add(coreGlow);

    // Floating Lid Group (lifts cleanly off rim, then glides backward & tilts)
    const lidGroup = new THREE.Group();
    lidGroup.position.set(0, baseHeight / 2, 0);
    giftGroup.add(lidGroup);

    const lidWidth = 1.78;
    const lidHeight = 0.34;
    const lidMesh = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(lidWidth, lidHeight, lidWidth)),
      boxMaterial
    );
    lidMesh.position.y = 0.09;
    lidMesh.castShadow = true;
    lidMesh.receiveShadow = true;
    lidGroup.add(lidMesh);

    const lidUnderside = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(lidWidth - 0.14, 0.03, lidWidth - 0.14)),
      goldLiningMaterial
    );
    lidUnderside.position.y = -0.075;
    lidGroup.add(lidUnderside);

    const lidRibbonX = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(lidWidth + ribbonT, lidHeight + 0.015, ribbonW)),
      ribbonMaterial
    );
    lidRibbonX.position.y = 0.09;
    lidRibbonX.castShadow = true;
    lidGroup.add(lidRibbonX);

    const lidRibbonZ = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(ribbonW, lidHeight + 0.015, lidWidth + ribbonT)),
      ribbonMaterial
    );
    lidRibbonZ.position.y = 0.09;
    lidRibbonZ.castShadow = true;
    lidGroup.add(lidRibbonZ);

    // Sculpted Champagne Satin Bow (attached above lid so it rides & blossoms cleanly)
    const bowGroup = new THREE.Group();
    bowGroup.position.y = 0.28;
    lidGroup.add(bowGroup);

    const knot = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.115, 24, 18)),
      ribbonMaterial
    );
    knot.scale.set(1.25, 0.78, 1.05);
    knot.castShadow = true;
    bowGroup.add(knot);

    const bowLoops: THREE.Mesh[] = [];
    const loopGeo = trackGeo(new THREE.TorusGeometry(0.24, 0.055, 16, 40, Math.PI * 1.55));
    const createBowLoop = (angleY: number, tiltZ: number) => {
      const loop = new THREE.Mesh(loopGeo, ribbonMaterial);
      loop.rotation.set(Math.PI * 0.14, angleY, tiltZ);
      loop.scale.set(1.2, 0.85, 0.7);
      loop.position.set(Math.cos(angleY) * 0.2, 0.11, -Math.sin(angleY) * 0.2);
      loop.castShadow = true;
      bowLoops.push(loop);
      return loop;
    };

    bowGroup.add(createBowLoop(0, 0.3));
    bowGroup.add(createBowLoop(Math.PI, -0.3));
    bowGroup.add(createBowLoop(Math.PI * 0.48, 0.2));
    bowGroup.add(createBowLoop(-Math.PI * 0.48, -0.2));

    const tailGeo = trackGeo(new THREE.BoxGeometry(0.16, 0.018, 0.62));
    const tailLeft = new THREE.Mesh(tailGeo, ribbonMaterial);
    tailLeft.position.set(-0.22, -0.01, 0.32);
    tailLeft.rotation.set(0.12, 0.32, 0);
    tailLeft.castShadow = true;
    bowGroup.add(tailLeft);

    const tailRight = new THREE.Mesh(tailGeo, ribbonMaterial);
    tailRight.position.set(0.22, -0.01, 0.32);
    tailRight.rotation.set(0.12, -0.32, 0);
    tailRight.castShadow = true;
    bowGroup.add(tailRight);

    // 96 Golden Ember Fountain Particles
    const sparkleCount = 96;
    const sparklePos = new Float32Array(sparkleCount * 3);
    const sparkleVel = new Float32Array(sparkleCount * 3);
    const sparkleLife = new Float32Array(sparkleCount);

    const resetParticle = (i: number, initialBurst = false) => {
      const angle = Math.random() * Math.PI * 2;
      const radius = 0.08 + Math.random() * 0.55;
      sparklePos[i * 3] = Math.cos(angle) * radius;
      sparklePos[i * 3 + 1] = 0.42 + Math.random() * 0.28;
      sparklePos[i * 3 + 2] = Math.sin(angle) * radius;

      const spread = initialBurst ? 1.45 : 0.72;
      sparkleVel[i * 3] = Math.cos(angle) * (0.28 + Math.random() * spread);
      sparkleVel[i * 3 + 1] = 1.4 + Math.random() * (initialBurst ? 2.4 : 1.5);
      sparkleVel[i * 3 + 2] = Math.sin(angle) * (0.28 + Math.random() * spread);
      sparkleLife[i] = Math.random() * 0.45;
    };

    for (let i = 0; i < sparkleCount; i++) {
      resetParticle(i, true);
    }

    const sparkleGeo = trackGeo(new THREE.BufferGeometry());
    sparkleGeo.setAttribute('position', new THREE.BufferAttribute(sparklePos, 3));
    const sparkleMat = new THREE.PointsMaterial({
      map: glowTex,
      size: 0.19,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      color: 0xffe29c,
    });
    const sparkles = new THREE.Points(sparkleGeo, sparkleMat);
    giftGroup.add(sparkles);

    // Pointer tracking
    const pointerTarget = { x: 0, y: 0 };
    const pointerCurrent = { x: 0, y: 0 };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      pointerTarget.x = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      pointerTarget.y = -(((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1);
    };
    const handlePointerEnter = () => {
      hoveredRef.current = true;
    };
    const handlePointerLeave = () => {
      hoveredRef.current = false;
      pointerTarget.x = 0;
      pointerTarget.y = 0;
    };

    container.addEventListener('pointermove', handlePointerMove, { passive: true });
    container.addEventListener('pointerenter', handlePointerEnter, { passive: true });
    container.addEventListener('pointerleave', handlePointerLeave, { passive: true });

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize, { passive: true });

    // Animation state
    let animId = 0;
    let openProgress = 0; // 0 -> 1 over ~1.65s
    let hoverIntensity = 0;
    let elapsed = 0;
    let wasOpening = false;
    let lastTime = performance.now();

    const animate = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;

      // Reset burst particles cleanly whenever a new open begins
      if (openingRef.current && !wasOpening) {
        for (let i = 0; i < sparkleCount; i++) resetParticle(i, true);
      }
      wasOpening = openingRef.current;

      pointerCurrent.x += (pointerTarget.x - pointerCurrent.x) * 0.06;
      pointerCurrent.y += (pointerTarget.y - pointerCurrent.y) * 0.06;

      const targetHover = hoveredRef.current ? 1 : 0;
      hoverIntensity += (targetHover - hoverIntensity) * 0.08;

      if (openingRef.current) {
        openProgress = Math.min(1, openProgress + dt / 1.62);
      } else {
        openProgress = Math.max(0, openProgress - dt * 1.6);
      }

      // Choreographed timeline phases
      const tAnticipation = segment(openProgress, 0.0, 0.16);
      const tLift = easeOutCubic(segment(openProgress, 0.12, 0.42));
      const tSweep = easeInOutCubic(segment(openProgress, 0.24, 0.68));
      const tGlow = easeOutCubic(segment(openProgress, 0.18, 0.56));
      const tEnvelope = easeOutQuart(segment(openProgress, 0.26, 0.88));
      const tCamera = easeInOutCubic(segment(openProgress, 0.1, 0.96));

      // Subtle excited anticipation wobble at the very start
      const wobble =
        tAnticipation > 0 && tAnticipation < 1
          ? Math.sin(tAnticipation * Math.PI * 5) * (1 - tAnticipation) * 0.032
          : 0;

      // Base gift orientation (smoothly squares toward camera when opening)
      const idleRotY = -0.22 + pointerCurrent.x * 0.22 + Math.sin(elapsed * 0.48) * 0.035;
      const targetRotY = THREE.MathUtils.lerp(idleRotY, -0.06, tSweep);
      const idleRotX = pointerCurrent.y * 0.065;
      const targetRotX = THREE.MathUtils.lerp(idleRotX, 0.02, tSweep);

      giftGroup.rotation.y += (targetRotY - giftGroup.rotation.y) * 0.08;
      giftGroup.rotation.x += (targetRotX - giftGroup.rotation.x) * 0.08;
      giftGroup.rotation.z = wobble;

      const squash = Math.sin(tAnticipation * Math.PI) * 0.028;
      giftGroup.scale.set(1 + squash * 0.6, 1 - squash, 1 + squash * 0.6);
      giftGroup.position.y =
        -0.02 +
        Math.sin(elapsed * 0.9) * 0.022 * (1 - tSweep) +
        hoverIntensity * 0.04 * (1 - tSweep);

      // Ribbon hover & anticipation sheen
      hoverLight.position.x = 1.2 + pointerCurrent.x * 2.2;
      hoverLight.position.y = 2.6 + pointerCurrent.y * 1.1;
      hoverLight.intensity = 0.6 + hoverIntensity * 1.7 + tAnticipation * 1.4;
      ribbonMaterial.emissiveIntensity =
        0.14 + hoverIntensity * 0.16 + Math.sin(tAnticipation * Math.PI) * 0.4;

      // Bow blossoms gently upward before fading slightly with lid sweep
      const bowFlare = easeOutCubic(segment(openProgress, 0.04, 0.45));
      bowGroup.position.y = 0.28 + bowFlare * 0.18;
      bowLoops.forEach((loop, idx) => {
        const sign = idx % 2 === 0 ? 1 : -1;
        loop.scale.set(1.2 + bowFlare * 0.16, 0.85 + bowFlare * 0.12, 0.7);
        loop.rotation.x = Math.PI * 0.14 - bowFlare * 0.18 * sign;
      });

      // Lid lifts straight up cleanly first, THEN glides backward & tilts dramatically
      lidGroup.position.y = baseHeight / 2 + tLift * 0.68 + tSweep * 0.42;
      lidGroup.position.z = -tSweep * 1.38;
      lidGroup.rotation.x = -tSweep * Math.PI * 0.44;
      lidGroup.rotation.z = tSweep * 0.06;

      // Rising wax-sealed reveal envelope
      envelopeGroup.position.y = -0.08 + tEnvelope * 1.32 + (tEnvelope > 0.85 ? Math.sin(elapsed * 3) * 0.02 : 0);
      envelopeGroup.position.z = tEnvelope * 0.22;
      envelopeGroup.rotation.x = -tEnvelope * 0.18;
      envelopeGroup.rotation.y = Math.sin(tEnvelope * Math.PI) * 0.16;
      envelopeGroup.scale.setScalar(0.84 + tEnvelope * 0.28);

      // Golden interior light & volumetric shaft
      innerGlowLight.intensity = tGlow * 8.5;
      envelopeGlowLight.intensity = tEnvelope * 4.2;
      goldLiningMaterial.emissiveIntensity = 0.22 + tGlow * 0.95;
      beamMat.opacity = tGlow * 0.58;
      beamMat.color.setHex(0xffe19e);
      lightBeam.scale.set(0.75 + tGlow * 0.4, 0.45 + tGlow * 0.85, 0.75 + tGlow * 0.4);
      coreGlowMat.opacity = tGlow * 0.92;
      coreGlow.scale.setScalar(0.65 + tGlow * 0.5);

      // Camera smooth crane & dolly toward the glowing opening
      camera.position.x = baseCamPos.x + pointerCurrent.x * 0.22 - tCamera * 1.35;
      camera.position.y = baseCamPos.y + pointerCurrent.y * 0.14 + tCamera * 0.48;
      camera.position.z = baseCamPos.z - tCamera * 0.95;
      camera.lookAt(0, -0.05 + tCamera * 0.78, 0);

      // Golden ember fountain update
      if (openProgress > 0.14) {
        sparkleMat.opacity = Math.min(0.95, (openProgress - 0.14) * 3.0);
        const posAttr = sparkleGeo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < sparkleCount; i++) {
          sparklePos[i * 3] += sparkleVel[i * 3] * dt;
          sparklePos[i * 3 + 1] += sparkleVel[i * 3 + 1] * dt;
          sparklePos[i * 3 + 2] += sparkleVel[i * 3 + 2] * dt;

          // Gentle upward buoyancy drag
          sparkleVel[i * 3] *= 0.985;
          sparkleVel[i * 3 + 2] *= 0.985;
          sparkleVel[i * 3 + 1] -= 0.48 * dt;
          sparkleLife[i] += dt;

          if (sparkleLife[i] > 1.35 || sparklePos[i * 3 + 1] > 3.2) {
            resetParticle(i, false);
          }
        }
        posAttr.needsUpdate = true;
      } else {
        sparkleMat.opacity = 0;
      }

      renderer.render(scene, camera);
      animId = window.requestAnimationFrame(animate);
    };

    animId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(animId);
      container.removeEventListener('pointermove', handlePointerMove);
      container.removeEventListener('pointerenter', handlePointerEnter);
      container.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      linenBump.dispose();
      linenRough.dispose();
      slateTex.dispose();
      glowTex.dispose();
      beamTex.dispose();
      boxMaterial.dispose();
      goldLiningMaterial.dispose();
      ribbonMaterial.dispose();
      plinthMaterial.dispose();
      envelopeMaterial.dispose();
      envelopeFlapMaterial.dispose();
      waxSealMaterial.dispose();
      beamMat.dispose();
      coreGlowMat.dispose();
      sparkleMat.dispose();
      geometries.forEach((g) => g.dispose());
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [fallback]);

  if (fallback) {
    return (
      <img
        src={`${import.meta.env.BASE_URL}images/reveal-emerald-box.jpg`}
        alt="An emerald-green matte linen Christmas gift box tied with a champagne-gold satin ribbon."
        className={`w-full h-full object-cover transition-all duration-1000 ${
          isOpening ? 'scale-105 opacity-35 blur-[2px]' : 'scale-100 opacity-95'
        } ${className}`}
      />
    );
  }

  return (
    <div
      ref={containerRef}
      onClick={onClick}
      className={`w-full h-full cursor-pointer select-none ${className}`}
      role="img"
      aria-label="Interactive 3D emerald-green Christmas gift box with champagne-gold satin ribbon"
    />
  );
}

export default GiftBox3D;
