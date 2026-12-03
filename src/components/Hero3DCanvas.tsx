import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

interface Hero3DCanvasProps {
  isPlaying?: boolean;
}

export const Hero3DCanvas: React.FC<Hero3DCanvasProps> = ({ isPlaying = false }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const isPlayingRef = useRef<boolean>(isPlaying);
  isPlayingRef.current = isPlaying;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const gl = document.createElement('canvas').getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return false;
      }
    })();

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 520;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 100);
    camera.position.set(0, 0.2, 6.8);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    // Environment reflection for metallic/iridescent 4D surfaces
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const keyLight = new THREE.DirectionalLight(0xffeedd, 2.2);
    keyLight.position.set(5, 6, 6);
    scene.add(keyLight);

    const hemiLight = new THREE.HemisphereLight(0x38bdf8, 0x0a0514, 0.9);
    scene.add(hemiLight);

    // 4D Tesseract (Hypercube projection in 3D space)
    const hyperGroup = new THREE.Group();
    hyperGroup.position.set(1.6, 0, -0.4);

    // 16 vertices of a 4D hypercube (+-1, +-1, +-1, +-1)
    const vertices4D: Array<[number, number, number, number]> = [];
    for (let i = 0; i < 16; i++) {
      vertices4D.push([
        i & 1 ? 1 : -1,
        i & 2 ? 1 : -1,
        i & 4 ? 1 : -1,
        i & 8 ? 1 : -1,
      ]);
    }
    // 32 edges of the 4D hypercube (pairs differing by 1 bit)
    const edges4D: Array<[number, number]> = [];
    for (let i = 0; i < 16; i++) {
      for (let j = i + 1; j < 16; j++) {
        const diff = i ^ j;
        if (diff && (diff & (diff - 1)) === 0) {
          edges4D.push([i, j]);
        }
      }
    }

    const edgePositions = new Float32Array(edges4D.length * 2 * 3);
    const edgeGeo = new THREE.BufferGeometry();
    edgeGeo.setAttribute('position', new THREE.BufferAttribute(edgePositions, 3));
    const edgeMat = new THREE.LineBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.65,
    });
    const tesseractLines = new THREE.LineSegments(edgeGeo, edgeMat);
    hyperGroup.add(tesseractLines);

    // Inner metallic reflective core inside the 4D hypercube
    const coreGeo = new THREE.IcosahedronGeometry(0.65, 2);
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: 0xff4d5a,
      metalness: 0.85,
      roughness: 0.14,
      iridescence: 0.95,
      clearcoat: 1.0,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    hyperGroup.add(coreMesh);

    // Outer orbital ring
    const torusGeo = new THREE.TorusGeometry(2.05, 0.025, 16, 96);
    const torusMat = new THREE.MeshStandardMaterial({
      color: 0xffb703,
      metalness: 0.92,
      roughness: 0.18,
    });
    const ring1 = new THREE.Mesh(torusGeo, torusMat);
    ring1.rotation.x = Math.PI / 3;
    hyperGroup.add(ring1);

    const ring2 = new THREE.Mesh(torusGeo, torusMat);
    ring2.rotation.y = Math.PI / 3;
    ring2.scale.setScalar(0.84);
    hyperGroup.add(ring2);

    scene.add(hyperGroup);

    // 4D Temporal Particle Wave Field
    const cols = isSoftwareGl ? 24 : 36;
    const rows = isSoftwareGl ? 14 : 20;
    const waveCount = cols * rows;
    const wavePos = new Float32Array(waveCount * 3);
    const waveColors = new Float32Array(waveCount * 3);

    for (let ix = 0; ix < cols; ix++) {
      for (let iz = 0; iz < rows; iz++) {
        const idx = (ix * rows + iz) * 3;
        wavePos[idx] = (ix - cols / 2) * 0.42;
        wavePos[idx + 1] = -2.2;
        wavePos[idx + 2] = (iz - rows / 2) * 0.42 - 1.5;

        const t = ix / cols;
        waveColors[idx] = 0.22 + t * 0.78;
        waveColors[idx + 1] = 0.45 + (1 - t) * 0.35;
        waveColors[idx + 2] = 0.95 - t * 0.45;
      }
    }

    const waveGeo = new THREE.BufferGeometry();
    waveGeo.setAttribute('position', new THREE.BufferAttribute(wavePos, 3));
    waveGeo.setAttribute('color', new THREE.BufferAttribute(waveColors, 3));
    const waveMat = new THREE.PointsMaterial({
      size: 0.048,
      vertexColors: true,
      transparent: true,
      opacity: 0.65,
    });
    const wavePoints = new THREE.Points(waveGeo, waveMat);
    scene.add(wavePoints);

    // Pointer tracking
    let targetX = 0;
    let targetY = 0;
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      targetX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      targetY = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    };
    window.addEventListener('pointermove', onPointerMove);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 520;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    window.addEventListener('resize', onResize);

    // Pre-allocated projected vertices array
    const projected: Array<[number, number, number]> = new Array(16).fill(null).map(() => [0, 0, 0]);
    const clock = new THREE.Clock();
    let frameId = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      const elapsed = clock.getElapsedTime();
      const playing = isPlayingRef.current;
      const speedMult = playing ? 1.55 : 0.8;

      // Rotate 4D Hypercube in XW and YW planes, then stereographically project 4D -> 3D
      const a = elapsed * 0.55 * speedMult;
      const b = elapsed * 0.37 * speedMult;
      const cosA = Math.cos(a);
      const sinA = Math.sin(a);
      const cosB = Math.cos(b);
      const sinB = Math.sin(b);

      for (let i = 0; i < 16; i++) {
        const [vx, vy, vz, vw] = vertices4D[i];
        // XW rotation
        const x1 = vx * cosA - vw * sinA;
        const w1 = vx * sinA + vw * cosA;
        // YW rotation
        const y2 = vy * cosB - w1 * sinB;
        const w2 = vy * sinB + w1 * cosB;
        // 4D -> 3D perspective projection
        const dist4D = 3.1;
        const scale = 1.65 / (dist4D - w2);
        projected[i][0] = x1 * scale;
        projected[i][1] = y2 * scale;
        projected[i][2] = vz * scale;
      }

      const posAttr = edgeGeo.attributes.position as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      for (let e = 0; e < edges4D.length; e++) {
        const [i0, i1] = edges4D[e];
        const base = e * 6;
        arr[base] = projected[i0][0];
        arr[base + 1] = projected[i0][1];
        arr[base + 2] = projected[i0][2];
        arr[base + 3] = projected[i1][0];
        arr[base + 4] = projected[i1][1];
        arr[base + 5] = projected[i1][2];
      }
      posAttr.needsUpdate = true;

      // Animate acoustic 4D floor wave
      const wAttr = waveGeo.attributes.position as THREE.BufferAttribute;
      const wArr = wAttr.array as Float32Array;
      const amp = playing ? 0.34 : 0.16;
      for (let i = 0; i < waveCount; i++) {
        const wx = wArr[i * 3];
        const wz = wArr[i * 3 + 2];
        wArr[i * 3 + 1] =
          -2.15 + Math.sin(wx * 0.7 + elapsed * 2.1 * speedMult) * Math.cos(wz * 0.7 + elapsed * 1.6) * amp;
      }
      wAttr.needsUpdate = true;

      hyperGroup.rotation.y = elapsed * 0.25 + targetX * 0.35;
      hyperGroup.rotation.x = targetY * 0.25;
      coreMesh.rotation.y = -elapsed * 0.5;
      ring1.rotation.z = elapsed * 0.45;
      ring2.rotation.x = elapsed * 0.35;

      const coreScale = playing ? 1 + Math.sin(elapsed * 6) * 0.08 : 1;
      coreMesh.scale.setScalar(coreScale);

      camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX * 0.5, 0.05);
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, 0.2 + targetY * 0.35, 0.05);
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      envTex.dispose();
      edgeGeo.dispose();
      edgeMat.dispose();
      coreGeo.dispose();
      coreMat.dispose();
      torusGeo.dispose();
      torusMat.dispose();
      waveGeo.dispose();
      waveMat.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="absolute inset-0 pointer-events-none z-0 opacity-85 overflow-hidden"
      aria-hidden="true"
    />
  );
};
