import * as THREE from 'three';

// Geographic coastline polygons [longitude, latitude] in degrees
// Covers major continents & key islands including Hispaniola (RD), PR, Cuba, UK, Japan, Madagascar, Australia, NZ
const LAND_POLYGONS: Array<{ name: string; coords: [number, number][] }> = [
  {
    name: 'North America',
    coords: [
      [-168, 65], [-162, 70], [-140, 70], [-125, 71], [-110, 72], [-95, 71], [-82, 68],
      [-78, 62], [-65, 60], [-55, 52], [-60, 46], [-67, 45], [-70, 42], [-75, 38],
      [-81, 31], [-80, 25], [-82, 25], [-84, 30], [-90, 29], [-97, 26], [-96, 19],
      [-90, 21], [-87, 21], [-88, 16], [-83, 15], [-83, 10], [-78, 8], [-80, 7],
      [-85, 10], [-92, 14], [-105, 19], [-110, 24], [-114, 31], [-117, 32], [-122, 37],
      [-124, 42], [-124, 48], [-130, 54], [-138, 59], [-152, 60], [-162, 55], [-166, 60],
    ],
  },
  {
    name: 'Greenland',
    coords: [
      [-70, 77], [-55, 82], [-25, 83], [-18, 77], [-22, 70], [-36, 65], [-44, 60],
      [-52, 64], [-55, 70], [-65, 75],
    ],
  },
  {
    name: 'Cuba',
    coords: [[-85, 22], [-80, 23], [-74, 20], [-77, 19.8], [-83, 21.5]],
  },
  {
    name: 'Hispaniola (RD)',
    coords: [[-74.4, 19.9], [-71.5, 19.9], [-68.3, 18.6], [-69.5, 18.2], [-72.5, 18.2], [-74.3, 18.5]],
  },
  {
    name: 'Puerto Rico',
    coords: [[-67.3, 18.5], [-65.6, 18.4], [-65.7, 18.0], [-67.2, 18.0]],
  },
  {
    name: 'South America',
    coords: [
      [-78, 9], [-72, 12], [-62, 10], [-52, 4], [-50, 0], [-42, -3], [-35, -6],
      [-38, -14], [-40, -21], [-48, -26], [-53, -34], [-58, -38], [-65, -43], [-68, -52],
      [-67, -55], [-74, -52], [-74, -42], [-72, -33], [-70, -18], [-77, -12], [-81, -5],
      [-79, 2],
    ],
  },
  {
    name: 'Europe',
    coords: [
      [-9, 37], [-9, 43], [-2, 43], [-5, 48], [2, 51], [8, 54], [9, 57], [5, 60],
      [10, 64], [18, 70], [28, 71], [40, 67], [58, 69], [60, 55], [45, 45], [38, 45],
      [30, 46], [28, 41], [23, 37], [20, 40], [16, 38], [13, 44], [9, 44], [3, 43],
      [-2, 37], [-6, 36],
    ],
  },
  {
    name: 'UK & Ireland',
    coords: [[-6, 50], [-5, 58], [-2, 58], [1.5, 52], [-1, 50.5]],
  },
  {
    name: 'Africa',
    coords: [
      [-17, 15], [-16, 22], [-6, 35], [10, 37], [12, 33], [25, 32], [33, 31],
      [43, 12], [51, 12], [47, 3], [41, -2], [40, -11], [35, -20], [31, -30],
      [20, -35], [15, -26], [12, -16], [12, -6], [9, 4], [2, 6], [-8, 4], [-15, 11],
    ],
  },
  {
    name: 'Madagascar',
    coords: [[49, -12], [50, -18], [47, -25], [44, -24], [45, -16]],
  },
  {
    name: 'Asia',
    coords: [
      [27, 41], [36, 36], [35, 31], [43, 13], [55, 22], [60, 25], [68, 23],
      [73, 15], [77, 8], [82, 16], [90, 22], [96, 16], [103, 2], [104, 10],
      [109, 13], [108, 21], [116, 23], [122, 31], [120, 38], [126, 38], [130, 42],
      [140, 50], [142, 59], [160, 60], [170, 66], [160, 70], [130, 72], [105, 76],
      [85, 74], [65, 70], [58, 68], [55, 52], [45, 43], [38, 42],
    ],
  },
  {
    name: 'Japan',
    coords: [[130, 32], [136, 35], [141, 41], [144, 44], [140, 38], [133, 34]],
  },
  {
    name: 'Indonesia & Borneo',
    coords: [[96, 5], [105, -6], [115, -8], [118, 2], [110, 1], [103, -2]],
  },
  {
    name: 'Australia',
    coords: [
      [114, -22], [122, -17], [131, -12], [136, -12], [142, -11], [146, -18],
      [153, -27], [150, -37], [140, -38], [130, -32], [115, -34], [113, -26],
    ],
  },
  {
    name: 'New Zealand',
    coords: [[172, -35], [178, -38], [171, -44], [167, -46], [170, -40]],
  },
  {
    name: 'Antarctica',
    coords: [
      [-180, -72], [-120, -74], [-60, -65], [-30, -75], [30, -70], [90, -68],
      [150, -72], [180, -72], [180, -89.5], [-180, -89.5],
    ],
  },
];

// Real metropolitan light hubs [lng, lat, intensity]
const CITY_LIGHT_HUBS: Array<[number, number, number]> = [
  [-74.0, 40.7, 1.0],   // NYC
  [-80.2, 25.7, 0.85],  // Miami
  [-87.6, 41.8, 0.85],  // Chicago
  [-118.2, 34.0, 0.95], // Los Angeles
  [-122.4, 37.7, 0.8],  // SF
  [-99.1, 19.4, 0.95],  // Mexico City
  [-69.9, 18.5, 0.95],  // Santo Domingo
  [-66.1, 18.4, 0.8],   // San Juan
  [-82.3, 23.1, 0.7],   // Havana
  [-74.1, 4.7, 0.85],   // Bogota
  [-46.6, -23.5, 1.0],  // Sao Paulo
  [-43.2, -22.9, 0.9],  // Rio
  [-58.4, -34.6, 0.9],  // Buenos Aires
  [-70.6, -33.4, 0.75], // Santiago
  [-0.1, 51.5, 1.0],    // London
  [2.3, 48.8, 0.95],    // Paris
  [-3.7, 40.4, 0.9],    // Madrid
  [12.5, 41.9, 0.85],   // Rome
  [13.4, 52.5, 0.85],   // Berlin
  [37.6, 55.7, 0.9],    // Moscow
  [31.2, 30.0, 0.95],   // Cairo
  [3.4, 6.5, 0.75],     // Lagos
  [28.0, -26.2, 0.8],   // Johannesburg
  [55.3, 25.2, 0.9],    // Dubai
  [72.8, 19.0, 0.95],   // Mumbai
  [77.2, 28.6, 0.95],   // Delhi
  [116.4, 39.9, 1.0],   // Beijing
  [121.4, 31.2, 1.0],   // Shanghai
  [139.7, 35.6, 1.0],   // Tokyo
  [126.9, 37.5, 0.9],   // Seoul
  [103.8, 1.3, 0.85],   // Singapore
  [151.2, -33.8, 0.85], // Sydney
];

function hash2D(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function valueNoise(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2D(ix, iy);
  const b = hash2D(ix + 1, iy);
  const c = hash2D(ix, iy + 1);
  const d = hash2D(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm(x: number, y: number, octaves = 4): number {
  let val = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i++) {
    val += amp * valueNoise(x * freq, y * freq);
    freq *= 2.02;
    amp *= 0.5;
  }
  return val;
}

function lonLatToXY(lon: number, lat: number, width: number, height: number): [number, number] {
  const x = ((lon + 180) / 360) * width;
  const y = ((90 - lat) / 180) * height;
  return [x, y];
}

export interface EarthTextureSet {
  dayMap: THREE.CanvasTexture;
  nightMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  cloudMap: THREE.CanvasTexture;
  dispose: () => void;
}

export function createGoogleEarthTextures(maxAnisotropy = 4): EarthTextureSet {
  const W = 1024;
  const H = 512;

  // 1. Land mask canvas (white = land, black = ocean)
  const maskCanvas = document.createElement('canvas');
  maskCanvas.width = W;
  maskCanvas.height = H;
  const mCtx = maskCanvas.getContext('2d')!;
  mCtx.fillStyle = '#000000';
  mCtx.fillRect(0, 0, W, H);

  mCtx.fillStyle = '#ffffff';
  mCtx.strokeStyle = '#ffffff';
  mCtx.lineJoin = 'round';
  mCtx.lineWidth = 2.5;

  for (const poly of LAND_POLYGONS) {
    mCtx.beginPath();
    poly.coords.forEach(([lon, lat], i) => {
      const [x, y] = lonLatToXY(lon, lat, W, H);
      if (i === 0) mCtx.moveTo(x, y);
      else mCtx.lineTo(x, y);
    });
    mCtx.closePath();
    mCtx.fill();
    mCtx.stroke();
  }

  // Soft coastal shelf blur mask for shallow turquoise reefs
  const shelfCanvas = document.createElement('canvas');
  shelfCanvas.width = W;
  shelfCanvas.height = H;
  const sCtx = shelfCanvas.getContext('2d')!;
  sCtx.filter = 'blur(8px)';
  sCtx.drawImage(maskCanvas, 0, 0);
  sCtx.filter = 'none';

  const maskData = mCtx.getImageData(0, 0, W, H).data;
  const shelfData = sCtx.getImageData(0, 0, W, H).data;

  // 2. Day Satellite Map, Bump Map, Roughness Map
  const dayCanvas = document.createElement('canvas');
  dayCanvas.width = W;
  dayCanvas.height = H;
  const dayCtx = dayCanvas.getContext('2d')!;
  const dayImg = dayCtx.createImageData(W, H);

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = W;
  bumpCanvas.height = H;
  const bumpCtx = bumpCanvas.getContext('2d')!;
  const bumpImg = bumpCtx.createImageData(W, H);

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = W;
  roughCanvas.height = H;
  const roughCtx = roughCanvas.getContext('2d')!;
  const roughImg = roughCtx.createImageData(W, H);

  for (let y = 0; y < H; y++) {
    const lat = 90 - (y / H) * 180;
    const absLat = Math.abs(lat);

    for (let x = 0; x < W; x++) {
      const idx = (y * W + x) * 4;
      const lon = (x / W) * 360 - 180;

      const n1 = fbm(x * 0.025, y * 0.025, 4);
      const n2 = fbm(x * 0.08 + 13.7, y * 0.08 + 7.1, 3);

      // Perturb coastline slightly for realistic organic satellite detail
      const landRaw = maskData[idx] / 255;
      const shelfRaw = shelfData[idx] / 255;
      const isLand = landRaw + (n2 - 0.5) * 0.38 > 0.5;

      let r = 0;
      let g = 0;
      let b = 0;
      let bumpVal = 0;
      let roughVal = 55; // Smooth glossy ocean

      if (!isLand) {
        // Bathymetry + Caribbean/Coastal reefs
        const depthNoise = n1 * 0.6 + n2 * 0.4;
        const shallow = Math.min(1, shelfRaw * 1.35);
        // Deep ocean #051635 -> mid #0a3466 -> shallow reef #117fa8
        r = 5 + shallow * 16 + depthNoise * 8;
        g = 24 + shallow * 95 + depthNoise * 16;
        b = 58 + shallow * 115 + depthNoise * 24;

        // Polar sea ice
        if (absLat > 78 + n1 * 6) {
          r = 215;
          g = 232;
          b = 245;
          roughVal = 175;
        }
        bumpVal = 10;
      } else {
        // Land biomes
        roughVal = 218;
        bumpVal = Math.floor(80 + n1 * 120 + n2 * 55);

        // Arid belts: Sahara / Arabia / Central Asia / SW US / Australia
        const isSaharaArabia = lat > 14 && lat < 34 && lon > -17 && lon < 62;
        const isOutback = lat < -18 && lat > -32 && lon > 116 && lon < 142;
        const isAtacama = lat < -16 && lat > -28 && lon > -72 && lon < -66;
        const isDesert = (isSaharaArabia || isOutback || isAtacama) && n1 > 0.34;

        if (absLat > 68 + (n1 - 0.5) * 10) {
          // Polar ice / Greenland / Antarctica
          r = 232 + n2 * 18;
          g = 240 + n2 * 12;
          b = 248;
        } else if (isDesert) {
          // Desert sand / ochre
          r = 166 + n1 * 48;
          g = 136 + n1 * 38;
          b = 92 + n2 * 24;
        } else if (absLat < 24) {
          // Tropical lush green (Caribbean, Amazon, Congo, SE Asia)
          r = 26 + n1 * 36;
          g = 92 + n1 * 55 + n2 * 22;
          b = 34 + n2 * 22;
        } else {
          // Temperate forests & plains
          r = 44 + n1 * 48;
          g = 88 + n1 * 44;
          b = 42 + n2 * 24;
        }

        // High mountain snow ridge highlights
        if (n1 > 0.72 && absLat > 25) {
          const snow = (n1 - 0.72) * 3.2;
          r = r + (240 - r) * Math.min(1, snow);
          g = g + (244 - g) * Math.min(1, snow);
          b = b + (248 - b) * Math.min(1, snow);
        }
      }

      dayImg.data[idx] = Math.min(255, Math.max(0, r));
      dayImg.data[idx + 1] = Math.min(255, Math.max(0, g));
      dayImg.data[idx + 2] = Math.min(255, Math.max(0, b));
      dayImg.data[idx + 3] = 255;

      bumpImg.data[idx] = bumpVal;
      bumpImg.data[idx + 1] = bumpVal;
      bumpImg.data[idx + 2] = bumpVal;
      bumpImg.data[idx + 3] = 255;

      roughImg.data[idx] = roughVal;
      roughImg.data[idx + 1] = roughVal;
      roughImg.data[idx + 2] = roughVal;
      roughImg.data[idx + 3] = 255;
    }
  }

  dayCtx.putImageData(dayImg, 0, 0);
  bumpCtx.putImageData(bumpImg, 0, 0);
  roughCtx.putImageData(roughImg, 0, 0);

  // Subtle Google Earth graticule grid overlay on day map
  dayCtx.strokeStyle = 'rgba(56, 189, 248, 0.10)';
  dayCtx.lineWidth = 1;
  for (let lon = -150; lon <= 150; lon += 30) {
    const [gx] = lonLatToXY(lon, 0, W, H);
    dayCtx.beginPath();
    dayCtx.moveTo(gx, 0);
    dayCtx.lineTo(gx, H);
    dayCtx.stroke();
  }
  for (let lat = -60; lat <= 60; lat += 30) {
    const [, gy] = lonLatToXY(0, lat, W, H);
    dayCtx.beginPath();
    dayCtx.moveTo(0, gy);
    dayCtx.lineTo(W, gy);
    dayCtx.stroke();
  }

  // 3. Night City Lights Map
  const nightCanvas = document.createElement('canvas');
  nightCanvas.width = W;
  nightCanvas.height = H;
  const nCtx = nightCanvas.getContext('2d')!;
  nCtx.fillStyle = '#000000';
  nCtx.fillRect(0, 0, W, H);

  for (const [lon, lat, intensity] of CITY_LIGHT_HUBS) {
    const [cx, cy] = lonLatToXY(lon, lat, W, H);
    const radius = 14 * intensity;
    const grad = nCtx.createRadialGradient(cx, cy, 0.5, cx, cy, radius);
    grad.addColorStop(0, `rgba(255, 224, 130, ${0.95 * intensity})`);
    grad.addColorStop(0.35, `rgba(255, 168, 45, ${0.55 * intensity})`);
    grad.addColorStop(1, 'rgba(255, 120, 0, 0)');
    nCtx.fillStyle = grad;
    nCtx.beginPath();
    nCtx.arc(cx, cy, radius, 0, Math.PI * 2);
    nCtx.fill();

    // Scattered suburban specks
    for (let s = 0; s < 14; s++) {
      const ang = hash2D(cx + s, cy) * Math.PI * 2;
      const dist = hash2D(cy, cx + s * 3) * radius * 1.4;
      const sx = cx + Math.cos(ang) * dist;
      const sy = cy + Math.sin(ang) * dist;
      nCtx.fillStyle = 'rgba(255, 200, 95, 0.55)';
      nCtx.fillRect(sx, sy, 1.5, 1.5);
    }
  }

  // 4. Live Cloud Layer Texture
  const cloudCanvas = document.createElement('canvas');
  cloudCanvas.width = W;
  cloudCanvas.height = H;
  const cCtx = cloudCanvas.getContext('2d')!;
  const cImg = cCtx.createImageData(W, H);

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const idx = (y * W + x) * 4;
      const swirl = fbm(x * 0.015, y * 0.028, 4);
      const fine = fbm(x * 0.05 + 42, y * 0.06 + 19, 3);
      const density = swirl * 0.72 + fine * 0.28;
      const alpha = density > 0.53 ? Math.min(220, (density - 0.53) * 680) : 0;
      cImg.data[idx] = 248;
      cImg.data[idx + 1] = 251;
      cImg.data[idx + 2] = 255;
      cImg.data[idx + 3] = Math.floor(alpha);
    }
  }
  cCtx.putImageData(cImg, 0, 0);

  const dayMap = new THREE.CanvasTexture(dayCanvas);
  dayMap.colorSpace = THREE.SRGBColorSpace;
  dayMap.anisotropy = maxAnisotropy;
  dayMap.wrapS = THREE.RepeatWrapping;

  const nightMap = new THREE.CanvasTexture(nightCanvas);
  nightMap.colorSpace = THREE.SRGBColorSpace;
  nightMap.anisotropy = maxAnisotropy;
  nightMap.wrapS = THREE.RepeatWrapping;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = maxAnisotropy;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.anisotropy = maxAnisotropy;

  const cloudMap = new THREE.CanvasTexture(cloudCanvas);
  cloudMap.colorSpace = THREE.SRGBColorSpace;
  cloudMap.anisotropy = maxAnisotropy;
  cloudMap.wrapS = THREE.RepeatWrapping;

  return {
    dayMap,
    nightMap,
    roughnessMap,
    bumpMap,
    cloudMap,
    dispose: () => {
      dayMap.dispose();
      nightMap.dispose();
      roughnessMap.dispose();
      bumpMap.dispose();
      cloudMap.dispose();
    },
  };
}
