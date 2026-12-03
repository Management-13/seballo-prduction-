import React, { useState, useEffect, useRef, useMemo } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  Globe2,
  Search,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  MessageCircle,
  Cloud,
  Sun,
  Moon,
  Pause,
  Play,
  Compass,
} from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';
import { formatWhatsAppLink } from '../utils/urlSafety';
import { createGoogleEarthTextures } from '../utils/earthTextures';
import type { GlobeLocation } from '../types';

const EARTH_RADIUS = 1.8;

function latLngToVector3(lat: number, lng: number, radius: number, out = new THREE.Vector3()): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  out.x = -(radius * Math.sin(phi) * Math.cos(theta));
  out.z = radius * Math.sin(phi) * Math.sin(theta);
  out.y = radius * Math.cos(phi);
  return out;
}

function getRealTimeSunDirection(out = new THREE.Vector3()): THREE.Vector3 {
  const now = new Date();
  const utcHours = now.getUTCHours() + now.getUTCMinutes() / 60 + now.getUTCSeconds() / 3600;
  // Subsolar longitude: 0° at 12:00 UTC, moves -15° per hour
  const sunLng = (12 - utcHours) * 15;
  // Approximate solar declination by day of year
  const start = new Date(Date.UTC(now.getUTCFullYear(), 0, 0));
  const dayOfYear = Math.floor((now.getTime() - start.getTime()) / 86400000);
  const sunLat = -23.44 * Math.cos((2 * Math.PI / 365) * (dayOfYear + 10));
  return latLngToVector3(sunLat, sunLng, 12, out);
}

export const WorldSphere3D: React.FC = () => {
  const { siteData } = useSiteContent();
  const locations = siteData.globeLocations;

  const mountRef = useRef<HTMLDivElement>(null);
  const [searchVal, setSearchVal] = useState<string>('');
  const [selectedLoc, setSelectedLoc] = useState<GlobeLocation>(
    locations[0] || {
      id: 'loc-do',
      name: 'República Dominicana (Sede Central)',
      code: 'DO',
      lat: 18.4907,
      lng: -69.9389,
      desc: 'Sede central de transmisiones 24/7.',
      isHub: true,
    }
  );

  const [viewMode, setViewMode] = useState<'live' | 'day' | 'night'>('live');
  const [showClouds, setShowClouds] = useState<boolean>(true);
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [altitudeKm, setAltitudeKm] = useState<number>(12400);
  const [utcNow, setUtcNow] = useState<string>('');

  // Keep selectedLoc synced if admin updates locations
  useEffect(() => {
    const match = locations.find((l) => l.id === selectedLoc.id);
    if (match) {
      setSelectedLoc(match);
    } else if (locations.length > 0) {
      setSelectedLoc(locations[0]);
    }
  }, [locations, selectedLoc.id]);

  // Live UTC clock for Google Earth HUD
  useEffect(() => {
    const updateClock = () => {
      const d = new Date();
      setUtcNow(
        d.toISOString().replace('T', ' ').slice(0, 19) + ' UTC'
      );
    };
    updateClock();
    const timer = setInterval(updateClock, 1000);
    return () => clearInterval(timer);
  }, []);

  // Refs shared with Three.js loop
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const flyTargetPosRef = useRef<THREE.Vector3 | null>(null);
  const autoRotateRef = useRef<boolean>(autoRotate);
  const showCloudsRef = useRef<boolean>(showClouds);
  const viewModeRef = useRef<'live' | 'day' | 'night'>(viewMode);
  const selectedIdRef = useRef<string>(selectedLoc.id);
  const locationsRef = useRef<GlobeLocation[]>(locations);

  autoRotateRef.current = autoRotate;
  showCloudsRef.current = showClouds;
  viewModeRef.current = viewMode;
  selectedIdRef.current = selectedLoc.id;
  locationsRef.current = locations;

  // Trigger smooth Fly-To when selecting a location
  const flyToLocation = (loc: GlobeLocation) => {
    setSelectedLoc(loc);
    setAutoRotate(false);
    const cam = cameraRef.current;
    const dist = cam ? THREE.MathUtils.clamp(cam.position.length(), 2.8, 4.4) : 3.6;
    const targetVec = latLngToVector3(loc.lat, loc.lng, dist);
    flyTargetPosRef.current = targetVec;
  };

  // Re-initialize Three.js scene when locations list changes
  const locationSignature = useMemo(
    () => locations.map((l) => `${l.id}:${l.lat}:${l.lng}:${l.isHub ? 1 : 0}`).join('|'),
    [locations]
  );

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

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 520;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 150);
    // Start centered on the Caribbean / Dominican Republic
    const initPos = latLngToVector3(18.5, -69.9, 4.35);
    camera.position.copy(initPos);
    cameraRef.current = camera;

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
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    // Studio reflection map for ocean specular glints
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    pmrem.dispose();

    // OrbitControls (Google Earth feel)
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 2.25;
    controls.maxDistance = 8.0;
    controls.rotateSpeed = 0.55;
    controls.zoomSpeed = 0.8;
    controlsRef.current = controls;

    controls.addEventListener('start', () => {
      flyTargetPosRef.current = null;
      setAutoRotate(false);
    });

    // Starfield background
    const starCount = isSoftwareGl ? 450 : 1200;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 28 + Math.random() * 45;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      starPos[i * 3 + 2] = r * Math.cos(phi);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xdbeafe,
      size: 0.09,
      transparent: true,
      opacity: 0.75,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // Real-time Solar Lighting + Cool Space Fill
    const sunLight = new THREE.DirectionalLight(0xfff7e6, 2.7);
    const sunPos = getRealTimeSunDirection();
    sunLight.position.copy(sunPos);
    scene.add(sunLight);

    const ambientFill = new THREE.HemisphereLight(0x60a5fa, 0x091124, 0.55);
    scene.add(ambientFill);

    // High-Res Google Earth Satellite Textures
    const maxAniso = isSoftwareGl ? 1 : renderer.capabilities.getMaxAnisotropy();
    const earthTex = createGoogleEarthTextures(maxAniso);

    // Earth Surface Mesh
    const earthGeo = new THREE.SphereGeometry(EARTH_RADIUS, 72, 72);
    const earthMat = new THREE.MeshStandardMaterial({
      map: earthTex.dayMap,
      bumpMap: earthTex.bumpMap,
      bumpScale: 0.035,
      roughnessMap: earthTex.roughnessMap,
      roughness: 0.9,
      metalness: 0.08,
      emissiveMap: earthTex.nightMap,
      emissive: new THREE.Color(0xffb84d),
      emissiveIntensity: 0.75,
    });
    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    scene.add(earthMesh);

    // Live Cloud Sphere
    const cloudGeo = new THREE.SphereGeometry(EARTH_RADIUS * 1.016, 64, 64);
    const cloudMat = new THREE.MeshStandardMaterial({
      map: earthTex.cloudMap,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      roughness: 1,
    });
    const cloudMesh = new THREE.Mesh(cloudGeo, cloudMat);
    scene.add(cloudMesh);

    // Atmospheric Fresnel Blue Scattering Shell
    const atmoGeo = new THREE.SphereGeometry(EARTH_RADIUS * 1.09, 64, 64);
    const atmoMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vWorldPos;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        varying vec3 vWorldPos;
        void main() {
          vec3 viewDir = normalize(cameraPosition - vWorldPos);
          float intensity = pow(0.66 - dot(vNormal, -viewDir), 3.4);
          gl_FragColor = vec4(0.22, 0.72, 1.0, 1.0) * clamp(intensity, 0.0, 1.0) * 0.85;
        }
      `,
    });
    const atmoMesh = new THREE.Mesh(atmoGeo, atmoMat);
    scene.add(atmoMesh);

    // Location Pins + Connecting Signal Arcs from Hub
    const interactivePins: THREE.Mesh[] = [];
    const pinRingPairs: Array<{ id: string; ring: THREE.Mesh; pin: THREE.Mesh }> = [];
    const pinGeo = new THREE.SphereGeometry(0.036, 16, 16);
    const ringGeo = new THREE.RingGeometry(0.052, 0.072, 32);

    const hub = locations.find((l) => l.isHub) || locations[0];
    const hubVec = hub ? latLngToVector3(hub.lat, hub.lng, EARTH_RADIUS + 0.015) : null;

    locations.forEach((loc) => {
      const pos = latLngToVector3(loc.lat, loc.lng, EARTH_RADIUS + 0.018);
      const pinMat = new THREE.MeshBasicMaterial({
        color: loc.isHub ? 0xffb703 : 0xff4d5a,
      });
      const pin = new THREE.Mesh(pinGeo, pinMat);
      pin.position.copy(pos);
      pin.userData = { locationId: loc.id };
      scene.add(pin);
      interactivePins.push(pin);

      // Surface normal-aligned beacon ring
      const ringMat = new THREE.MeshBasicMaterial({
        color: loc.isHub ? 0xffb703 : 0x38bdf8,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.copy(pos);
      ring.lookAt(pos.clone().multiplyScalar(2));
      scene.add(ring);
      pinRingPairs.push({ id: loc.id, ring, pin });

      // Great-circle transmission arc from hub
      if (hubVec && loc.id !== hub?.id) {
        const mid = new THREE.Vector3().addVectors(hubVec, pos).multiplyScalar(0.5);
        const arcHeight = EARTH_RADIUS + 0.25 + hubVec.distanceTo(pos) * 0.22;
        mid.normalize().multiplyScalar(arcHeight);
        const curve = new THREE.QuadraticBezierCurve3(hubVec, mid, pos);
        const arcPts = curve.getPoints(36);
        const arcGeo = new THREE.BufferGeometry().setFromPoints(arcPts);
        const arcMat = new THREE.LineBasicMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: 0.55,
        });
        scene.add(new THREE.Line(arcGeo, arcMat));
      }
    });

    // Multi-part Orbiting Satellites (3-part composite Group)
    const createSatellite = (colorHex: number) => {
      const satGroup = new THREE.Group();
      const bodyMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.2 });
      const panelMat = new THREE.MeshStandardMaterial({ color: colorHex, metalness: 0.6, roughness: 0.25 });
      const dishMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.9, roughness: 0.15 });

      const body = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 0.05), bodyMat);
      const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.005, 0.045), panelMat);
      wingL.position.x = -0.1;
      const wingR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.005, 0.045), panelMat);
      wingR.position.x = 0.1;
      const dish = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.025, 12), dishMat);
      dish.position.y = -0.03;

      satGroup.add(body, wingL, wingR, dish);
      return satGroup;
    };

    const sat1 = createSatellite(0x2563eb);
    const sat2 = createSatellite(0x0ea5e9);
    scene.add(sat1, sat2);

    // Raycaster for clicking pins directly on the 3D globe
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      const dx = e.clientX - pointerDownPos.x;
      const dy = e.clientY - pointerDownPos.y;
      if (Math.hypot(dx, dy) > 6) return; // Ignore drags

      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(interactivePins, false);
      if (hits.length > 0) {
        const locId = hits[0].object.userData.locationId as string;
        const found = locationsRef.current.find((l) => l.id === locId);
        if (found) {
          flyToLocation(found);
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    // Animation loop
    let frameId = 0;
    const clock = new THREE.Clock();
    const _targetCam = new THREE.Vector3();
    let lastAltUpdate = 0;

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
      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();

      // Update view mode lighting smoothly
      const mode = viewModeRef.current;
      if (mode === 'day') {
        ambientFill.intensity = 1.6;
        sunLight.intensity = 2.0;
        earthMat.emissiveIntensity = 0.08;
      } else if (mode === 'night') {
        ambientFill.intensity = 0.22;
        sunLight.intensity = 0.45;
        earthMat.emissiveIntensity = 1.9;
      } else {
        ambientFill.intensity = 0.55;
        sunLight.intensity = 2.7;
        earthMat.emissiveIntensity = 0.85;
      }

      // Live cloud drift
      cloudMesh.visible = showCloudsRef.current;
      cloudMesh.rotation.y += delta * 0.018;

      // Orbiting satellites
      sat1.position.set(
        Math.cos(elapsed * 0.38) * 2.22,
        Math.sin(elapsed * 0.38) * 0.95,
        Math.sin(elapsed * 0.38) * 2.22
      );
      sat1.lookAt(0, 0, 0);

      sat2.position.set(
        Math.sin(elapsed * 0.27 + 2.1) * 2.38,
        Math.cos(elapsed * 0.27 + 2.1) * 1.45,
        Math.cos(elapsed * 0.27 + 2.1) * 2.15
      );
      sat2.lookAt(0, 0, 0);

      // Selected beacon pulse scale
      pinRingPairs.forEach((pair) => {
        const isSel = pair.id === selectedIdRef.current;
        const s = isSel ? 1.35 + Math.sin(elapsed * 4) * 0.25 : 1.0;
        pair.ring.scale.set(s, s, 1);
        pair.pin.scale.setScalar(isSel ? 1.35 : 1.0);
      });

      // Smooth Fly-To camera transition OR gentle auto-orbit
      if (flyTargetPosRef.current) {
        _targetCam.copy(flyTargetPosRef.current);
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetCam.x, 4.5, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetCam.y, 4.5, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetCam.z, 4.5, delta);
        if (camera.position.distanceTo(_targetCam) < 0.03) {
          flyTargetPosRef.current = null;
        }
      } else if (autoRotateRef.current) {
        controls.autoRotate = !isSoftwareGl;
        controls.autoRotateSpeed = 0.7;
        if (isSoftwareGl) {
          camera.position.applyAxisAngle(THREE.Object3D.DEFAULT_UP, delta * 0.14);
        }
      } else {
        controls.autoRotate = false;
      }

      controls.update();

      // Update live orbital altitude HUD every 250ms
      if (elapsed - lastAltUpdate > 0.25) {
        lastAltUpdate = elapsed;
        const distFromSurface = Math.max(0.2, camera.position.length() - EARTH_RADIUS);
        setAltitudeKm(Math.round(distFromSurface * 4850));
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 520;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      earthTex.dispose();
      envTexture.dispose();
      earthGeo.dispose();
      earthMat.dispose();
      cloudGeo.dispose();
      cloudMat.dispose();
      atmoGeo.dispose();
      atmoMat.dispose();
      starGeo.dispose();
      starMat.dispose();
      pinGeo.dispose();
      ringGeo.dispose();
      renderer.dispose();
    };
  }, [locationSignature]);

  const handleZoom = (factor: number) => {
    const cam = cameraRef.current;
    if (!cam) return;
    flyTargetPosRef.current = null;
    const len = cam.position.length();
    const nextLen = THREE.MathUtils.clamp(len * factor, 2.25, 8.0);
    cam.position.setLength(nextLen);
  };

  const handleResetView = () => {
    const hub = locations.find((l) => l.isHub) || locations[0];
    if (hub) {
      setSelectedLoc(hub);
      flyTargetPosRef.current = latLngToVector3(hub.lat, hub.lng, 4.35);
      setAutoRotate(true);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchVal.trim()) return;
    const q = searchVal.toLowerCase().trim();
    const found = locations.find(
      (l) => l.name.toLowerCase().includes(q) || l.code.toLowerCase() === q
    );
    if (found) {
      flyToLocation(found);
    }
  };

  const whatsappCountryUrl = formatWhatsAppLink(
    siteData.contact.radioPhone,
    `Hola Seballo Productions, me comunico desde ${selectedLoc.name} para información de la emisora y servicios.`
  );

  return (
    <section id="mundo" className="w-full space-y-5">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 pb-3 border-b border-white/10">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-sky-400 mb-1">
            <Globe2 className="w-4 h-4" />
            <span>GOOGLE EARTH ORBITAL EN VIVO</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white font-['Unbounded',sans-serif]">
            Globo Terráqueo 4D En Tiempo Real
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
            Iluminación solar según la hora UTC actual, nubosidad en movimiento, luces nocturnas y cobertura mundial de Seballo Productions.
          </p>
        </div>

        {/* Live Telemetry Readout */}
        <div className="flex items-center gap-3 text-[11px] font-mono text-slate-300 bg-slate-900/90 border border-sky-400/25 px-3.5 py-2 rounded-2xl">
          <span>ALT: <b className="text-sky-400 tabular-nums">{altitudeKm.toLocaleString()} km</b></span>
          <span className="text-slate-600">|</span>
          <span className="hidden sm:inline tabular-nums">{utcNow}</span>
        </div>
      </div>

      {/* Main Google Earth Viewport */}
      <div className="w-full min-h-[540px] sm:min-h-[600px] rounded-3xl overflow-hidden border border-sky-400/25 bg-[radial-gradient(circle_at_50%_45%,#0b1a36_0%,#030814_70%,#010308_100%)] relative shadow-[0_25px_70px_rgba(0,0,0,0.7)] flex flex-col justify-between p-4 sm:p-6">
        
        {/* Interactive Three.js WebGL Mount */}
        <div
          ref={mountRef}
          className="absolute inset-0 z-0 cursor-grab active:cursor-grabbing"
          aria-label="Globo terráqueo interactivo estilo Google Earth en vivo"
        />

        {/* Top Bar: Search + Quick Location Chips */}
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-3 pointer-events-none">
          <form
            onSubmit={handleSearch}
            className="pointer-events-auto flex items-center gap-2 bg-slate-950/90 border border-white/20 rounded-full px-3.5 py-1.5 shadow-xl max-w-sm w-full"
          >
            <Search className="w-4 h-4 text-sky-400 shrink-0" />
            <input
              type="text"
              value={searchVal}
              onChange={(e) => setSearchVal(e.target.value)}
              placeholder="Volar a país o ciudad (ej: RD, Madrid, NY)..."
              className="bg-transparent text-xs text-white placeholder-slate-400 outline-none w-full"
            />
            <button type="submit" className="text-xs font-bold text-sky-400 hover:text-white px-2 py-0.5 shrink-0">
              Volar
            </button>
          </form>

          {/* Country / City Fly-To Buttons */}
          <div className="pointer-events-auto flex flex-wrap items-center gap-1.5">
            {locations.map((loc) => (
              <button
                key={loc.id}
                type="button"
                onClick={() => flyToLocation(loc)}
                className={`text-[11px] font-bold px-3 py-1.5 rounded-full transition-all whitespace-nowrap shrink-0 ${
                  selectedLoc.id === loc.id
                    ? 'bg-rose-600 text-white shadow-lg shadow-rose-600/35'
                    : 'bg-slate-950/85 text-slate-300 hover:text-white border border-white/15'
                }`}
              >
                {loc.isHub ? '★ ' : ''}{loc.name.split('(')[0].trim()}
              </button>
            ))}
          </div>
        </div>

        {/* Bottom Row: Selected Location Card (Left) + Google Earth Orbital Controls (Right) */}
        <div className="relative z-10 flex flex-col md:flex-row items-stretch md:items-end justify-between gap-4 mt-auto pointer-events-none">
          
          {/* Selected Place Telemetry Card */}
          <div className="pointer-events-auto max-w-md bg-slate-950/90 border border-sky-400/30 rounded-2xl p-5 shadow-2xl space-y-3">
            <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
              <span className="font-bold text-amber-400 uppercase tracking-wider">
                {selectedLoc.isHub ? '★ SEDE CENTRAL EN VIVO' : 'COBERTURA SATELITAL'}
              </span>
              <span className="text-sky-300 tabular-nums">
                {selectedLoc.lat.toFixed(2)}°, {selectedLoc.lng.toFixed(2)}°
              </span>
            </div>

            <h3 className="text-base sm:text-lg font-bold text-white font-['Unbounded',sans-serif]">
              {selectedLoc.name}
            </h3>

            <p className="text-xs text-slate-300 leading-relaxed">
              {selectedLoc.desc}
            </p>

            <a
              href={whatsappCountryUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-2.5 px-4 rounded-xl shadow-md transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Conectar por WhatsApp ({siteData.contact.radioPhoneDisplay})</span>
            </a>
          </div>

          {/* Right Google Earth Style Toolbar */}
          <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 bg-slate-950/90 border border-white/15 p-2 rounded-2xl shadow-2xl self-start md:self-end">
            {/* Day / Live / Night switcher */}
            <button
              type="button"
              onClick={() => setViewMode('live')}
              className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1 transition-colors ${
                viewMode === 'live' ? 'bg-sky-600 text-white' : 'text-slate-300 hover:bg-white/10'
              }`}
              title="Iluminación solar real UTC"
            >
              <Compass className="w-3.5 h-3.5" />
              <span>En Vivo</span>
            </button>

            <button
              type="button"
              onClick={() => setViewMode('day')}
              className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1 transition-colors ${
                viewMode === 'day' ? 'bg-amber-500 text-slate-950' : 'text-slate-300 hover:bg-white/10'
              }`}
              title="Satélite diurno"
            >
              <Sun className="w-3.5 h-3.5" />
              <span>Día</span>
            </button>

            <button
              type="button"
              onClick={() => setViewMode('night')}
              className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1 transition-colors ${
                viewMode === 'night' ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:bg-white/10'
              }`}
              title="Luces de ciudades nocturnas"
            >
              <Moon className="w-3.5 h-3.5" />
              <span>Noche</span>
            </button>

            <div className="w-px h-5 bg-white/15 mx-0.5" />

            <button
              type="button"
              onClick={() => setShowClouds(!showClouds)}
              className={`p-1.5 rounded-xl text-xs transition-colors ${
                showClouds ? 'bg-white/15 text-sky-300' : 'text-slate-400 hover:text-white'
              }`}
              title="Mostrar u ocultar nubes en vivo"
              aria-label="Alternar nubes"
            >
              <Cloud className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setAutoRotate(!autoRotate)}
              className={`p-1.5 rounded-xl text-xs transition-colors ${
                autoRotate ? 'bg-white/15 text-emerald-300' : 'text-slate-400 hover:text-white'
              }`}
              title={autoRotate ? 'Pausar rotación orbital' : 'Reanudar rotación orbital'}
              aria-label="Alternar rotación orbital"
            >
              {autoRotate ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>

            <div className="w-px h-5 bg-white/15 mx-0.5" />

            <button
              type="button"
              onClick={() => handleZoom(0.82)}
              className="p-1.5 rounded-xl text-slate-300 hover:text-white hover:bg-white/10"
              title="Acercar"
              aria-label="Acercar globo"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => handleZoom(1.2)}
              className="p-1.5 rounded-xl text-slate-300 hover:text-white hover:bg-white/10"
              title="Alejar"
              aria-label="Alejar globo"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleResetView}
              className="p-1.5 rounded-xl text-slate-300 hover:text-white hover:bg-white/10"
              title="Centrar en República Dominicana"
              aria-label="Restablecer vista del globo"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

        </div>
      </div>
    </section>
  );
};
