import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';

interface Opening3DVfxStageProps {
  exiting: boolean;
  reducedMotion: boolean;
}

const _dummy = new THREE.Object3D();
const _color = new THREE.Color();

function createGlowSpriteTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.72)');
    grad.addColorStop(0.22, 'rgba(186, 230, 253, 0.42)');
    grad.addColorStop(0.55, 'rgba(99, 102, 241, 0.12)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function detectSoftwareWebGL(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function Opening3DVfxStage({ exiting, reducedMotion }: Opening3DVfxStageProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const exitingRef = useRef(exiting);

  useEffect(() => {
    exitingRef.current = exiting;
  }, [exiting]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x030712);
    scene.fog = new THREE.FogExp2(0x030712, 0.042);

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 100);
    camera.position.set(0, 2.2, 12.5);
    camera.lookAt(0, 0, 0);

    // Studio Environment Reflection (mandatory for PBR metallic/crystal highlights)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // 3-Point Studio Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0x60a5fa, 0x1e1b4b, 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff4e6, 2.6);
    keyLight.position.set(6, 8, 7);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLightBlue = new THREE.PointLight(0x38bdf8, 12, 24, 1.5);
    rimLightBlue.position.set(-5, 2, -3);
    scene.add(rimLightBlue);

    const rimLightViolet = new THREE.PointLight(0xa855f7, 14, 24, 1.5);
    rimLightViolet.position.set(5, -2, -2);
    scene.add(rimLightViolet);

    // Composite Procedural 3D Hero Assembly (Quantum Portal Core)
    const heroGroup = new THREE.Group();
    heroGroup.position.set(0, 0.55, 0);
    scene.add(heroGroup);

    const disposables: { dispose: () => void }[] = [envTarget];

    // 1. Inner Faceted Crystal Core
    const coreGeo = new THREE.IcosahedronGeometry(0.95, 1);
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: 0x3b82f6,
      emissive: 0x2563eb,
      emissiveIntensity: 0.95,
      metalness: 0.15,
      roughness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      ior: 1.85,
      transmission: isSoftwareGl ? 0 : 0.72,
      transparent: true,
      opacity: isSoftwareGl ? 0.85 : 1,
      thickness: 1.6,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    heroGroup.add(coreMesh);
    disposables.push(coreGeo, coreMat);

    // 2. Wireframe Energy Lattice Shell around core
    const latticeGeo = new THREE.IcosahedronGeometry(1.18, 1);
    const latticeMat = new THREE.MeshBasicMaterial({
      color: 0x7dd3fc,
      wireframe: true,
      transparent: true,
      opacity: 0.45,
    });
    const latticeMesh = new THREE.Mesh(latticeGeo, latticeMat);
    heroGroup.add(latticeMesh);
    disposables.push(latticeGeo, latticeMat);

    // 3. Nested Brushed-Metal Gyroscopic Rings + Stud Accents
    const ringTitaniumMat = new THREE.MeshPhysicalMaterial({
      color: 0xe2e8f0,
      metalness: 0.94,
      roughness: 0.16,
      anisotropy: 0.8,
      clearcoat: 0.6,
    });
    const ringGoldMat = new THREE.MeshPhysicalMaterial({
      color: 0xfbbf24,
      emissive: 0xd97706,
      emissiveIntensity: 0.35,
      metalness: 0.95,
      roughness: 0.18,
      anisotropy: 0.8,
    });
    const ringVioletMat = new THREE.MeshPhysicalMaterial({
      color: 0x8b5cf6,
      emissive: 0x6d28d9,
      emissiveIntensity: 0.8,
      metalness: 0.7,
      roughness: 0.22,
    });
    disposables.push(ringTitaniumMat, ringGoldMat, ringVioletMat);

    const ring1Geo = new THREE.TorusGeometry(1.75, 0.055, 20, 96);
    const ring1 = new THREE.Mesh(ring1Geo, ringTitaniumMat);
    heroGroup.add(ring1);
    disposables.push(ring1Geo);

    const ring2Geo = new THREE.TorusGeometry(2.22, 0.045, 20, 108);
    const ring2 = new THREE.Mesh(ring2Geo, ringVioletMat);
    ring2.rotation.x = Math.PI / 3;
    heroGroup.add(ring2);
    disposables.push(ring2Geo);

    const ring3Geo = new THREE.TorusGeometry(2.68, 0.036, 18, 120);
    const ring3 = new THREE.Mesh(ring3Geo, ringGoldMat);
    ring3.rotation.y = Math.PI / 4;
    heroGroup.add(ring3);
    disposables.push(ring3Geo);

    // 4. Volumetric Energy Shockwave Ring
    const waveGeo = new THREE.TorusGeometry(1.5, 0.04, 16, 80);
    const waveMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const waveRing = new THREE.Mesh(waveGeo, waveMat);
    heroGroup.add(waveRing);
    disposables.push(waveGeo, waveMat);

    // 5. 10 Orbiting Category Relic Prisms (InstancedMesh)
    const ORBIT_COUNT = 10;
    const prismGeo = new THREE.OctahedronGeometry(0.16, 0);
    const prismMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.9,
      metalness: 0.65,
      roughness: 0.2,
    });
    const orbitPrisms = new THREE.InstancedMesh(prismGeo, prismMat, ORBIT_COUNT);
    orbitPrisms.frustumCulled = false;
    const palette = [
      0x3b82f6, 0x8b5cf6, 0x6366f1, 0x10b981, 0x0ea5e9,
      0xf59e0b, 0x06b6d4, 0x14b8a6, 0xf43f5e, 0xf97316,
    ];
    for (let i = 0; i < ORBIT_COUNT; i++) {
      _color.setHex(palette[i % palette.length]);
      orbitPrisms.setColorAt(i, _color);
    }
    if (orbitPrisms.instanceColor) orbitPrisms.instanceColor.needsUpdate = true;
    heroGroup.add(orbitPrisms);
    disposables.push(prismGeo, prismMat);

    // 6. Cosmic Warp Particle Field (refined subtle stars streaming in 3D space)
    const STAR_COUNT = 520;
    const starPositions = new Float32Array(STAR_COUNT * 3);
    const starColors = new Float32Array(STAR_COUNT * 3);
    const starPalette = [
      new THREE.Color(0x64748b),
      new THREE.Color(0x7dd3fc),
      new THREE.Color(0x818cf8),
      new THREE.Color(0x94a3b8),
    ];

    for (let i = 0; i < STAR_COUNT; i++) {
      const i3 = i * 3;
      const radius = 1.9 + Math.random() * 11;
      const angle = Math.random() * Math.PI * 2;
      starPositions[i3] = Math.cos(angle) * radius;
      starPositions[i3 + 1] = Math.sin(angle) * radius * 0.72;
      starPositions[i3 + 2] = -28 + Math.random() * 34;

      const c = starPalette[i % starPalette.length];
      starColors[i3] = c.r;
      starColors[i3 + 1] = c.g;
      starColors[i3 + 2] = c.b;
    }

    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
    const spriteTex = createGlowSpriteTexture();
    const starMat = new THREE.PointsMaterial({
      size: 0.13,
      map: spriteTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.34,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });
    const starField = new THREE.Points(starGeo, starMat);
    scene.add(starField);
    disposables.push(starGeo, starMat, spriteTex);

    // Post-Processing Bloom on Hardware GPU (controlled threshold so warp stars stay crisp)
    let composer: EffectComposer | null = null;
    let bloomPass: UnrealBloomPass | null = null;
    if (!isSoftwareGl) {
      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));
      bloomPass = new UnrealBloomPass(
        new THREE.Vector2(width, height),
        0.52, // strength
        0.45, // radius
        0.62 // threshold
      );
      composer.addPass(bloomPass);
    }

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Pointer parallax tracking
    let pointerX = 0;
    let pointerY = 0;
    const onPointerMove = (e: PointerEvent) => {
      pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      if (composer) composer.setSize(w, h);
      if (bloomPass) bloomPass.resolution.set(w, h);
    };
    window.addEventListener('resize', onResize);

    // Animation State
    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    };

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();
      const speedMul = reducedMotion ? 0.15 : exitingRef.current ? 3.2 : 1.0;

      // Smooth exponential camera crane swoop into hero view + exit zoom rush
      const targetCamZ = exitingRef.current ? 2.4 : 7.6;
      const targetCamY = exitingRef.current ? 0.55 : 0.45 - pointerY * 0.35;
      const targetCamX = exitingRef.current ? 0 : pointerX * 0.55;

      camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCamX, 4.2, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCamY, 3.6, delta);
      camera.position.z = THREE.MathUtils.damp(
        camera.position.z,
        targetCamZ,
        exitingRef.current ? 6.5 : 2.8,
        delta
      );
      camera.lookAt(0, 0.45, 0);

      // Hero group entry scale-up spring feel
      const targetScale = exitingRef.current ? 1.45 : 1.0;
      const s = THREE.MathUtils.damp(heroGroup.scale.x, targetScale, 5.0, delta);
      heroGroup.scale.setScalar(s);

      // Core & gyro rings rotation
      coreMesh.rotation.y += delta * 0.9 * speedMul;
      coreMesh.rotation.x += delta * 0.45 * speedMul;
      latticeMesh.rotation.y -= delta * 0.65 * speedMul;
      latticeMesh.rotation.z += delta * 0.35 * speedMul;

      ring1.rotation.x += delta * 1.15 * speedMul;
      ring1.rotation.y += delta * 0.55 * speedMul;
      ring2.rotation.y -= delta * 0.95 * speedMul;
      ring2.rotation.z += delta * 0.6 * speedMul;
      ring3.rotation.z -= delta * 0.75 * speedMul;
      ring3.rotation.x += delta * 0.38 * speedMul;

      // Shockwave expanding pulse ring
      const waveCycle = (elapsed * 0.75) % 1;
      const waveScale = 0.75 + waveCycle * 3.4;
      waveRing.scale.setScalar(waveScale);
      waveMat.opacity = Math.max(0, (1 - waveCycle) * 0.55);

      // Orbiting 10 category prisms
      for (let i = 0; i < ORBIT_COUNT; i++) {
        const baseAngle = (i / ORBIT_COUNT) * Math.PI * 2 + elapsed * 0.75 * speedMul;
        const orbitR = 3.15 + Math.sin(elapsed * 1.8 + i) * 0.18;
        _dummy.position.set(
          Math.cos(baseAngle) * orbitR,
          Math.sin(elapsed * 2.1 + i * 0.9) * 0.55,
          Math.sin(baseAngle) * orbitR
        );
        _dummy.rotation.set(elapsed + i, elapsed * 1.3 + i, 0);
        const pulse = 0.85 + Math.sin(elapsed * 3.5 + i) * 0.25;
        _dummy.scale.setScalar(pulse);
        _dummy.updateMatrix();
        orbitPrisms.setMatrixAt(i, _dummy.matrix);
      }
      orbitPrisms.instanceMatrix.needsUpdate = true;

      // Orbiting dynamic rim lights
      rimLightBlue.position.x = Math.cos(elapsed * 1.1) * 5.2;
      rimLightBlue.position.z = Math.sin(elapsed * 1.1) * 5.2;
      rimLightViolet.position.x = Math.cos(elapsed * 1.1 + Math.PI) * 5.2;
      rimLightViolet.position.z = Math.sin(elapsed * 1.1 + Math.PI) * 5.2;

      // Warp particle forward drift
      if (!reducedMotion) {
        const posAttr = starGeo.getAttribute('position') as THREE.BufferAttribute;
        const arr = posAttr.array as Float32Array;
        const travel = delta * (exitingRef.current ? 26 : 9.5);
        for (let i = 0; i < STAR_COUNT; i++) {
          const i3 = i * 3;
          arr[i3 + 2] += travel;
          if (arr[i3 + 2] > 9) {
            arr[i3 + 2] = -28;
          }
        }
        posAttr.needsUpdate = true;
        starField.rotation.z += delta * 0.08;
      }

      if (composer && !isSoftwareGl) {
        composer.render();
      } else {
        renderer.render(scene, camera);
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      disposables.forEach((d) => d.dispose());
      if (composer) composer.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [reducedMotion]);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0"
    />
  );
}
