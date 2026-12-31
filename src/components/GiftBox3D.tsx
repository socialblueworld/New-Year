import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

interface GiftBox3DProps {
  boxColor?: string;
  ribbonColor?: string;
  accentGlow?: string;
  opened?: boolean;
  interactive?: boolean;
  reducedMotion?: boolean;
  className?: string;
  onClick?: () => void;
}

const _dummy = new THREE.Object3D();
const _color = new THREE.Color();

function createRoundedSquareShape(size: number, radius: number): THREE.Shape {
  const half = size / 2;
  const r = Math.min(radius, half * 0.45);
  const shape = new THREE.Shape();
  shape.moveTo(-half + r, -half);
  shape.lineTo(half - r, -half);
  shape.quadraticCurveTo(half, -half, half, -half + r);
  shape.lineTo(half, half - r);
  shape.quadraticCurveTo(half, half, half - r, half);
  shape.lineTo(-half + r, half);
  shape.quadraticCurveTo(-half, half, -half, half - r);
  shape.lineTo(-half, -half + r);
  shape.quadraticCurveTo(-half, -half, -half + r, -half);
  return shape;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 122);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.65)');
    grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.28)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function GiftBox2DFallback({
  boxColor = '#2C184A',
  ribbonColor = '#FFD36A',
  opened = false,
  onClick,
  className = '',
}: {
  boxColor?: string;
  ribbonColor?: string;
  opened?: boolean;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={opened ? 'Opened New Year gift box' : 'Open New Year gift box'}
      className={`group relative flex h-full w-full items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ffd36a] ${className}`}
    >
      <div
        className="absolute h-48 w-48 rounded-full opacity-40 blur-3xl transition-transform duration-500"
        style={{ background: `radial-gradient(circle, ${ribbonColor}, transparent 70%)` }}
      />
      <svg
        viewBox="0 0 220 220"
        className="relative h-56 w-56 drop-shadow-[0_24px_40px_rgba(0,0,0,0.65)] transition-transform duration-300 group-hover:scale-[1.03]"
      >
        <defs>
          <linearGradient id="wishoraGoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFF5D1" />
            <stop offset="50%" stopColor={ribbonColor} />
            <stop offset="100%" stopColor="#C77D12" />
          </linearGradient>
        </defs>
        <ellipse cx="110" cy="184" rx="70" ry="12" fill="rgba(0,0,0,0.45)" />
        {/* Box body */}
        <rect x="46" y="96" width="128" height="84" rx="10" fill={boxColor} stroke="rgba(255,255,255,0.16)" />
        <rect x="99" y="96" width="22" height="84" fill="url(#wishoraGoldGrad)" />
        <rect x="46" y="130" width="128" height="16" fill="url(#wishoraGoldGrad)" opacity="0.92" />
        {/* Inner glow when opened */}
        {opened && (
          <ellipse cx="110" cy="96" rx="52" ry="16" fill="#FFF3C4" opacity="0.88" />
        )}
        {/* Lid */}
        <g
          style={{
            transformOrigin: '110px 96px',
            transform: opened ? 'translateY(-34px) rotate(-14deg)' : 'translateY(0px)',
            transition: 'transform 650ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          <rect x="38" y="72" width="144" height="30" rx="8" fill={boxColor} stroke="rgba(255,255,255,0.22)" />
          <rect x="99" y="72" width="22" height="30" fill="url(#wishoraGoldGrad)" />
          {/* Bow loops */}
          <path
            d="M110 72 C74 42, 62 72, 110 72"
            fill="none"
            stroke="url(#wishoraGoldGrad)"
            strokeWidth="10"
            strokeLinecap="round"
          />
          <path
            d="M110 72 C146 42, 158 72, 110 72"
            fill="none"
            stroke="url(#wishoraGoldGrad)"
            strokeWidth="10"
            strokeLinecap="round"
          />
          <circle cx="110" cy="72" r="9" fill="#FFF2BF" />
        </g>
      </svg>
    </button>
  );
}

export function GiftBox3D({
  boxColor = '#2C184A',
  ribbonColor = '#FFD36A',
  accentGlow = '#8B35FF',
  opened = false,
  interactive = true,
  reducedMotion = false,
  className = '',
  onClick,
}: GiftBox3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [fallbackActive, setFallbackActive] = useState(reducedMotion);
  const openedRef = useRef(opened);
  const colorsRef = useRef({ boxColor, ribbonColor, accentGlow });
  const dragRef = useRef({ dragging: false, lastX: 0, targetYaw: 0.45 });

  useEffect(() => {
    openedRef.current = opened;
  }, [opened]);

  useEffect(() => {
    colorsRef.current = { boxColor, ribbonColor, accentGlow };
  }, [boxColor, ribbonColor, accentGlow]);

  useEffect(() => {
    if (reducedMotion) {
      setFallbackActive(true);
      return;
    }
    setFallbackActive(false);

    const container = mountRef.current;
    if (!container) return;

    // Probe WebGL2 + software GL renderer string (never UA) for cost guard only
    let isSoftwareGl = false;
    try {
      const probeCanvas = document.createElement('canvas');
      const gl = probeCanvas.getContext('webgl2');
      if (!gl) {
        setFallbackActive(true);
        return;
      }
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param) ?? '');
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    } catch {
      setFallbackActive(true);
      return;
    }

    const width = Math.max(220, container.clientWidth || 360);
    const height = Math.max(220, container.clientHeight || 360);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x000000, 0);

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setFallbackActive(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost, false);

    const scene = new THREE.Scene();

    // Mandatory studio reflection environment for crisp metallic gold
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);
    camera.position.set(0, 2.35, 5.4);
    camera.lookAt(0, 0.85, 0);

    // 3-point warm/cool lighting rig (<= 3 shadow casters)
    const hemi = new THREE.HemisphereLight(0xa5b4fc, 0x1e1b4b, 0.85);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffe8b5, 2.1);
    keyLight.position.set(3.8, 5.6, 4.2);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(512, 512);
    keyLight.shadow.camera.left = -2.4;
    keyLight.shadow.camera.right = 2.4;
    keyLight.shadow.camera.top = 2.8;
    keyLight.shadow.camera.bottom = -1.2;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(new THREE.Color(colorsRef.current.accentGlow), 1.4);
    rimLight.position.set(-3.5, 2.5, -3.5);
    scene.add(rimLight);

    const innerCoreLight = new THREE.PointLight(0xffd36a, 0.8, 5, 2);
    innerCoreLight.position.set(0, 1.0, 0);
    scene.add(innerCoreLight);

    // Materials with >= 0.25 roughness contrast between velvet box and gold satin ribbons
    const boxMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(colorsRef.current.boxColor),
      roughness: 0.68,
      metalness: 0.1,
    });

    const lidMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(colorsRef.current.boxColor).offsetHSL(0, 0.02, 0.05),
      roughness: 0.64,
      metalness: 0.12,
    });

    const ribbonMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(colorsRef.current.ribbonColor),
      roughness: 0.2,
      metalness: 0.94,
      clearcoat: 0.6,
      clearcoatRoughness: 0.15,
    });

    const trimMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#FFF1BE'),
      roughness: 0.28,
      metalness: 0.9,
      emissive: new THREE.Color(colorsRef.current.ribbonColor),
      emissiveIntensity: 0.18,
    });

    const coreMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#FFF5D1'),
      emissive: new THREE.Color('#FFD36A'),
      emissiveIntensity: 1.4,
      roughness: 0.15,
      metalness: 0.85,
    });

    const giftGroup = new THREE.Group();
    giftGroup.position.set(0, 0, 0);
    scene.add(giftGroup);

    // Contact shadow plane directly under box
    const shadowTex = createContactShadowTexture();
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(3.2, 3.2),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.6 })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.005;
    scene.add(shadowPlane);

    // 1. Beveled gold plinth base seated flush at y=0
    const plinthShape = createRoundedSquareShape(1.56, 0.12);
    const plinthGeo = new THREE.ExtrudeGeometry(plinthShape, {
      depth: 0.08,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.025,
      bevelSegments: 2,
    });
    plinthGeo.rotateX(-Math.PI / 2);
    const plinthMesh = new THREE.Mesh(plinthGeo, trimMat);
    plinthMesh.position.y = 0.025;
    plinthMesh.receiveShadow = true;
    giftGroup.add(plinthMesh);

    // 2. Main beveled box body
    const bodyShape = createRoundedSquareShape(1.48, 0.11);
    const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
      depth: 1.18,
      bevelEnabled: true,
      bevelThickness: 0.035,
      bevelSize: 0.035,
      bevelSegments: 3,
    });
    bodyGeo.rotateX(-Math.PI / 2);
    const bodyMesh = new THREE.Mesh(bodyGeo, boxMat);
    bodyMesh.position.y = 0.12;
    bodyMesh.castShadow = !isSoftwareGl;
    bodyMesh.receiveShadow = !isSoftwareGl;
    giftGroup.add(bodyMesh);

    // 3. Inner golden recess lining visible when lid opens
    const innerGeo = new THREE.BoxGeometry(1.26, 0.04, 1.26);
    const innerMesh = new THREE.Mesh(innerGeo, coreMat);
    innerMesh.position.y = 1.32;
    giftGroup.add(innerMesh);

    // 4. Vertical cross-ribbons around body
    const ribbonV1 = new THREE.Mesh(new THREE.BoxGeometry(0.26, 1.24, 1.58), ribbonMat);
    ribbonV1.position.y = 0.72;
    giftGroup.add(ribbonV1);

    const ribbonV2 = new THREE.Mesh(new THREE.BoxGeometry(1.58, 1.24, 0.26), ribbonMat);
    ribbonV2.position.y = 0.72;
    giftGroup.add(ribbonV2);

    // 5. Detached lid group (overhanging cap + ribbons + bow loops + tails)
    const lidGroup = new THREE.Group();
    lidGroup.position.set(0, 1.27, 0);
    giftGroup.add(lidGroup);

    const lidShape = createRoundedSquareShape(1.62, 0.11);
    const lidGeo = new THREE.ExtrudeGeometry(lidShape, {
      depth: 0.28,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.03,
      bevelSegments: 3,
    });
    lidGeo.rotateX(-Math.PI / 2);
    const lidMesh = new THREE.Mesh(lidGeo, lidMat);
    lidMesh.castShadow = !isSoftwareGl;
    lidMesh.receiveShadow = !isSoftwareGl;
    lidGroup.add(lidMesh);

    const lidRibbon1 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.35, 1.72), ribbonMat);
    lidRibbon1.position.y = 0.14;
    lidGroup.add(lidRibbon1);

    const lidRibbon2 = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.35, 0.28), ribbonMat);
    lidRibbon2.position.y = 0.14;
    lidGroup.add(lidRibbon2);

    // Bow center knot
    const knotMesh = new THREE.Mesh(new THREE.SphereGeometry(0.14, 18, 14), trimMat);
    knotMesh.scale.set(1.15, 0.85, 1.15);
    knotMesh.position.y = 0.36;
    lidGroup.add(knotMesh);

    // 4 sculpted TubeGeometry bow loops
    const bowGeos: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 4; i++) {
      const angle = (Math.PI / 2) * i + Math.PI / 4;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.36, 0),
        new THREE.Vector3(Math.cos(angle) * 0.28, 0.68, Math.sin(angle) * 0.28),
        new THREE.Vector3(Math.cos(angle) * 0.56, 0.54, Math.sin(angle) * 0.56),
        new THREE.Vector3(Math.cos(angle) * 0.34, 0.34, Math.sin(angle) * 0.34),
        new THREE.Vector3(0, 0.35, 0),
      ]);
      const loopGeo = new THREE.TubeGeometry(curve, 24, 0.065, 10, false);
      bowGeos.push(loopGeo);
      const loopMesh = new THREE.Mesh(loopGeo, ribbonMat);
      lidGroup.add(loopMesh);
    }

    // Floating inner treasure star
    const starGroup = new THREE.Group();
    starGroup.position.set(0, 1.0, 0);
    const gemCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), coreMat);
    const gemRing = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.028, 10, 32), trimMat);
    gemRing.rotation.x = Math.PI * 0.38;
    starGroup.add(gemCore);
    starGroup.add(gemRing);
    giftGroup.add(starGroup);

    // Instanced rising sparkles
    const sparkleCount = 36;
    const sparkleGeo = new THREE.OctahedronGeometry(0.045, 0);
    const sparkleMat = new THREE.MeshBasicMaterial({ color: 0xffe49e });
    const sparkles = new THREE.InstancedMesh(sparkleGeo, sparkleMat, sparkleCount);
    const sparkleData = Array.from({ length: sparkleCount }, (_, i) => ({
      angle: (Math.PI * 2 * i) / sparkleCount + Math.random() * 0.4,
      radius: 0.25 + Math.random() * 1.1,
      speed: 0.45 + Math.random() * 0.9,
      phase: Math.random(),
      scale: 0.5 + Math.random() * 1.0,
    }));
    sparkles.frustumCulled = false;
    scene.add(sparkles);

    const onResize = () => {
      if (!container) return;
      const w = Math.max(220, container.clientWidth || 360);
      const h = Math.max(220, container.clientHeight || 360);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();
    let elapsed = 0;
    let openProgress = openedRef.current ? 1 : 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      gl.flush();
      const poll = () => {
        if (disposed) {
          gl.deleteSync(sync);
          return;
        }
        const status = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      elapsed += dt;

      // Sync theme colors smoothly
      _color.set(colorsRef.current.boxColor);
      boxMat.color.lerp(_color, 0.08);
      lidMat.color.copy(boxMat.color).offsetHSL(0, 0.02, 0.05);
      _color.set(colorsRef.current.ribbonColor);
      ribbonMat.color.lerp(_color, 0.08);
      trimMat.emissive.lerp(_color, 0.08);
      _color.set(colorsRef.current.accentGlow);
      rimLight.color.lerp(_color, 0.08);

      // Gentle idle sway + drag rotation
      if (!dragRef.current.dragging) {
        dragRef.current.targetYaw += dt * (openedRef.current ? 0.55 : 0.34);
      }
      giftGroup.rotation.y = THREE.MathUtils.damp(giftGroup.rotation.y, dragRef.current.targetYaw, 6, dt);
      giftGroup.position.y = Math.sin(elapsed * 1.45) * 0.06;

      // Spring-damped lid opening
      const targetOpen = openedRef.current ? 1 : 0;
      openProgress = THREE.MathUtils.damp(openProgress, targetOpen, 4.5, dt);
      lidGroup.position.y = 1.27 + openProgress * 1.22;
      lidGroup.position.x = -openProgress * 0.42;
      lidGroup.rotation.z = openProgress * 0.48;
      lidGroup.rotation.x = -openProgress * 0.18;

      // Floating treasure star emerges from inside box
      starGroup.position.y = 1.05 + openProgress * 1.1 + Math.sin(elapsed * 2.2) * 0.06 * openProgress;
      starGroup.rotation.y = elapsed * 1.2;
      starGroup.scale.setScalar(0.35 + openProgress * 0.85);
      innerCoreLight.intensity = 0.7 + openProgress * 4.2;

      // Update rising sparkles around box
      for (let i = 0; i < sparkleCount; i++) {
        const s = sparkleData[i];
        const t = (elapsed * s.speed * (openedRef.current ? 1.0 : 0.42) + s.phase) % 1;
        const r = s.radius * (openedRef.current ? 0.4 + t * 1.4 : 0.9 + Math.sin(t * Math.PI) * 0.2);
        const y = openedRef.current ? 1.1 + t * 2.4 : 0.35 + t * 2.0;
        _dummy.position.set(Math.cos(s.angle + elapsed * 0.35) * r, y, Math.sin(s.angle + elapsed * 0.35) * r);
        _dummy.rotation.set(elapsed * 2, elapsed * 1.4, 0);
        const fade = Math.sin(t * Math.PI);
        _dummy.scale.setScalar(s.scale * fade * (openedRef.current ? 1.15 : 0.65));
        _dummy.updateMatrix();
        sparkles.setMatrixAt(i, _dummy.matrix);
      }
      sparkles.instanceMatrix.needsUpdate = true;

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);

      plinthGeo.dispose();
      bodyGeo.dispose();
      innerGeo.dispose();
      lidGeo.dispose();
      sparkleGeo.dispose();
      bowGeos.forEach((g) => g.dispose());
      shadowTex.dispose();
      envTex.dispose();
      boxMat.dispose();
      lidMat.dispose();
      ribbonMat.dispose();
      trimMat.dispose();
      coreMat.dispose();
      sparkleMat.dispose();
      renderer.dispose();
    };
  }, [reducedMotion]);

  if (fallbackActive) {
    return (
      <GiftBox2DFallback
        boxColor={boxColor}
        ribbonColor={ribbonColor}
        opened={opened}
        onClick={onClick}
        className={className}
      />
    );
  }

  return (
    <div
      ref={mountRef}
      role={interactive ? 'button' : 'img'}
      tabIndex={interactive ? 0 : -1}
      aria-label={opened ? 'Opened 3D New Year gift box' : 'Interactive 3D New Year gift box, click to toggle'}
      onClick={onClick}
      onKeyDown={(e) => {
        if (interactive && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onClick?.();
        }
      }}
      onPointerDown={(e) => {
        if (!interactive) return;
        dragRef.current.dragging = true;
        dragRef.current.lastX = e.clientX;
      }}
      onPointerMove={(e) => {
        if (!dragRef.current.dragging) return;
        const deltaX = e.clientX - dragRef.current.lastX;
        dragRef.current.lastX = e.clientX;
        dragRef.current.targetYaw += deltaX * 0.012;
      }}
      onPointerUp={() => {
        dragRef.current.dragging = false;
      }}
      onPointerLeave={() => {
        dragRef.current.dragging = false;
      }}
      className={`relative h-full w-full select-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ffd36a] ${
        interactive ? 'cursor-pointer' : ''
      } ${className}`}
    />
  );
}
