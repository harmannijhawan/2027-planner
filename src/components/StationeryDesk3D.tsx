import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { CoverId } from '../types/planner';
import { RotateCcw, Sun, Sunset, Moon, ChevronDown, ChevronUp } from 'lucide-react';

interface StationeryDesk3DProps {
  coverId: CoverId;
  onChangeCover?: (cover: CoverId) => void;
}

const COVER_PALETTES: Record<CoverId, { color: number; accent: number; ribbon: number; label: string }> = {
  linen: { color: 0xddd0bb, accent: 0x9e763a, ribbon: 0xc28588, label: 'Linen' },
  sakura: { color: 0xe6c7cf, accent: 0x9e6953, ribbon: 0xc07186, label: 'Sakura' },
  meadow: { color: 0xc7d6c3, accent: 0x8f7440, ribbon: 0x76947a, label: 'Sage' },
  lavender: { color: 0xcbc2de, accent: 0x8d7644, ribbon: 0x7e6ba3, label: 'Wisteria' },
  midnight: { color: 0x3b363d, accent: 0xd7ba81, ribbon: 0xb89a97, label: 'Ink' },
};

type LightingMode = 'morning' | 'golden' | 'evening';

const LIGHTING_PRESETS: Record<
  LightingMode,
  {
    bg: number;
    fog: number;
    keyColor: number;
    keyIntensity: number;
    hemiSky: number;
    hemiGround: number;
    hemiIntensity: number;
    rimColor: number;
    rimIntensity: number;
    deskColor: number;
  }
> = {
  morning: {
    bg: 0xe9dfd2,
    fog: 0xe9dfd2,
    keyColor: 0xfff0d6,
    keyIntensity: 1.65,
    hemiSky: 0xd3e1f0,
    hemiGround: 0xa4907c,
    hemiIntensity: 0.48,
    rimColor: 0xf2d9d4,
    rimIntensity: 0.42,
    deskColor: 0xc9b49c,
  },
  golden: {
    bg: 0xe6d6c2,
    fog: 0xe6d6c2,
    keyColor: 0xffca8a,
    keyIntensity: 1.85,
    hemiSky: 0xe0d1bd,
    hemiGround: 0x9c7f62,
    hemiIntensity: 0.42,
    rimColor: 0xebb99b,
    rimIntensity: 0.5,
    deskColor: 0xc2a98d,
  },
  evening: {
    bg: 0xd4d0df,
    fog: 0xd4d0df,
    keyColor: 0xe8d4b8,
    keyIntensity: 1.15,
    hemiSky: 0x9ca7c9,
    hemiGround: 0x706573,
    hemiIntensity: 0.46,
    rimColor: 0xb8add8,
    rimIntensity: 0.6,
    deskColor: 0xb2a8b6,
  },
};

function createLinenTexture(baseHex: string, goldHex: string): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  // Subtle woven linen fibers
  for (let y = 0; y < size; y += 3) {
    ctx.fillStyle = y % 6 === 0 ? 'rgba(80,62,48,0.032)' : 'rgba(255,255,255,0.04)';
    ctx.fillRect(0, y, size, 1);
  }
  for (let x = 0; x < size; x += 4) {
    ctx.fillStyle = x % 8 === 0 ? 'rgba(80,62,48,0.025)' : 'rgba(255,255,255,0.035)';
    ctx.fillRect(x, 0, 1, size);
  }

  // Embossed delicate frame & 2027 editorial title
  ctx.strokeStyle = goldHex;
  ctx.globalAlpha = 0.75;
  ctx.lineWidth = 3;
  ctx.strokeRect(48, 48, size - 96, size - 96);

  ctx.globalAlpha = 0.96;
  ctx.fillStyle = goldHex;
  ctx.font = '600 104px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('2027', size / 2, size * 0.43);

  ctx.globalAlpha = 0.82;
  ctx.font = '500 22px Georgia, serif';
  ctx.fillText('THE LITTLE PLANNER', size / 2, size * 0.56);

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 256;
  bumpCanvas.height = 256;
  const bctx = bumpCanvas.getContext('2d')!;
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 256; i += 2) {
    bctx.fillStyle = i % 4 === 0 ? '#969696' : '#6f6f6f';
    bctx.fillRect(0, i, 256, 1);
    bctx.fillRect(i, 0, 1, 256);
  }
  const bump = new THREE.CanvasTexture(bumpCanvas);
  bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
  bump.repeat.set(3, 3);

  return { map, bump };
}

function createDeskWoodTexture(): { map: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const w = 512;
  const h = 512;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#f2ece3';
  ctx.fillRect(0, 0, w, h);

  for (let i = 0; i < 90; i += 1) {
    const y = Math.random() * h;
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(130, 108, 86, 0.06)' : 'rgba(255, 252, 245, 0.08)';
    ctx.lineWidth = 1 + Math.random() * 2.5;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(w * 0.3, y + (Math.random() - 0.5) * 14, w * 0.7, y + (Math.random() - 0.5) * 14, w, y);
    ctx.stroke();
  }

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 2);

  const b = document.createElement('canvas');
  b.width = 256;
  b.height = 256;
  const bctx = b.getContext('2d')!;
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 70; i += 1) {
    bctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)';
    bctx.fillRect(0, Math.random() * 256, 256, 2);
  }
  const bump = new THREE.CanvasTexture(b);
  bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
  bump.repeat.set(2, 2);
  return { map, bump };
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  grad.addColorStop(0, 'rgba(60, 44, 34, 0.36)');
  grad.addColorStop(0.6, 'rgba(60, 44, 34, 0.14)');
  grad.addColorStop(1, 'rgba(60, 44, 34, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

function createPaperEdgeTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#f8f2e8';
  ctx.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 3) {
    ctx.fillStyle = y % 6 === 0 ? 'rgba(130,110,90,0.14)' : 'rgba(255,255,255,0.3)';
    ctx.fillRect(0, y, 128, 1);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildRoundedBookCoverShape(w: number, h: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(-w / 2 + r, -h / 2);
  s.lineTo(w / 2 - r, -h / 2);
  s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
  s.lineTo(w / 2, h / 2 - r);
  s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
  s.lineTo(-w / 2 + r, h / 2);
  s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
  s.lineTo(-w / 2, -h / 2 + r);
  s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
  return s;
}

export function StationeryDesk3D({ coverId, onChangeCover }: StationeryDesk3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [lightingMode, setLightingMode] = useState<LightingMode>('morning');
  const [controlsOpen, setControlsOpen] = useState(false);

  const sceneRefs = useRef<{
    applyCover?: (id: CoverId) => void;
    applyLighting?: (mode: LightingMode) => void;
    resetView?: () => void;
  }>({});

  useEffect(() => {
    sceneRefs.current.applyCover?.(coverId);
  }, [coverId]);

  useEffect(() => {
    sceneRefs.current.applyLighting?.(lightingMode);
  }, [lightingMode]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) return true;
      const ext = probe.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
      const gpu = String(probe.getParameter(param));
      probe.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 480;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.88;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const initialLight = LIGHTING_PRESETS.morning;
    scene.background = new THREE.Color(initialLight.bg);
    scene.fog = new THREE.Fog(initialLight.fog, 11, 24);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 50);
    const defaultCamPos = new THREE.Vector3(3.1, 4.35, 6.05);
    const defaultTarget = new THREE.Vector3(0, 0.22, 0.12);
    camera.position.copy(defaultCamPos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(defaultTarget);
    controls.enablePan = false;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 3.2;
    controls.maxDistance = 8.5;
    controls.maxPolarAngle = Math.PI * 0.44;
    controls.minPolarAngle = Math.PI * 0.12;
    controls.update();

    // Lighting rig: warm key + cool hemi + soft rim
    const keyLight = new THREE.DirectionalLight(initialLight.keyColor, initialLight.keyIntensity);
    keyLight.position.set(4.5, 6.2, 3.8);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 16;
    const d = 4.2;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const hemiLight = new THREE.HemisphereLight(
      initialLight.hemiSky,
      initialLight.hemiGround,
      initialLight.hemiIntensity,
    );
    scene.add(hemiLight);

    const rimLight = new THREE.DirectionalLight(initialLight.rimColor, initialLight.rimIntensity);
    rimLight.position.set(-4, 2.8, -3.5);
    scene.add(rimLight);

    // Desk Surface
    const deskTex = createDeskWoodTexture();
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    deskTex.map.anisotropy = maxAniso;
    const deskMat = new THREE.MeshStandardMaterial({
      color: initialLight.deskColor,
      map: deskTex.map,
      bumpMap: deskTex.bump,
      bumpScale: 0.008,
      roughness: 0.78,
      metalness: 0.02,
    });
    const desk = new THREE.Mesh(new THREE.CircleGeometry(14, 48), deskMat);
    desk.rotation.x = -Math.PI / 2;
    desk.position.y = 0;
    desk.receiveShadow = true;
    scene.add(desk);

    // Soft woven cream desk mat beneath planner
    const matGeo = new THREE.ExtrudeGeometry(buildRoundedBookCoverShape(4.7, 3.4, 0.25), {
      depth: 0.025,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 2,
    });
    matGeo.rotateX(Math.PI / 2);
    const deskMatMesh = new THREE.Mesh(
      matGeo,
      new THREE.MeshStandardMaterial({ color: 0xdccdb9, roughness: 0.94, metalness: 0.0 }),
    );
    deskMatMesh.position.set(0.05, 0.032, 0.1);
    deskMatMesh.receiveShadow = true;
    scene.add(deskMatMesh);

    const contactShadowTex = createContactShadowTexture();
    const shadowMat = new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.72,
    });

    const addContactShadow = (x: number, z: number, sx: number, sz: number, y = 0.042) => {
      const s = new THREE.Mesh(new THREE.PlaneGeometry(sx, sz), shadowMat);
      s.rotation.x = -Math.PI / 2;
      s.position.set(x, y, z);
      scene.add(s);
    };

    // === HERO GROUP 1: 2027 Linen Hardcover Planner (composite multi-part) ===
    const bookGroup = new THREE.Group();
    bookGroup.position.set(-0.22, 0.04, 0.06);
    bookGroup.rotation.y = -0.16;
    scene.add(bookGroup);
    addContactShadow(-0.22, 0.08, 3.0, 3.4);

    const initialCover = COVER_PALETTES[coverId] ?? COVER_PALETTES.linen;
    const coverHexStr = `#${initialCover.color.toString(16).padStart(6, '0')}`;
    const goldHexStr = `#${initialCover.accent.toString(16).padStart(6, '0')}`;
    const initialLinen = createLinenTexture(coverHexStr, goldHexStr);
    initialLinen.map.anisotropy = maxAniso;

    const coverMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: initialLinen.map,
      bumpMap: initialLinen.bump,
      bumpScale: 0.015,
      roughness: 0.86,
      metalness: 0.02,
    });

    const clothMat = new THREE.MeshStandardMaterial({
      color: initialCover.color,
      bumpMap: initialLinen.bump,
      bumpScale: 0.012,
      roughness: 0.88,
      metalness: 0.02,
    });

    const brassMat = new THREE.MeshStandardMaterial({
      color: initialCover.accent,
      roughness: 0.24,
      metalness: 0.92,
    });

    const ribbonMat = new THREE.MeshStandardMaterial({
      color: initialCover.ribbon,
      roughness: 0.65,
      metalness: 0.05,
    });

    // Bottom cover
    const boardGeo = new THREE.ExtrudeGeometry(buildRoundedBookCoverShape(2.05, 2.68, 0.09), {
      depth: 0.055,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.012,
      bevelSegments: 2,
    });
    boardGeo.rotateX(Math.PI / 2);
    const backBoard = new THREE.Mesh(boardGeo, clothMat);
    backBoard.position.set(0, 0.068, 0);
    backBoard.castShadow = true;
    backBoard.receiveShadow = true;
    bookGroup.add(backBoard);

    // Paper block
    const paperEdgeTex = createPaperEdgeTexture();
    const pagesMat = new THREE.MeshStandardMaterial({
      color: 0xfbf6ee,
      map: paperEdgeTex,
      roughness: 0.9,
      metalness: 0,
    });
    const pageBlock = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.26, 2.52), pagesMat);
    pageBlock.position.set(0.03, 0.195, 0);
    pageBlock.castShadow = true;
    pageBlock.receiveShadow = true;
    bookGroup.add(pageBlock);

    // Top cover with embossed canvas texture
    const topPlate = new THREE.Mesh(new THREE.PlaneGeometry(1.92, 2.52), coverMat);
    topPlate.rotation.x = -Math.PI / 2;
    topPlate.position.set(0, 0.398, 0);
    bookGroup.add(topPlate);

    const frontBoard = new THREE.Mesh(boardGeo, clothMat);
    frontBoard.position.set(0, 0.382, 0);
    frontBoard.castShadow = true;
    frontBoard.receiveShadow = true;
    bookGroup.add(frontBoard);

    // Rounded spine cylinder + gold ribs
    const spine = new THREE.Mesh(
      new THREE.CylinderGeometry(0.192, 0.192, 2.68, 20, 1, false, Math.PI * 0.5, Math.PI),
      clothMat,
    );
    spine.rotation.x = Math.PI / 2;
    spine.rotation.z = Math.PI;
    spine.position.set(-1.01, 0.22, 0);
    spine.castShadow = true;
    bookGroup.add(spine);

    for (const rz of [-0.92, -0.35, 0.35, 0.92]) {
      const rib = new THREE.Mesh(new THREE.TorusGeometry(0.198, 0.011, 8, 20, Math.PI), brassMat);
      rib.position.set(-1.01, 0.22, rz);
      rib.rotation.z = Math.PI * 0.5;
      bookGroup.add(rib);
    }

    // Brass corner guards on front cover right edge
    const cornerGeo = new THREE.BoxGeometry(0.16, 0.028, 0.16);
    for (const cz of [-1.27, 1.27]) {
      const guard = new THREE.Mesh(cornerGeo, brassMat);
      guard.position.set(0.96, 0.385, cz);
      bookGroup.add(guard);
    }

    // Ribbon bookmark trailing gracefully out bottom edge
    const ribbonCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.28, 0.14, 1.24),
      new THREE.Vector3(0.32, 0.09, 1.46),
      new THREE.Vector3(0.45, 0.048, 1.7),
      new THREE.Vector3(0.34, 0.044, 1.98),
    ]);
    const ribbonMesh = new THREE.Mesh(new THREE.TubeGeometry(ribbonCurve, 22, 0.036, 8, false), ribbonMat);
    ribbonMesh.scale.y = 0.28;
    ribbonMesh.position.y = 0.03;
    ribbonMesh.castShadow = true;
    bookGroup.add(ribbonMesh);

    // Elastic band / clasp strap wrapping right side
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.36, 2.74), ribbonMat);
    strap.position.set(0.68, 0.22, 0);
    strap.castShadow = true;
    bookGroup.add(strap);

    // === HERO GROUP 2: Porcelain Matcha Cup & Saucer (LatheGeometry) ===
    const teaGroup = new THREE.Group();
    teaGroup.position.set(1.56, 0.04, -0.58);
    scene.add(teaGroup);
    addContactShadow(1.56, -0.58, 1.38, 1.38);

    const porcelainMat = new THREE.MeshPhysicalMaterial({
      color: 0xfbf8f2,
      roughness: 0.2,
      metalness: 0.0,
      clearcoat: 0.7,
      clearcoatRoughness: 0.15,
    });
    const saucerPts = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.42, 0),
      new THREE.Vector2(0.58, 0.05),
      new THREE.Vector2(0.62, 0.085),
      new THREE.Vector2(0.57, 0.09),
      new THREE.Vector2(0.36, 0.032),
      new THREE.Vector2(0, 0.025),
    ];
    const saucer = new THREE.Mesh(new THREE.LatheGeometry(saucerPts, 32), porcelainMat);
    saucer.castShadow = true;
    saucer.receiveShadow = true;
    teaGroup.add(saucer);

    const cupPts = [
      new THREE.Vector2(0, 0.03),
      new THREE.Vector2(0.24, 0.03),
      new THREE.Vector2(0.34, 0.22),
      new THREE.Vector2(0.39, 0.48),
      new THREE.Vector2(0.36, 0.49),
      new THREE.Vector2(0.31, 0.22),
      new THREE.Vector2(0.21, 0.06),
      new THREE.Vector2(0, 0.06),
    ];
    const cup = new THREE.Mesh(new THREE.LatheGeometry(cupPts, 32), porcelainMat);
    cup.castShadow = true;
    cup.receiveShadow = true;
    teaGroup.add(cup);

    const rimGold = new THREE.Mesh(new THREE.TorusGeometry(0.375, 0.008, 8, 32), brassMat);
    rimGold.rotation.x = Math.PI / 2;
    rimGold.position.y = 0.485;
    teaGroup.add(rimGold);

    const handleCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.33, 0.4, 0),
      new THREE.Vector3(0.51, 0.36, 0),
      new THREE.Vector3(0.5, 0.19, 0),
      new THREE.Vector3(0.31, 0.16, 0),
    ]);
    const handle = new THREE.Mesh(new THREE.TubeGeometry(handleCurve, 16, 0.03, 10, false), porcelainMat);
    handle.castShadow = true;
    teaGroup.add(handle);

    const matchaMat = new THREE.MeshPhysicalMaterial({
      color: 0x7b966b,
      roughness: 0.18,
      metalness: 0.0,
      clearcoat: 0.9,
      clearcoatRoughness: 0.1,
    });
    const teaDisc = new THREE.Mesh(new THREE.CircleGeometry(0.335, 28), matchaMat);
    teaDisc.rotation.x = -Math.PI / 2;
    teaDisc.position.y = 0.415;
    teaGroup.add(teaDisc);

    // === HERO GROUP 3: Brass Fountain Pen resting on desk ===
    const penGroup = new THREE.Group();
    penGroup.position.set(1.24, 0.09, 0.85);
    penGroup.rotation.y = 0.62;
    scene.add(penGroup);
    addContactShadow(1.24, 0.85, 0.38, 1.55);

    const penBodyMat = new THREE.MeshStandardMaterial({ color: 0x3b3332, roughness: 0.28, metalness: 0.2 });
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.044, 1.15, 20), penBodyMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.castShadow = true;
    penGroup.add(barrel);

    const capBand = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.08, 20), brassMat);
    capBand.rotation.x = Math.PI / 2;
    capBand.position.z = 0.18;
    penGroup.add(capBand);

    const penGrip = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.036, 0.28, 20), brassMat);
    penGrip.rotation.x = Math.PI / 2;
    penGrip.position.z = 0.68;
    penGroup.add(penGrip);

    const nib = new THREE.Mesh(new THREE.ConeGeometry(0.034, 0.18, 12), brassMat);
    nib.rotation.x = Math.PI / 2;
    nib.scale.y = 1.1;
    nib.scale.x = 0.45;
    nib.position.z = 0.89;
    penGroup.add(nib);

    const clip = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.025, 0.46), brassMat);
    clip.position.set(0, 0.062, -0.25);
    penGroup.add(clip);

    // === HERO GROUP 4: Ceramic Bud Vase with Dried Chamomile ===
    const vaseGroup = new THREE.Group();
    vaseGroup.position.set(-1.68, 0.04, -0.78);
    scene.add(vaseGroup);
    addContactShadow(-1.68, -0.78, 0.9, 0.9);

    const ceramicMat = new THREE.MeshStandardMaterial({
      color: 0xd6c7b4,
      roughness: 0.82,
      metalness: 0.0,
    });
    const vasePts = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.24, 0),
      new THREE.Vector2(0.36, 0.28),
      new THREE.Vector2(0.32, 0.56),
      new THREE.Vector2(0.14, 0.84),
      new THREE.Vector2(0.16, 0.98),
      new THREE.Vector2(0.13, 0.98),
      new THREE.Vector2(0.11, 0.82),
    ];
    const vase = new THREE.Mesh(new THREE.LatheGeometry(vasePts, 28), ceramicMat);
    vase.castShadow = true;
    vase.receiveShadow = true;
    vaseGroup.add(vase);

    const stemMat = new THREE.MeshStandardMaterial({ color: 0x768964, roughness: 0.85 });
    const petalMat = new THREE.MeshStandardMaterial({ color: 0xfbf8f0, roughness: 0.65 });
    const centerMat = new THREE.MeshStandardMaterial({ color: 0xd9a841, roughness: 0.6 });

    const flowerConfigs = [
      { tip: new THREE.Vector3(-0.22, 1.58, 0.08), mid: new THREE.Vector3(-0.1, 1.18, 0.04) },
      { tip: new THREE.Vector3(0.18, 1.72, -0.08), mid: new THREE.Vector3(0.08, 1.28, -0.02) },
      { tip: new THREE.Vector3(0.04, 1.46, 0.22), mid: new THREE.Vector3(0.02, 1.12, 0.1) },
    ];
    for (const fc of flowerConfigs) {
      const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.65, 0), fc.mid, fc.tip]);
      const stem = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.015, 6, false), stemMat);
      stem.castShadow = true;
      vaseGroup.add(stem);

      const head = new THREE.Group();
      head.position.copy(fc.tip);
      const disc = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), centerMat);
      disc.scale.y = 0.6;
      head.add(disc);
      for (let p = 0; p < 8; p += 1) {
        const ang = (p / 8) * Math.PI * 2;
        const petal = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 6), petalMat);
        petal.scale.set(1.5, 0.35, 0.68);
        petal.position.set(Math.cos(ang) * 0.09, 0, Math.sin(ang) * 0.09);
        petal.rotation.y = -ang;
        head.add(petal);
      }
      vaseGroup.add(head);
    }

    // === GROUP 5: Stacked Pastel Washi Tape Rolls ===
    const washiColors = [0xf2d2d9, 0xd8e6d9, 0xf5e5be];
    const washiShape = new THREE.Shape();
    washiShape.absarc(0, 0, 0.27, 0, Math.PI * 2, false);
    const hole = new THREE.Path();
    hole.absarc(0, 0, 0.175, 0, Math.PI * 2, true);
    washiShape.holes.push(hole);
    const washiGeo = new THREE.ExtrudeGeometry(washiShape, {
      depth: 0.16,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.006,
      bevelSegments: 2,
    });
    washiGeo.rotateX(Math.PI / 2);

    const rollPositions = [
      { x: -1.62, y: 0.21, z: 0.78, rot: 0.2 },
      { x: -1.56, y: 0.38, z: 0.82, rot: -0.35 },
      { x: -1.16, y: 0.21, z: 1.05, rot: 0.5 },
    ];
    addContactShadow(-1.58, 0.8, 0.75, 0.75);
    addContactShadow(-1.16, 1.05, 0.7, 0.7);
    rollPositions.forEach((rp, idx) => {
      const m = new THREE.Mesh(
        washiGeo,
        new THREE.MeshStandardMaterial({ color: washiColors[idx], roughness: 0.82, metalness: 0 }),
      );
      m.position.set(rp.x, rp.y, rp.z);
      m.rotation.y = rp.rot;
      m.castShadow = true;
      m.receiveShadow = true;
      scene.add(m);
    });

    // Subtle floating motion state
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let resetTransition = false;
    let lastTimeMs = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 6);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 6);
    }

    function requestRender() {
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        renderDirty = false;
        const now = performance.now();
        const dt = Math.min((now - lastTimeMs) / 1000, 0.05);
        lastTimeMs = now;
        if (resetTransition) {
          const alpha = 1 - Math.exp(-6 * dt);
          camera.position.lerp(defaultCamPos, alpha);
          controls.target.lerp(defaultTarget, alpha);
          if (camera.position.distanceTo(defaultCamPos) < 0.02) {
            camera.position.copy(defaultCamPos);
            controls.target.copy(defaultTarget);
            resetTransition = false;
          } else {
            renderDirty = true;
          }
        }
        controls.update();
        renderer.render(scene, camera);
        const done = () => {
          renderBusy = false;
          if (renderDirty) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    controls.addEventListener('change', requestRender);
    controls.addEventListener('start', () => {
      resetTransition = false;
    });

    sceneRefs.current.applyCover = (id: CoverId) => {
      const pal = COVER_PALETTES[id] ?? COVER_PALETTES.linen;
      clothMat.color.setHex(pal.color);
      brassMat.color.setHex(pal.accent);
      ribbonMat.color.setHex(pal.ribbon);
      const nextTex = createLinenTexture(
        `#${pal.color.toString(16).padStart(6, '0')}`,
        `#${pal.accent.toString(16).padStart(6, '0')}`,
      );
      nextTex.map.anisotropy = maxAniso;
      const oldMap = coverMat.map;
      coverMat.map = nextTex.map;
      coverMat.needsUpdate = true;
      oldMap?.dispose();
      nextTex.bump.dispose();
      requestRender();
    };

    sceneRefs.current.applyLighting = (mode: LightingMode) => {
      const p = LIGHTING_PRESETS[mode];
      (scene.background as THREE.Color).setHex(p.bg);
      (scene.fog as THREE.Fog).color.setHex(p.fog);
      keyLight.color.setHex(p.keyColor);
      keyLight.intensity = p.keyIntensity;
      hemiLight.color.setHex(p.hemiSky);
      hemiLight.groundColor.setHex(p.hemiGround);
      hemiLight.intensity = p.hemiIntensity;
      rimLight.color.setHex(p.rimColor);
      rimLight.intensity = p.rimIntensity;
      deskMat.color.setHex(p.deskColor);
      requestRender();
    };

    sceneRefs.current.resetView = () => {
      if (isSoftwareGl) {
        camera.position.copy(defaultCamPos);
        controls.target.copy(defaultTarget);
        requestRender();
      } else {
        resetTransition = true;
        requestRender();
      }
    };

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    requestRender();

    const onResize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w === 0 || h === 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      controls.dispose();
      envTex.dispose();
      deskTex.map.dispose();
      deskTex.bump.dispose();
      initialLinen.map.dispose();
      initialLinen.bump.dispose();
      paperEdgeTex.dispose();
      contactShadowTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative h-full w-full overflow-hidden rounded-[24px] border border-[var(--border-subtle)] bg-[#e9dfd2] shadow-[var(--shadow-soft)]">
      <div
        ref={mountRef}
        data-testid="stationery-3d-canvas"
        className="h-full w-full cursor-grab active:cursor-grabbing"
        aria-label="Interactive 3D 2027 stationery desk studio — drag to rotate"
      />

      {/* Minimal top-left studio hint */}
      <div className="pointer-events-none absolute top-4 left-4 rounded-md bg-[rgba(255,253,249,0.88)] px-3 py-1.5 text-xs text-[var(--text-secondary)] shadow-sm">
        Drag to orbit · 3D stationery studio
      </div>

      {/* Collapsible compact bottom control dock (solid rgba surface, no backdrop-filter over WebGL) */}
      <div className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-1.5">
        <button
          type="button"
          onClick={() => setControlsOpen((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[rgba(255,253,249,0.92)] px-3.5 py-1 text-xs font-medium text-[var(--text-secondary)] shadow-sm transition-colors hover:text-[var(--text-primary)] whitespace-nowrap"
          aria-expanded={controlsOpen}
        >
          {controlsOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
          {controlsOpen ? 'Hide studio controls' : 'Studio controls'}
        </button>

        {controlsOpen && (
          <div className="flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[rgba(255,253,249,0.95)] px-3 py-2 shadow-md">
            <div className="flex items-center gap-1 border-r border-[var(--border-subtle)] pr-2">
              {(['morning', 'golden', 'evening'] as LightingMode[]).map((mode) => {
                const active = lightingMode === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setLightingMode(mode)}
                    aria-label={`${mode} lighting`}
                    className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)]'
                    }`}
                  >
                    {mode === 'morning' && <Sun className="h-3.5 w-3.5" />}
                    {mode === 'golden' && <Sunset className="h-3.5 w-3.5" />}
                    {mode === 'evening' && <Moon className="h-3.5 w-3.5" />}
                    <span className="capitalize">{mode}</span>
                  </button>
                );
              })}
            </div>

            {onChangeCover && (
              <div className="flex items-center gap-1.5 border-r border-[var(--border-subtle)] pr-2">
                {(Object.keys(COVER_PALETTES) as CoverId[]).map((cid) => {
                  const pal = COVER_PALETTES[cid];
                  const active = coverId === cid;
                  return (
                    <button
                      key={cid}
                      type="button"
                      onClick={() => onChangeCover(cid)}
                      aria-label={`Switch cover to ${pal.label}`}
                      title={pal.label}
                      className={`h-6 w-6 rounded-full border transition-transform ${
                        active ? 'scale-110 ring-2 ring-[var(--accent)] ring-offset-1' : 'border-[var(--border-strong)] hover:scale-105'
                      }`}
                      style={{ backgroundColor: `#${pal.color.toString(16).padStart(6, '0')}` }}
                    />
                  );
                })}
              </div>
            )}

            <button
              type="button"
              onClick={() => sceneRefs.current.resetView?.()}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)] whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
