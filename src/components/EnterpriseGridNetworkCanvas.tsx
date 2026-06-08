import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

type ChromeMesh = THREE.Mesh<THREE.BufferGeometry, THREE.MeshPhysicalMaterial>;

const createLiquidGeometry = () => {
  const geometry = new THREE.SphereGeometry(1, 72, 48);
  const positions = geometry.attributes.position as THREE.BufferAttribute;
  const base = Float32Array.from(positions.array as ArrayLike<number>);

  return { geometry, base };
};

const distortLiquidGeometry = (
  geometry: THREE.BufferGeometry,
  base: Float32Array,
  time: number,
  intensity: number,
) => {
  const positions = geometry.attributes.position as THREE.BufferAttribute;

  for (let index = 0; index < positions.count; index += 1) {
    const offset = index * 3;
    const x = base[offset];
    const y = base[offset + 1];
    const z = base[offset + 2];
    const ripple =
      1 +
      Math.sin(x * 4.2 + time * 0.72) * intensity +
      Math.cos(y * 3.8 - time * 0.58) * intensity * 0.75 +
      Math.sin((x + z) * 3.1 + time * 0.43) * intensity * 0.55;

    positions.setXYZ(index, x * ripple, y * ripple, z * ripple);
  }

  positions.needsUpdate = true;
  geometry.computeVertexNormals();
};

const EnterpriseGridNetworkCanvas = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;

    if (!container || !canvas) return undefined;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
    camera.position.set(0, 0, 9);

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    const keyLight = new THREE.DirectionalLight("#ffffff", 4.5);
    keyLight.position.set(-4, 3, 7);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight("#b9c9d9", 2.8);
    rimLight.position.set(5, -2, 5);
    scene.add(rimLight);

    const material = new THREE.MeshPhysicalMaterial({
      color: "#d7dce1",
      metalness: 1,
      roughness: 0.13,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
      envMapIntensity: 2.35,
    });

    const topRight = new THREE.Mesh(
      new THREE.TorusKnotGeometry(1.35, 0.36, 260, 36, 2, 3),
      material.clone(),
    ) as ChromeMesh;
    topRight.position.set(3.95, 2.6, 0);
    topRight.scale.set(1.42, 1.05, 0.8);
    scene.add(topRight);

    const bottomLeft = new THREE.Mesh(
      new THREE.TorusKnotGeometry(1.16, 0.34, 240, 32, 3, 4),
      material.clone(),
    ) as ChromeMesh;
    bottomLeft.position.set(-4.05, -2.55, -0.1);
    bottomLeft.scale.set(1.55, 1.28, 0.9);
    scene.add(bottomLeft);

    const liquidSource = createLiquidGeometry();
    const liquidMass = new THREE.Mesh(liquidSource.geometry, material.clone()) as ChromeMesh;
    liquidMass.position.set(-3.3, -0.85, 0.35);
    liquidMass.scale.set(1.45, 0.95, 0.58);
    scene.add(liquidMass);

    const rightOrbSource = createLiquidGeometry();
    const rightOrb = new THREE.Mesh(rightOrbSource.geometry, material.clone()) as ChromeMesh;
    rightOrb.position.set(4.35, 0.92, -0.18);
    rightOrb.scale.set(1.1, 0.8, 0.64);
    scene.add(rightOrb);

    const pointer = { x: 0, y: 0 };
    let frameId = 0;

    const resize = () => {
      const { width, height } = container.getBoundingClientRect();
      renderer.setSize(width, height, false);
      camera.aspect = width / Math.max(height, 1);
      camera.updateProjectionMatrix();

      const isCompact = width < 720;
      topRight.position.set(isCompact ? 2.7 : 3.95, isCompact ? 3.05 : 2.6, 0);
      bottomLeft.position.set(isCompact ? -2.7 : -4.05, isCompact ? -3.0 : -2.55, -0.1);
      liquidMass.position.set(isCompact ? -2.25 : -3.3, isCompact ? -0.8 : -0.85, 0.35);
      rightOrb.position.set(isCompact ? 2.85 : 4.35, isCompact ? 0.55 : 0.92, -0.18);
    };

    const onPointerMove = (event: PointerEvent) => {
      const bounds = container.getBoundingClientRect();
      pointer.x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2;
      pointer.y = ((event.clientY - bounds.top) / bounds.height - 0.5) * -2;
    };

    const animate = (timeMs: number) => {
      const time = timeMs * 0.001;
      const px = pointer.x * 0.12;
      const py = pointer.y * 0.1;

      topRight.rotation.set(time * 0.11 + py, time * 0.16 + px, time * 0.06);
      topRight.position.y += Math.sin(time * 0.38) * 0.0018;

      bottomLeft.rotation.set(time * -0.08 - py, time * 0.13 - px, time * 0.07);
      bottomLeft.position.x += Math.sin(time * 0.34) * 0.0015;

      liquidMass.rotation.set(time * 0.05 + py, time * -0.1 + px, time * 0.075);
      rightOrb.rotation.set(time * 0.075 - py, time * 0.12 + px, time * -0.04);

      distortLiquidGeometry(liquidSource.geometry, liquidSource.base, time, 0.052);
      distortLiquidGeometry(rightOrbSource.geometry, rightOrbSource.base, time + 1.8, 0.04);

      renderer.render(scene, camera);
      frameId = requestAnimationFrame(animate);
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
    container.addEventListener("pointermove", onPointerMove);

    resize();
    frameId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      container.removeEventListener("pointermove", onPointerMove);
      topRight.geometry.dispose();
      bottomLeft.geometry.dispose();
      liquidSource.geometry.dispose();
      rightOrbSource.geometry.dispose();
      topRight.material.dispose();
      bottomLeft.material.dispose();
      liquidMass.material.dispose();
      rightOrb.material.dispose();
      scene.environment?.dispose();
      pmrem.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div ref={containerRef} className="pointer-events-auto absolute inset-0 overflow-hidden bg-black">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(255,255,255,0.045),transparent_28%),linear-gradient(180deg,rgba(0,0,0,0.18),rgba(0,0,0,0.72))]" />
      <div className="pointer-events-none absolute inset-0 opacity-[0.055] [background-image:linear-gradient(rgba(255,255,255,0.42)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.42)_1px,transparent_1px)] [background-size:48px_48px]" />
    </div>
  );
};

export default EnterpriseGridNetworkCanvas;
