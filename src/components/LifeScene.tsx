import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import type { SceneState } from '../shared/scoring';

type LifeSceneProps = {
  sceneState: SceneState;
};

export function LifeScene({ sceneState }: LifeSceneProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [isFallback, setIsFallback] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || isJsdom()) {
      setIsFallback(true);
      return;
    }

    const hostElement = host;
    let frameId = 0;
    let resizeObserver: ResizeObserver | null = null;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x071018);
    scene.fog = new THREE.FogExp2(0x0d1117, sceneState.fogDensity / 8);
    const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 100);
    camera.position.set(0, 4.8, 9);
    camera.lookAt(0, 1.4, 0);

    let renderer: THREE.WebGLRenderer;

    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    } catch {
      setIsFallback(true);
      return;
    }

    setIsFallback(false);
    renderer.domElement.dataset.lifelogScene = 'true';
    renderer.setClearColor(0x071018, 1);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    hostElement.appendChild(renderer.domElement);

    const accent = new THREE.Color(sceneState.accentColor);
    const ambient = new THREE.AmbientLight(0x8fa59c, 0.45 + sceneState.lightScore / 20);
    const sun = new THREE.DirectionalLight(0xf4b942, 1 + sceneState.lightScore / 14);
    sun.position.set(-3, 8, 5);
    const moon = new THREE.PointLight(accent, 7 * sceneState.energy, 14);
    moon.position.set(2.5, 2.8, 2.5);
    scene.add(ambient, sun, moon);

    const realm = new THREE.Group();
    realm.position.copy(teleportPosition(sceneState.variant));
    scene.add(realm);
    realm.add(createGround(accent));
    realm.add(createCastle(accent, sceneState.variant));
    realm.add(createGate());

    const fogBands = createFogBands(sceneState.fogDensity);
    scene.add(fogBands);

    function resize() {
      const { width, height } = hostElement.getBoundingClientRect();
      const safeWidth = Math.max(1, width);
      const safeHeight = Math.max(1, height);
      camera.aspect = safeWidth / safeHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(safeWidth, safeHeight, false);
    }

    resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(hostElement);
    resize();

    const startedAt = performance.now();

    function animate(timestamp = performance.now()) {
      const elapsed = (timestamp - startedAt) / 1000;
      realm.rotation.y = Math.sin(elapsed * 0.22) * 0.05;
      realm.position.y = Math.sin(elapsed * 0.7) * 0.05;
      fogBands.children.forEach((band, index) => {
        band.position.x = Math.sin(elapsed * (0.18 + index * 0.03) + index) * 2.5;
        band.rotation.z = Math.sin(elapsed * 0.1 + index) * 0.08;
      });
      renderer.render(scene, camera);
      frameId = window.requestAnimationFrame(animate);
    }

    animate();

    return () => {
      window.cancelAnimationFrame(frameId);
      resizeObserver?.disconnect();
      hostElement.removeChild(renderer.domElement);
      disposeObject(scene);
      renderer.dispose();
    };
  }, [sceneState]);

  return (
    <section className="life-scene-panel" aria-label="Fantasy life realm">
      <div ref={hostRef} className="life-scene-canvas" data-testid="life-scene" />
      <div className="scene-castle-silhouette" aria-hidden="true">
        <span />
      </div>
      {isFallback ? <div className="scene-fallback" aria-hidden="true" /> : null}
      <div className="scene-overlay">
        <p className="eyebrow">Realm</p>
        <h2>{sceneState.realmName}</h2>
      </div>
    </section>
  );
}

function createCastle(accent: THREE.Color, variant: number): THREE.Group {
  const group = new THREE.Group();
  const stone = new THREE.MeshStandardMaterial({ color: 0x9aa8a2, roughness: 0.72, metalness: 0.05 });
  const shadow = new THREE.MeshStandardMaterial({ color: 0x2a343f, roughness: 0.88 });
  const roof = new THREE.MeshStandardMaterial({ color: accent, roughness: 0.42, metalness: 0.08 });
  const warm = new THREE.MeshStandardMaterial({
    color: 0xf4b942,
    emissive: 0xf4b942,
    emissiveIntensity: 0.55,
  });

  const base = box(2.9, 1.2, 1.2, stone);
  base.position.set(0, 0.9, 0);
  group.add(base);

  const keep = box(1.2, 2.2, 1.15, stone);
  keep.position.set(0, 1.7, 0);
  group.add(keep);

  [-1.75, 1.75].forEach((x) => {
    const tower = cylinder(0.42, 1.9, stone);
    tower.position.set(x, 1.35, 0);
    const cap = cone(0.56, 0.8, roof);
    cap.position.set(x, 2.7, 0);
    group.add(tower, cap);
  });

  const roofPeak = cone(0.82, 1.05, roof);
  roofPeak.position.set(0, 3.05, 0);
  group.add(roofPeak);

  const door = box(0.52, 0.82, 0.08, shadow);
  door.position.set(0, 0.42, 0.63);
  group.add(door);

  [-0.42, 0.42].forEach((x) => {
    const window = box(0.22, 0.28, 0.08, warm);
    window.position.set(x, 1.62, 0.63);
    group.add(window);
  });

  group.rotation.y = [0.18, -0.14, 0.36, -0.32][variant];
  return group;
}

function createGround(accent: THREE.Color): THREE.Group {
  const group = new THREE.Group();
  const ground = new THREE.Mesh(
    new THREE.CylinderGeometry(3.8, 4.5, 0.45, 9),
    new THREE.MeshStandardMaterial({ color: 0x17221e, roughness: 0.9 }),
  );
  ground.position.y = -0.25;
  group.add(ground);

  const river = new THREE.Mesh(
    new THREE.TorusGeometry(2.45, 0.035, 8, 80, Math.PI * 1.35),
    new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.7 }),
  );
  river.rotation.x = Math.PI / 2;
  river.rotation.z = -0.35;
  river.position.y = 0.02;
  group.add(river);

  return group;
}

function createGate(): THREE.Group {
  const group = new THREE.Group();
  const material = new THREE.MeshStandardMaterial({ color: 0x563d33, roughness: 0.8 });
  [-0.55, 0.55].forEach((x) => {
    const post = box(0.16, 0.9, 0.16, material);
    post.position.set(x, 0.48, 1.6);
    group.add(post);
  });
  const beam = box(1.3, 0.16, 0.18, material);
  beam.position.set(0, 0.95, 1.6);
  group.add(beam);
  return group;
}

function createFogBands(density: number): THREE.Group {
  const group = new THREE.Group();
  const material = new THREE.MeshBasicMaterial({
    color: 0x6f8f8a,
    transparent: true,
    opacity: Math.min(0.14, density / 4),
    depthWrite: false,
  });

  for (let index = 0; index < 5; index += 1) {
    const band = new THREE.Mesh(new THREE.PlaneGeometry(7.5 - index * 0.5, 0.38), material.clone());
    band.position.set(0, 0.35 + index * 0.42, 2.3 - index * 0.7);
    band.rotation.x = -0.2;
    group.add(band);
  }

  return group;
}

function teleportPosition(variant: number): THREE.Vector3 {
  const positions = [
    new THREE.Vector3(-0.4, 0, -0.2),
    new THREE.Vector3(0.55, 0, -0.4),
    new THREE.Vector3(-0.15, 0, 0.15),
    new THREE.Vector3(0.25, 0, -0.05),
  ];
  return positions[variant] ?? positions[0];
}

function box(width: number, height: number, depth: number, material: THREE.Material): THREE.Mesh {
  return new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material);
}

function cylinder(radius: number, height: number, material: THREE.Material): THREE.Mesh {
  return new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, height, 18), material);
}

function cone(radius: number, height: number, material: THREE.Material): THREE.Mesh {
  return new THREE.Mesh(new THREE.ConeGeometry(radius, height, 18), material);
}

function disposeObject(object: THREE.Object3D) {
  object.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      child.geometry.dispose();
      const materials = Array.isArray(child.material) ? child.material : [child.material];
      materials.forEach((material) => material.dispose());
    }
  });
}

function isJsdom(): boolean {
  return navigator.userAgent.includes('jsdom');
}
