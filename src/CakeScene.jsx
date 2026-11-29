import React, { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, ContactShadows, Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';

const TIER_HEIGHT = 0.72;
const TYPES = [
  'doll',
  'kaaba',
  'chocbar',
  'ferrero',
  'wafer',
  'flower',
  'marigold',
  'dholki',
  'gradcap',
  'diploma',
  'ring',
  'crescent',
  'crown',
  'candle',
  'pearl',
  'berry',
  'cherry',
  'macaron',
  'truffle',
  'bow',
  'butterfly',
  'star',
  'leaf',
];
export const decorationTypes = TYPES;

const DEFAULT_DECO_COLORS = {
  doll: '#f28cb1',
  kaaba: '#18181b',
  chocbar: '#4a2617',
  ferrero: '#e2bd5d',
  wafer: '#5a3220',
  flower: '#f4b6c2',
  marigold: '#f59e0b',
  dholki: '#8c3f21',
  gradcap: '#1d1e24',
  diploma: '#b91c2e',
  ring: '#e6c166',
  crescent: '#e6c166',
  crown: '#e4be6c',
  candle: '#f7d6e0',
  pearl: '#fffaf2',
  berry: '#b81d38',
  cherry: '#9e1128',
  macaron: '#f2c6d4',
  truffle: '#4a291a',
  bow: '#e8a5b5',
  butterfly: '#f0d290',
  star: '#e6c26e',
  leaf: '#6b8e6b',
};

function getDollLayout(tiers) {
  const baseTiers = Math.max(0, tiers - 1);
  const skirtY = baseTiers * TIER_HEIGHT;
  const skirtH = tiers === 1 ? 1.08 : tiers === 2 ? 0.96 : 0.88;
  const skirtR = tiers === 1 ? 0.92 : tiers === 2 ? 0.74 : 0.58;
  return { baseTiers, skirtY, skirtH, skirtR, waistY: skirtY + skirtH };
}

export function newDecoration(type, design) {
  const n = (design.objects || []).length;
  if (design.shape === 'doll') {
    const { skirtY, skirtH, skirtR } = getDollLayout(design.tiers);
    const angle = (n * 1.15) - 0.6;
    const v = 0.25 + ((n * 0.19) % 0.45);
    const r = 0.14 + (skirtR - 0.14) * Math.pow(1 - v, 0.68) * (1 + 0.12 * Math.sin(v * Math.PI)) + 0.025;
    return {
      id: crypto.randomUUID(),
      type,
      position: [Math.sin(angle) * r, skirtY + v * skirtH, Math.cos(angle) * r],
      rotation: [0, angle, 0],
      scale: type === 'doll' ? 0.9 : 0.85,
      color: DEFAULT_DECO_COLORS[type] || '#e6c992',
    };
  }
  const topRadius = Math.max(0.32, 0.9 - (design.tiers - 1) * 0.16);
  const spread = type === 'doll' ? 0 : Math.min(0.34, topRadius * 0.55);
  return {
    id: crypto.randomUUID(),
    type,
    position: [Math.cos(n * 2.4) * spread, design.tiers * TIER_HEIGHT + 0.015, Math.sin(n * 2.4) * spread],
    rotation: [0, type === 'doll' ? 0 : (n * 0.8) % (Math.PI * 2), 0],
    scale: 1,
    color: DEFAULT_DECO_COLORS[type] || '#e6c992',
  };
}

class SceneErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(err) {
    console.error('3D CakeScene render error:', err);
  }
  render() {
    if (this.state.hasError) {
      return this.props.fallback ?? null;
    }
    return this.props.children;
  }
}

/* ── Helper: luminance check for automatic text contrast ── */
function isDarkHex(hex) {
  try {
    const c = new THREE.Color(hex || '#ffffff');
    return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b < 0.24;
  } catch {
    return false;
  }
}

/* ═══════════════════════════════════════════════════════════════
   ULTRA-REALISTIC PATISSERIE DECORATIONS
   ═══════════════════════════════════════════════════════════════ */

/* ── 1. Sculpted Sugar Rose with curled petals & green calyx sepals ── */
function RosePetal({ angle, ring, color }) {
  const geometry = useMemo(() => {
    const vertices = [];
    const indices = [];
    const rows = 14;
    const cols = 12;
    const width = 0.055 + ring * 0.028;
    const length = 0.095 + ring * 0.036;
    const cupDepth = 0.035 + ring * 0.012;
    for (let i = 0; i <= rows; i++) {
      for (let j = 0; j <= cols; j++) {
        const t = i / rows;
        const u = (j / cols) * 2 - 1;
        // Organic teardrop petal outline + soft reflexed lip at the top edge
        const profile = Math.pow(Math.sin(Math.PI * Math.pow(t, 0.82)), 0.85);
        const x = u * width * profile;
        const y = t * length;
        const cup = cupDepth * Math.sin(Math.PI * t) * (1 - u * u * 0.85);
        const lipCurl = ring >= 2 ? -0.026 * Math.pow(Math.max(0, t - 0.55) / 0.45, 2) * (1 - 0.3 * u * u) : 0.018 * u * u * t;
        const ripple = 0.006 * Math.sin(u * Math.PI * 1.5) * t;
        const z = cup + lipCurl + ripple;
        vertices.push(x, y, z);
      }
    }
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        const a = i * (cols + 1) + j;
        const b = a + cols + 1;
        indices.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    g.setIndex(indices);
    g.computeVertexNormals();
    return g;
  }, [ring]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  const radial = 0.012 + ring * 0.028;
  const tilt = 0.14 + ring * 0.27;
  return (
    <mesh
      geometry={geometry}
      position={[Math.cos(angle) * radial, 0.012 + ring * 0.005, Math.sin(angle) * radial]}
      rotation={[tilt, -angle + Math.PI / 2, 0]}
      castShadow
    >
      <meshPhysicalMaterial
        color={color}
        side={THREE.DoubleSide}
        roughness={0.45}
        clearcoat={0.14}
        clearcoatRoughness={0.45}
        sheen={0.9}
        sheenRoughness={0.45}
        sheenColor={color}
      />
    </mesh>
  );
}

function SugarRose({ color }) {
  const palette = useMemo(() => {
    const base = new THREE.Color(color);
    return [
      '#' + base.clone().lerp(new THREE.Color('#6b2d38'), 0.22).getHexString(),
      '#' + base.clone().lerp(new THREE.Color('#8c4650'), 0.08).getHexString(),
      '#' + base.getHexString(),
      '#' + base.clone().lerp(new THREE.Color('#ffffff'), 0.18).getHexString(),
    ];
  }, [color]);

  const sepalGeom = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.quadraticCurveTo(0.026, 0.04, 0, 0.11);
    s.quadraticCurveTo(-0.026, 0.04, 0, 0);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.004, bevelEnabled: false });
    g.rotateX(Math.PI / 2);
    g.computeVertexNormals();
    return g;
  }, []);

  useEffect(() => () => sepalGeom.dispose(), [sepalGeom]);

  return (
    <group>
      {/* Green calyx sepals at base */}
      {Array.from({ length: 5 }, (_, i) => {
        const a = (i / 5) * Math.PI * 2 + 0.2;
        return (
          <mesh key={'s' + i} geometry={sepalGeom} position={[0, 0.012, 0]} rotation={[0.14, a, 0]} castShadow>
            <meshPhysicalMaterial color="#4e7048" roughness={0.6} sheen={0.35} sheenColor="#7aa072" side={THREE.DoubleSide} />
          </mesh>
        );
      })}
      {/* 4 concentric sculpted petal rings */}
      {[0, 1, 2, 3].flatMap((r) => {
        const count = r === 0 ? 4 : r === 1 ? 6 : r === 2 ? 8 : 10;
        return Array.from({ length: count }, (_, i) => (
          <RosePetal key={`${r}-${i}`} ring={r} angle={(i * 2 * Math.PI) / count + r * 0.55} color={palette[r]} />
        ));
      })}
      {/* Center folded bud */}
      <mesh position={[0, 0.048, 0]} scale={[1, 1.3, 1]}>
        <sphereGeometry args={[0.022, 14, 12]} />
        <meshPhysicalMaterial color={palette[0]} roughness={0.48} sheen={0.8} sheenColor={palette[1]} />
      </mesh>
    </group>
  );
}

/* ── 2. Twisted Spiral Birthday Candle with Brass Holder & Animated Flame ── */
function RealisticCandle({ color }) {
  const flameRef = useRef();

  const { stripeGeom, flameOuterGeom, flameInnerGeom } = useMemo(() => {
    // Helical gold/white spiral stripe wrapping the candle shaft
    const pts = [];
    for (let i = 0; i <= 48; i++) {
      const t = i / 48;
      const a = t * Math.PI * 6;
      const r = 0.0275 - t * 0.002;
      pts.push(new THREE.Vector3(Math.cos(a) * r, 0.05 + t * 0.34, Math.sin(a) * r));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const stripe = new THREE.TubeGeometry(curve, 64, 0.0038, 6, false);

    // Teardrop flame lathe profile
    const makeTear = (w, h) => {
      const p = [];
      for (let i = 0; i <= 16; i++) {
        const t = i / 16;
        const r = Math.sin(t * Math.PI) * Math.pow(1 - t, 0.45) * w;
        p.push(new THREE.Vector2(Math.max(0.0005, r), t * h));
      }
      const g = new THREE.LatheGeometry(p, 16);
      g.computeVertexNormals();
      return g;
    };
    return {
      stripeGeom: stripe,
      flameOuterGeom: makeTear(0.024, 0.082),
      flameInnerGeom: makeTear(0.012, 0.046),
    };
  }, []);

  useEffect(() => {
    return () => {
      stripeGeom.dispose();
      flameOuterGeom.dispose();
      flameInnerGeom.dispose();
    };
  }, [stripeGeom, flameOuterGeom, flameInnerGeom]);

  useFrame(({ clock }) => {
    if (!flameRef.current) return;
    const t = clock.getElapsedTime();
    flameRef.current.rotation.z = Math.sin(t * 9.5) * 0.06 + Math.cos(t * 15.2) * 0.03;
    flameRef.current.scale.set(
      1 + Math.sin(t * 13) * 0.05,
      1 + Math.cos(t * 11.3) * 0.08,
      1 + Math.sin(t * 13) * 0.05
    );
  });

  return (
    <group>
      {/* Metallic gold fluted holder cup */}
      <mesh position={[0, 0.022, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.028, 0.044, 20]} />
        <meshPhysicalMaterial color="#dfb965" roughness={0.22} metalness={0.85} clearcoat={0.5} />
      </mesh>
      {/* Wax shaft */}
      <mesh position={[0, 0.22, 0]} castShadow>
        <cylinderGeometry args={[0.025, 0.028, 0.36, 24]} />
        <meshPhysicalMaterial color={color} roughness={0.42} clearcoat={0.35} clearcoatRoughness={0.25} />
      </mesh>
      {/* Spiral decorative stripe */}
      <mesh geometry={stripeGeom}>
        <meshPhysicalMaterial color="#fff7e6" roughness={0.28} metalness={0.25} clearcoat={0.4} />
      </mesh>
      {/* Melted wax rim & drips */}
      <mesh position={[0, 0.398, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.021, 0.006, 8, 20]} />
        <meshPhysicalMaterial color={color} roughness={0.28} clearcoat={0.65} />
      </mesh>
      <mesh position={[0.024, 0.36, 0.005]} castShadow>
        <capsuleGeometry args={[0.0055, 0.045, 4, 8]} />
        <meshPhysicalMaterial color={color} roughness={0.25} clearcoat={0.7} />
      </mesh>
      <mesh position={[-0.02, 0.375, 0.012]} castShadow>
        <sphereGeometry args={[0.008, 8, 8]} />
        <meshPhysicalMaterial color={color} roughness={0.25} clearcoat={0.7} />
      </mesh>
      {/* Braided wick */}
      <mesh position={[0, 0.415, 0]}>
        <cylinderGeometry args={[0.0025, 0.003, 0.036, 6]} />
        <meshStandardMaterial color="#1f1a17" roughness={0.95} />
      </mesh>
      {/* Animated multi-layered teardrop flame */}
      <group ref={flameRef} position={[0, 0.425, 0]}>
        <mesh position={[0, 0.005, 0]}>
          <sphereGeometry args={[0.011, 10, 10]} />
          <meshBasicMaterial color="#4da6ff" transparent opacity={0.65} />
        </mesh>
        <mesh geometry={flameOuterGeom}>
          <meshStandardMaterial
            color="#ffae34"
            emissive="#ff7b14"
            emissiveIntensity={2.8}
            transparent
            opacity={0.9}
            roughness={0.2}
          />
        </mesh>
        <mesh geometry={flameInnerGeom} position={[0, 0.01, 0]}>
          <meshStandardMaterial color="#ffffff" emissive="#fff8cc" emissiveIntensity={3.5} transparent opacity={0.95} />
        </mesh>
      </group>
    </group>
  );
}

/* ── 3. Iridescent Edible Sugar Pearl Cluster ── */
function RealisticPearl({ color }) {
  const accents = useMemo(
    () => [
      { pos: [0.068, 0.036, 0.032], r: 0.036, gold: false },
      { pos: [-0.064, 0.032, 0.042], r: 0.032, gold: false },
      { pos: [0.018, 0.028, -0.072], r: 0.028, gold: false },
      { pos: [-0.045, 0.02, -0.048], r: 0.02, gold: true },
      { pos: [0.045, 0.018, -0.042], r: 0.018, gold: true },
      { pos: [0.005, 0.018, 0.072], r: 0.018, gold: true },
    ],
    []
  );
  return (
    <group>
      <mesh position={[0, 0.064, 0]} castShadow>
        <sphereGeometry args={[0.064, 32, 24]} />
        <meshPhysicalMaterial
          color={color}
          roughness={0.1}
          metalness={0.08}
          clearcoat={1}
          clearcoatRoughness={0.06}
          sheen={1}
          sheenRoughness={0.2}
          sheenColor="#fff2ff"
          iridescence={0.65}
          iridescenceIOR={1.35}
        />
      </mesh>
      {accents.map((a, i) => (
        <mesh key={i} position={a.pos} castShadow>
          <sphereGeometry args={[a.r, 20, 16]} />
          {a.gold ? (
            <meshPhysicalMaterial color="#e8c775" roughness={0.14} metalness={0.9} clearcoat={0.7} />
          ) : (
            <meshPhysicalMaterial
              color={color}
              roughness={0.12}
              metalness={0.06}
              clearcoat={1}
              clearcoatRoughness={0.06}
              iridescence={0.55}
              iridescenceIOR={1.35}
            />
          )}
        </mesh>
      ))}
    </group>
  );
}

/* ── 4. Glossy Sculpted Strawberry with Conical Body, Surface Seeds & Leafy Calyx ── */
function RealisticBerry({ color }) {
  const { bodyGeom, seeds, leafGeom, stemGeom } = useMemo(() => {
    // True tapered strawberry silhouette (base at y = 0, top shoulder at y = 0.21)
    const profile = [
      new THREE.Vector2(0.001, 0.0),
      new THREE.Vector2(0.036, 0.014),
      new THREE.Vector2(0.066, 0.05),
      new THREE.Vector2(0.094, 0.105),
      new THREE.Vector2(0.108, 0.155),
      new THREE.Vector2(0.098, 0.195),
      new THREE.Vector2(0.062, 0.214),
      new THREE.Vector2(0.001, 0.218),
    ];
    const body = new THREE.LatheGeometry(profile, 32);
    body.computeVertexNormals();

    // Sample surface radius along height for accurate seed placement
    const radiusAt = (y) => {
      for (let i = 0; i < profile.length - 1; i++) {
        if (y >= profile[i].y && y <= profile[i + 1].y) {
          const t = (y - profile[i].y) / (profile[i + 1].y - profile[i].y);
          return profile[i].x + (profile[i + 1].x - profile[i].x) * t;
        }
      }
      return 0.06;
    };

    const seedList = [];
    const rings = [
      { y: 0.045, count: 6 },
      { y: 0.085, count: 9 },
      { y: 0.128, count: 11 },
      { y: 0.168, count: 12 },
      { y: 0.196, count: 8 },
    ];
    rings.forEach((ring, ri) => {
      const r = radiusAt(ring.y) + 0.002;
      for (let i = 0; i < ring.count; i++) {
        const a = (i / ring.count) * Math.PI * 2 + ri * 0.42;
        seedList.push({
          pos: [Math.cos(a) * r, ring.y, Math.sin(a) * r],
          rot: [0, -a, 0.3],
        });
      }
    });

    // Pointed calyx leaf
    const ls = new THREE.Shape();
    ls.moveTo(0, 0);
    ls.quadraticCurveTo(0.025, 0.028, 0, 0.082);
    ls.quadraticCurveTo(-0.025, 0.028, 0, 0);
    const leaf = new THREE.ExtrudeGeometry(ls, { depth: 0.004, bevelEnabled: false });
    leaf.rotateX(Math.PI / 2);
    leaf.computeVertexNormals();

    // Curved green stem
    const stemCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.214, 0),
      new THREE.Vector3(0.006, 0.242, 0.004),
      new THREE.Vector3(0.022, 0.264, 0.01),
    ]);
    const stem = new THREE.TubeGeometry(stemCurve, 10, 0.0065, 6, false);

    return { bodyGeom: body, seeds: seedList, leafGeom: leaf, stemGeom: stem };
  }, []);

  useEffect(() => {
    return () => {
      bodyGeom.dispose();
      leafGeom.dispose();
      stemGeom.dispose();
    };
  }, [bodyGeom, leafGeom, stemGeom]);

  return (
    <group rotation={[0.18, 0, 0.12]}>
      <mesh geometry={bodyGeom} castShadow>
        <meshPhysicalMaterial
          color={color}
          roughness={0.26}
          clearcoat={0.85}
          clearcoatRoughness={0.12}
          sheen={0.35}
          sheenColor="#ff6b7a"
        />
      </mesh>
      {seeds.map((s, i) => (
        <mesh key={i} position={s.pos} rotation={s.rot} scale={[0.7, 1.3, 0.6]}>
          <sphereGeometry args={[0.0065, 6, 6]} />
          <meshStandardMaterial color="#e6c45c" roughness={0.45} metalness={0.08} />
        </mesh>
      ))}
      {/* Green leafy calyx crown */}
      {Array.from({ length: 7 }, (_, i) => {
        const a = (i / 7) * Math.PI * 2;
        return (
          <mesh key={'l' + i} geometry={leafGeom} position={[0, 0.216, 0]} rotation={[0.28, a, 0]} castShadow>
            <meshPhysicalMaterial color="#3c6e2b" roughness={0.55} clearcoat={0.15} side={THREE.DoubleSide} />
          </mesh>
        );
      })}
      <mesh geometry={stemGeom} castShadow>
        <meshStandardMaterial color="#2f5a21" roughness={0.65} />
      </mesh>
    </group>
  );
}

/* ── 5. Artisan French Macaron with Bubbly Piped Feet & Drizzle ── */
function RealisticMacaron({ color }) {
  const { shellGeom, drizzleGeom, filling, drizzleColor, feetBumps } = useMemo(() => {
    // Authentic gently domed smooth meringue shell
    const pts = [
      new THREE.Vector2(0.001, 0),
      new THREE.Vector2(0.132, 0),
      new THREE.Vector2(0.136, 0.014),
      new THREE.Vector2(0.124, 0.036),
      new THREE.Vector2(0.088, 0.052),
      new THREE.Vector2(0.042, 0.058),
      new THREE.Vector2(0.001, 0.06),
    ];
    const shell = new THREE.LatheGeometry(pts, 36);
    shell.computeVertexNormals();

    // Subtle zigzag ganache drizzle across top dome
    const dPts = [];
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      const x = -0.095 + t * 0.19;
      const z = Math.sin(t * Math.PI * 5) * 0.055;
      const rSq = x * x + z * z;
      const y = Math.max(0.015, 0.062 - rSq * 2.2);
      dPts.push(new THREE.Vector3(x, y, z));
    }
    const drizzle = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(dPts), 36, 0.0045, 6, false);

    const base = new THREE.Color(color);
    const fillHex = '#' + base.clone().lerp(new THREE.Color('#fff9f0'), 0.48).getHexString();
    const drizHex = '#' + base.clone().lerp(new THREE.Color('#ffffff'), 0.65).getHexString();

    const bumps = Array.from({ length: 28 }, (_, i) => {
      const a = (i / 28) * Math.PI * 2;
      const jitter = ((i * 7) % 5) * 0.0022;
      return {
        x: Math.cos(a) * (0.126 + jitter),
        z: Math.sin(a) * (0.126 + jitter),
        r: 0.011 + ((i * 11) % 4) * 0.0022,
      };
    });

    return { shellGeom: shell, drizzleGeom: drizzle, filling: fillHex, drizzleColor: drizHex, feetBumps: bumps };
  }, [color]);

  useEffect(() => {
    return () => {
      shellGeom.dispose();
      drizzleGeom.dispose();
    };
  }, [shellGeom, drizzleGeom]);

  return (
    <group position={[0, 0.082, 0]} rotation={[0.14, 0, 0.08]}>
      {/* Bottom shell */}
      <mesh geometry={shellGeom} position={[0, -0.022, 0]} rotation={[Math.PI, 0, 0]} castShadow>
        <meshPhysicalMaterial color={color} roughness={0.34} clearcoat={0.28} clearcoatRoughness={0.32} />
      </mesh>
      {/* Top shell */}
      <mesh geometry={shellGeom} position={[0, 0.022, 0]} castShadow>
        <meshPhysicalMaterial color={color} roughness={0.32} clearcoat={0.32} clearcoatRoughness={0.28} />
      </mesh>
      {/* Bubbly organic macaron "pied" (feet) on both shells */}
      {feetBumps.map((b, i) => (
        <React.Fragment key={i}>
          <mesh position={[b.x, 0.022, b.z]}>
            <sphereGeometry args={[b.r, 7, 7]} />
            <meshPhysicalMaterial color={color} roughness={0.82} />
          </mesh>
          <mesh position={[b.x, -0.022, b.z]}>
            <sphereGeometry args={[b.r, 7, 7]} />
            <meshPhysicalMaterial color={color} roughness={0.82} />
          </mesh>
        </React.Fragment>
      ))}
      {/* Creamy ganache filling with plump rounded edge */}
      <mesh>
        <cylinderGeometry args={[0.122, 0.122, 0.044, 32]} />
        <meshPhysicalMaterial color={filling} roughness={0.26} clearcoat={0.45} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.12, 0.02, 10, 32]} />
        <meshPhysicalMaterial color={filling} roughness={0.26} clearcoat={0.45} />
      </mesh>
      {/* Delicate icing drizzle on top */}
      <mesh geometry={drizzleGeom} position={[0, 0.022, 0]}>
        <meshPhysicalMaterial color={drizzleColor} roughness={0.18} clearcoat={0.75} />
      </mesh>
    </group>
  );
}

/* ── 6. Sculpted Satin Ribbon Bow with Wide Pinched Loops & Swallowtail Ends ── */
function RealisticBow({ color }) {
  const { loopGeom, tailGeom } = useMemo(() => {
    // Wide satin ribbon loop shaped like a real pinched bow loop
    const loopPts = [
      new THREE.Vector3(0.005, 0.045, 0),
      new THREE.Vector3(0.055, 0.105, 0.018),
      new THREE.Vector3(0.145, 0.108, 0.012),
      new THREE.Vector3(0.165, 0.055, 0),
      new THREE.Vector3(0.125, 0.015, -0.012),
      new THREE.Vector3(0.045, 0.025, -0.014),
      new THREE.Vector3(0.005, 0.042, 0),
    ];
    const curve = new THREE.CatmullRomCurve3(loopPts, true);
    const segs = 40;
    const widthSegs = 6;
    const verts = [];
    const idx = [];
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const p = curve.getPointAt(t);
      // Pinch width near center knot (t close to 0 or 1), wide out at loop crest
      const pinch = 0.35 + 0.65 * Math.sin(t * Math.PI);
      const halfW = 0.042 * pinch;
      for (let j = 0; j <= widthSegs; j++) {
        const v = (j / widthSegs) * 2 - 1;
        const arch = 0.008 * (1 - v * v);
        verts.push(p.x, p.y + arch, p.z + v * halfW);
      }
    }
    for (let i = 0; i < segs; i++) {
      for (let j = 0; j < widthSegs; j++) {
        const a = i * (widthSegs + 1) + j;
        const b = a + widthSegs + 1;
        idx.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
    const lg = new THREE.BufferGeometry();
    lg.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    lg.setIndex(idx);
    lg.computeVertexNormals();

    // Flowing swallowtail ribbon end
    const ts = new THREE.Shape();
    ts.moveTo(-0.018, 0);
    ts.lineTo(0.018, 0);
    ts.quadraticCurveTo(0.036, -0.06, 0.032, -0.135);
    ts.lineTo(0, -0.105);
    ts.lineTo(-0.032, -0.135);
    ts.quadraticCurveTo(-0.036, -0.06, -0.018, 0);
    const tg = new THREE.ExtrudeGeometry(ts, { depth: 0.005, bevelEnabled: true, bevelSize: 0.002, bevelThickness: 0.002, bevelSegments: 1 });
    tg.computeVertexNormals();

    return { loopGeom: lg, tailGeom: tg };
  }, []);

  useEffect(() => {
    return () => {
      loopGeom.dispose();
      tailGeom.dispose();
    };
  }, [loopGeom, tailGeom]);

  return (
    <group>
      <mesh geometry={loopGeom} castShadow>
        <meshPhysicalMaterial color={color} roughness={0.34} clearcoat={0.22} sheen={1} sheenRoughness={0.32} sheenColor="#ffffff" side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={loopGeom} scale={[-1, 1, 1]} castShadow>
        <meshPhysicalMaterial color={color} roughness={0.34} clearcoat={0.22} sheen={1} sheenRoughness={0.32} sheenColor="#ffffff" side={THREE.DoubleSide} />
      </mesh>
      {/* Cinched center knot wrap */}
      <mesh position={[0, 0.044, 0]} scale={[0.9, 1.1, 1.35]} castShadow>
        <cylinderGeometry args={[0.028, 0.028, 0.042, 16]} />
        <meshPhysicalMaterial color={color} roughness={0.32} clearcoat={0.28} sheen={0.9} sheenColor="#ffffff" />
      </mesh>
      {/* Draping swallowtail ribbon tails */}
      {[-1, 1].map((s) => (
        <mesh
          key={s}
          geometry={tailGeom}
          position={[s * 0.022, 0.04, 0.01]}
          rotation={[-0.72, s * 0.25, s * 0.34]}
          castShadow
        >
          <meshPhysicalMaterial color={color} roughness={0.36} clearcoat={0.2} sheen={0.9} sheenColor="#ffffff" side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  );
}

/* ── 7. Wafer-Paper & Gold-Veined 4-Wing Butterfly ── */
function RealisticButterfly({ color }) {
  const { upperWing, lowerWing, antennaGeom, wingTex } = useMemo(() => {
    const upper = new THREE.Shape();
    upper.moveTo(0, 0);
    upper.bezierCurveTo(0.03, 0.09, 0.14, 0.15, 0.15, 0.065);
    upper.bezierCurveTo(0.155, 0.015, 0.09, -0.015, 0, -0.005);
    const ug = new THREE.ExtrudeGeometry(upper, { depth: 0.0025, bevelEnabled: false });
    ug.computeVertexNormals();

    const lower = new THREE.Shape();
    lower.moveTo(0, -0.005);
    lower.bezierCurveTo(0.08, -0.012, 0.125, -0.055, 0.095, -0.105);
    lower.bezierCurveTo(0.065, -0.135, 0.018, -0.095, 0, -0.03);
    const lg = new THREE.ExtrudeGeometry(lower, { depth: 0.0025, bevelEnabled: false });
    lg.computeVertexNormals();

    const antCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.006, 0.055, 0.01),
      new THREE.Vector3(0.024, 0.09, 0.022),
      new THREE.Vector3(0.044, 0.112, 0.015),
    ]);
    const ant = new THREE.TubeGeometry(antCurve, 12, 0.0022, 5, false);

    // Delicate procedural wafer-paper + gold vein pattern
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    let tex = null;
    if (ctx) {
      const grad = ctx.createRadialGradient(40, 128, 12, 128, 128, 175);
      grad.addColorStop(0, '#fffaf0');
      grad.addColorStop(0.55, color);
      grad.addColorStop(1, '#d8b068');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 256);

      ctx.strokeStyle = 'rgba(218, 178, 96, 0.65)';
      ctx.lineWidth = 3;
      for (let i = 0; i < 7; i++) {
        ctx.beginPath();
        ctx.moveTo(10, 128);
        ctx.quadraticCurveTo(110, 40 + i * 32, 246, 18 + i * 36);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255, 250, 240, 0.72)';
      [
        [195, 58, 10],
        [212, 92, 8],
        [218, 132, 7],
        [206, 172, 9],
      ].forEach(([cx, cy, cr]) => {
        ctx.beginPath();
        ctx.arc(cx, cy, cr, 0, Math.PI * 2);
        ctx.fill();
      });
      tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.needsUpdate = true;
    }

    return { upperWing: ug, lowerWing: lg, antennaGeom: ant, wingTex: tex };
  }, [color]);

  useEffect(() => {
    return () => {
      upperWing.dispose();
      lowerWing.dispose();
      antennaGeom.dispose();
      if (wingTex) wingTex.dispose();
    };
  }, [upperWing, lowerWing, antennaGeom, wingTex]);

  return (
    <group position={[0, 0.055, 0]} rotation={[-0.38, 0, 0]}>
      {/* Segmented slender body */}
      <mesh position={[0, 0.02, 0]} castShadow>
        <capsuleGeometry args={[0.011, 0.045, 6, 10]} />
        <meshPhysicalMaterial color="#4a3324" roughness={0.4} metalness={0.15} />
      </mesh>
      <mesh position={[0, -0.042, 0]} castShadow>
        <capsuleGeometry args={[0.0085, 0.055, 6, 10]} />
        <meshPhysicalMaterial color="#593f2d" roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.06, 0.004]}>
        <sphereGeometry args={[0.012, 10, 10]} />
        <meshPhysicalMaterial color="#3c291d" roughness={0.35} />
      </mesh>
      {/* 4 Wafer-paper wings at graceful dihedral */}
      {[-1, 1].map((s) => (
        <group key={s} scale={[s, 1, 1]} rotation={[0, -0.48, 0]}>
          <mesh geometry={upperWing} position={[0.006, 0.015, 0]} castShadow>
            <meshPhysicalMaterial
              map={wingTex}
              color="#ffffff"
              roughness={0.32}
              metalness={0.18}
              clearcoat={0.35}
              sheen={0.8}
              sheenColor="#fff2d6"
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh geometry={lowerWing} position={[0.006, 0.015, -0.002]} castShadow>
            <meshPhysicalMaterial
              map={wingTex}
              color="#ffffff"
              roughness={0.35}
              metalness={0.16}
              clearcoat={0.3}
              sheen={0.8}
              sheenColor="#fff2d6"
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh geometry={antennaGeom}>
            <meshStandardMaterial color="#4a3324" roughness={0.5} />
          </mesh>
          <mesh position={[0.044, 0.112, 0.015]}>
            <sphereGeometry args={[0.0045, 6, 6]} />
            <meshPhysicalMaterial color="#dfb965" roughness={0.25} metalness={0.8} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* ── 8. Faceted 3D Metallic Gold Star Cake Topper on Pin ── */
function RealisticStar({ color }) {
  const starGeom = useMemo(() => {
    const outerR = 0.115;
    const innerR = 0.048;
    const depth = 0.032;
    const ringPts = [];
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
      const r = i % 2 === 0 ? outerR : innerR;
      ringPts.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    const positions = [];
    // Front pyramid facets + back pyramid facets
    for (let i = 0; i < 10; i++) {
      const p1 = ringPts[i];
      const p2 = ringPts[(i + 1) % 10];
      // Front face (CCW)
      positions.push(0, 0, depth, p1[0], p1[1], 0, p2[0], p2[1], 0);
      // Back face (CW from front -> outward -Z)
      positions.push(0, 0, -depth, p2[0], p2[1], 0, p1[0], p1[1], 0);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    g.computeVertexNormals();
    return g;
  }, []);

  useEffect(() => () => starGeom.dispose(), [starGeom]);

  return (
    <group>
      {/* Delicate gold cake-topper pin */}
      <mesh position={[0, 0.08, 0]} castShadow>
        <cylinderGeometry args={[0.006, 0.005, 0.16, 10]} />
        <meshPhysicalMaterial color="#e0be6e" roughness={0.18} metalness={0.92} clearcoat={0.5} />
      </mesh>
      {/* Crisp faceted 3D star */}
      <mesh geometry={starGeom} position={[0, 0.21, 0]} castShadow>
        <meshPhysicalMaterial color={color} roughness={0.16} metalness={0.78} clearcoat={0.85} clearcoatRoughness={0.1} />
      </mesh>
    </group>
  );
}

/* ── 9. Glossy Maraschino Cherry with Dimpled Top & Arched Stem ── */
function RealisticCherry({ color }) {
  const { bodyGeom, stemGeom } = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.001, 0.0),
      new THREE.Vector2(0.048, 0.008),
      new THREE.Vector2(0.082, 0.036),
      new THREE.Vector2(0.094, 0.078),
      new THREE.Vector2(0.088, 0.12),
      new THREE.Vector2(0.062, 0.146),
      new THREE.Vector2(0.028, 0.144),
      new THREE.Vector2(0.001, 0.132),
    ];
    const body = new THREE.LatheGeometry(pts, 32);
    body.computeVertexNormals();

    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.134, 0),
      new THREE.Vector3(0.012, 0.195, 0.008),
      new THREE.Vector3(0.048, 0.255, 0.018),
      new THREE.Vector3(0.092, 0.285, 0.022),
    ]);
    const stem = new THREE.TubeGeometry(curve, 16, 0.0055, 6, false);
    return { bodyGeom: body, stemGeom: stem };
  }, []);

  useEffect(() => {
    return () => {
      bodyGeom.dispose();
      stemGeom.dispose();
    };
  }, [bodyGeom, stemGeom]);

  return (
    <group>
      <mesh geometry={bodyGeom} castShadow>
        <meshPhysicalMaterial color={color} roughness={0.07} clearcoat={1} clearcoatRoughness={0.04} sheen={0.2} sheenColor="#ff5566" />
      </mesh>
      <mesh geometry={stemGeom} castShadow>
        <meshStandardMaterial color="#4b5a28" roughness={0.6} />
      </mesh>
      <mesh position={[0.092, 0.285, 0.022]}>
        <sphereGeometry args={[0.008, 6, 6]} />
        <meshStandardMaterial color="#3c4620" roughness={0.7} />
      </mesh>
    </group>
  );
}

/* ── 10. Belgian Chocolate Truffle (Hazelnut-Crusted in Gold Paper Cup) ── */
function RealisticTruffle({ color }) {
  const { nibs, drizzleGeom } = useMemo(() => {
    const nibList = Array.from({ length: 28 }, (_, i) => {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / 28);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const r = 0.088;
      return {
        pos: [r * Math.sin(phi) * Math.cos(theta), 0.105 + r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta)],
        gold: i % 5 === 0,
      };
    });

    const dPts = [];
    for (let i = 0; i <= 28; i++) {
      const t = i / 28;
      const a = t * Math.PI * 3.5;
      const y = 0.125 + Math.sin(t * Math.PI) * 0.068;
      const rad = Math.sqrt(Math.max(0.001, 0.092 * 0.092 - (y - 0.105) * (y - 0.105)));
      dPts.push(new THREE.Vector3(Math.cos(a) * rad, y, Math.sin(a) * rad));
    }
    const drizzle = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(dPts), 40, 0.0055, 6, false);
    return { nibs: nibList, drizzleGeom: drizzle };
  }, []);

  useEffect(() => () => drizzleGeom.dispose(), [drizzleGeom]);

  return (
    <group>
      {/* Pleated dark-gold paper liner cup */}
      <mesh position={[0, 0.036, 0]} castShadow>
        <cylinderGeometry args={[0.105, 0.072, 0.072, 24, 1, true]} />
        <meshPhysicalMaterial color="#3b2619" roughness={0.65} metalness={0.18} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.072, 24]} />
        <meshStandardMaterial color="#2e1d13" roughness={0.8} />
      </mesh>
      {/* Rich chocolate truffle core */}
      <mesh position={[0, 0.105, 0]} castShadow>
        <sphereGeometry args={[0.09, 28, 22]} />
        <meshPhysicalMaterial color={color} roughness={0.28} clearcoat={0.65} clearcoatRoughness={0.18} />
      </mesh>
      {/* Roasted hazelnut & gold leaf crumbs */}
      {nibs.map((n, i) => (
        <mesh key={i} position={n.pos} rotation={[i, i * 1.3, 0]}>
          <dodecahedronGeometry args={[n.gold ? 0.011 : 0.014, 0]} />
          {n.gold ? (
            <meshPhysicalMaterial color="#e5c166" roughness={0.18} metalness={0.9} />
          ) : (
            <meshStandardMaterial color="#8c5a34" roughness={0.72} />
          )}
        </mesh>
      ))}
      {/* Glossy ganache swirl */}
      <mesh geometry={drizzleGeom}>
        <meshPhysicalMaterial color="#28140c" roughness={0.1} clearcoat={0.95} />
      </mesh>
    </group>
  );
}

/* ── 11. Ornate Royal Gold Cake Crown / Tiara ── */
function RealisticCrown({ color }) {
  const { archGeoms, peaks } = useMemo(() => {
    const count = 6;
    const r = 0.145;
    const arches = [];
    const peakList = [];
    for (let i = 0; i < count; i++) {
      const a0 = (i / count) * Math.PI * 2;
      const aMid = ((i + 0.5) / count) * Math.PI * 2;
      const a1 = ((i + 1) / count) * Math.PI * 2;
      const p0 = new THREE.Vector3(Math.cos(a0) * r, 0.04, Math.sin(a0) * r);
      const pPeak = new THREE.Vector3(Math.cos(aMid) * (r * 1.12), 0.165, Math.sin(aMid) * (r * 1.12));
      const p1 = new THREE.Vector3(Math.cos(a1) * r, 0.04, Math.sin(a1) * r);
      const curve = new THREE.CatmullRomCurve3([
        p0,
        new THREE.Vector3(Math.cos((a0 + aMid) / 2) * (r * 1.04), 0.115, Math.sin((a0 + aMid) / 2) * (r * 1.04)),
        pPeak,
        new THREE.Vector3(Math.cos((aMid + a1) / 2) * (r * 1.04), 0.115, Math.sin((aMid + a1) / 2) * (r * 1.04)),
        p1,
      ]);
      arches.push(new THREE.TubeGeometry(curve, 18, 0.01, 8, false));
      peakList.push({
        pos: [pPeak.x, pPeak.y + 0.015, pPeak.z],
        gemPos: [Math.cos(aMid) * (r + 0.008), 0.025, Math.sin(aMid) * (r + 0.008)],
      });
    }
    return { archGeoms: arches, peaks: peakList };
  }, []);

  useEffect(() => {
    return () => archGeoms.forEach((g) => g.dispose());
  }, [archGeoms]);

  return (
    <group>
      {/* Metallic base band */}
      <mesh position={[0, 0.024, 0]} castShadow>
        <cylinderGeometry args={[0.148, 0.142, 0.048, 36, 1, true]} />
        <meshPhysicalMaterial color={color} roughness={0.18} metalness={0.92} clearcoat={0.6} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.048, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.148, 0.009, 8, 36]} />
        <meshPhysicalMaterial color={color} roughness={0.16} metalness={0.94} clearcoat={0.7} />
      </mesh>
      <mesh position={[0, 0.006, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.142, 0.009, 8, 36]} />
        <meshPhysicalMaterial color={color} roughness={0.16} metalness={0.94} clearcoat={0.7} />
      </mesh>
      {/* Sculpted royal arches & pearl-tipped peaks */}
      {archGeoms.map((g, i) => (
        <mesh key={i} geometry={g} castShadow>
          <meshPhysicalMaterial color={color} roughness={0.18} metalness={0.92} clearcoat={0.65} />
        </mesh>
      ))}
      {peaks.map((pk, i) => (
        <React.Fragment key={'pk' + i}>
          <mesh position={pk.pos} castShadow>
            <sphereGeometry args={[0.018, 14, 12]} />
            <meshPhysicalMaterial color="#fffaf5" roughness={0.1} clearcoat={1} iridescence={0.6} />
          </mesh>
          <mesh position={pk.gemPos}>
            <octahedronGeometry args={[0.012, 0]} />
            <meshPhysicalMaterial color="#ffffff" roughness={0.05} metalness={0.2} clearcoat={1} />
          </mesh>
        </React.Fragment>
      ))}
    </group>
  );
}

/* ── 12. Botanical Sculpted Sugar Leaf Sprig ── */
function RealisticLeaf({ color }) {
  const { leafGeom, stemGeom } = useMemo(() => {
    const rows = 10;
    const cols = 8;
    const verts = [];
    const idx = [];
    for (let i = 0; i <= rows; i++) {
      for (let j = 0; j <= cols; j++) {
        const t = i / rows;
        const u = (j / cols) * 2 - 1;
        const width = 0.044 * Math.sin(Math.PI * Math.pow(t, 0.72));
        const x = u * width;
        const y = t * 0.13;
        // Midrib V-crease + natural gentle droop along length
        const crease = Math.abs(u) * 0.008;
        const arch = -0.022 * t * t;
        verts.push(x, y, crease + arch);
      }
    }
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        const a = i * (cols + 1) + j;
        const b = a + cols + 1;
        idx.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
    const lg = new THREE.BufferGeometry();
    lg.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    lg.setIndex(idx);
    lg.computeVertexNormals();

    const sc = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.01, -0.04),
      new THREE.Vector3(0.005, 0.02, 0.04),
      new THREE.Vector3(-0.004, 0.024, 0.13),
    ]);
    const sg = new THREE.TubeGeometry(sc, 14, 0.005, 6, false);
    return { leafGeom: lg, stemGeom: sg };
  }, []);

  useEffect(() => {
    return () => {
      leafGeom.dispose();
      stemGeom.dispose();
    };
  }, [leafGeom, stemGeom]);

  const leaves = [
    { pos: [0, 0.022, 0.12], rot: [1.32, 0, 0], scl: 1.05 },
    { pos: [0.006, 0.02, 0.06], rot: [1.26, 0.72, -0.25], scl: 0.95 },
    { pos: [-0.006, 0.02, 0.055], rot: [1.26, -0.72, 0.25], scl: 0.95 },
    { pos: [0.005, 0.016, 0.005], rot: [1.22, 1.05, -0.32], scl: 0.82 },
    { pos: [-0.005, 0.016, 0.0], rot: [1.22, -1.05, 0.32], scl: 0.82 },
  ];

  return (
    <group>
      <mesh geometry={stemGeom} castShadow>
        <meshStandardMaterial color="#465e41" roughness={0.7} />
      </mesh>
      {leaves.map((lf, i) => (
        <mesh key={i} geometry={leafGeom} position={lf.pos} rotation={lf.rot} scale={lf.scl} castShadow>
          <meshPhysicalMaterial
            color={color}
            roughness={0.52}
            clearcoat={0.12}
            sheen={0.5}
            sheenRoughness={0.5}
            sheenColor="#c8e0c2"
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </group>
  );
}

/* ── 13. Graduation Cap (Mortarboard with Draped Gold Tassel) ── */
function RealisticGradCap({ color }) {
  const tasselCordGeom = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.105, 0),
      new THREE.Vector3(0.06, 0.106, 0.045),
      new THREE.Vector3(0.125, 0.102, 0.095),
      new THREE.Vector3(0.155, 0.088, 0.125),
      new THREE.Vector3(0.162, 0.045, 0.132),
      new THREE.Vector3(0.165, 0.008, 0.136),
    ]);
    return new THREE.TubeGeometry(curve, 24, 0.0045, 6, false);
  }, []);

  useEffect(() => () => tasselCordGeom.dispose(), [tasselCordGeom]);

  return (
    <group>
      {/* Fitted skullcap base */}
      <mesh position={[0, 0.042, 0]} castShadow>
        <cylinderGeometry args={[0.102, 0.114, 0.084, 32]} />
        <meshPhysicalMaterial color={color} roughness={0.58} sheen={0.55} sheenRoughness={0.5} sheenColor="#555566" />
      </mesh>
      {/* Crisp square mortarboard tilted slightly */}
      <group position={[0, 0.092, 0]} rotation={[0.04, Math.PI / 4, -0.03]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.29, 0.015, 0.29]} />
          <meshPhysicalMaterial color={color} roughness={0.52} sheen={0.6} sheenRoughness={0.45} sheenColor="#666677" />
        </mesh>
        {/* Center gold-trimmed button */}
        <mesh position={[0, 0.011, 0]}>
          <cylinderGeometry args={[0.015, 0.015, 0.008, 16]} />
          <meshPhysicalMaterial color="#e6c166" roughness={0.22} metalness={0.85} />
        </mesh>
      </group>
      {/* Draped golden tassel cord & hanging fringe */}
      <mesh geometry={tasselCordGeom} castShadow>
        <meshPhysicalMaterial color="#e6c166" roughness={0.28} metalness={0.78} />
      </mesh>
      <mesh position={[0.165, 0.016, 0.136]}>
        <sphereGeometry args={[0.009, 10, 10]} />
        <meshPhysicalMaterial color="#e6c166" roughness={0.2} metalness={0.88} />
      </mesh>
      <mesh position={[0.166, -0.006, 0.137]} castShadow>
        <cylinderGeometry args={[0.006, 0.015, 0.038, 14]} />
        <meshPhysicalMaterial color="#e8c468" roughness={0.35} metalness={0.72} />
      </mesh>
    </group>
  );
}

/* ── 14. Rolled Graduation Diploma Scroll with Satin Ribbon ── */
function RealisticDiploma({ color }) {
  return (
    <group position={[0, 0.036, 0]} rotation={[0, 0.35, 0]}>
      {/* Rolled ivory parchment scroll */}
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.034, 0.034, 0.29, 28]} />
        <meshPhysicalMaterial color="#fdf6e6" roughness={0.58} clearcoat={0.08} sheen={0.3} sheenColor="#ffffff" />
      </mesh>
      {/* Recessed dark spiral hollows at both ends */}
      {[-1, 1].map((s) => (
        <React.Fragment key={s}>
          <mesh position={[s * 0.145, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.025, 0.025, 0.004, 20]} />
            <meshStandardMaterial color="#cbb99b" roughness={0.85} />
          </mesh>
          <mesh position={[s * 0.147, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.014, 0.014, 0.004, 16]} />
            <meshStandardMaterial color="#6e5a44" roughness={0.92} />
          </mesh>
        </React.Fragment>
      ))}
      {/* Satin ribbon wrap */}
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.037, 0.037, 0.038, 28]} />
        <meshPhysicalMaterial color={color} roughness={0.34} clearcoat={0.25} sheen={0.9} sheenColor="#ffffff" />
      </mesh>
      {/* Ribbon knot & two draping ends */}
      <mesh position={[0, 0.036, 0.014]} castShadow>
        <sphereGeometry args={[0.015, 12, 10]} />
        <meshPhysicalMaterial color={color} roughness={0.32} sheen={0.9} sheenColor="#ffffff" />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={'t' + s} position={[s * 0.02, 0.016, 0.04]} rotation={[0.85, s * 0.35, s * 0.45]} castShadow>
          <boxGeometry args={[0.018, 0.068, 0.004]} />
          <meshPhysicalMaterial color={color} roughness={0.35} sheen={0.9} sheenColor="#ffffff" />
        </mesh>
      ))}
    </group>
  );
}

/* ── 15. Traditional Mehndi Dholki (Wooden Drum with Zigzag Ropes) ── */
function RealisticDholki({ color }) {
  const { barrelGeom, ropeGeoms } = useMemo(() => {
    // Bulging traditional dholak barrel profile
    const pts = [];
    const len = 0.28;
    for (let i = 0; i <= 18; i++) {
      const t = i / 18;
      const y = (t - 0.5) * len;
      const r = 0.074 + Math.sin(t * Math.PI) * 0.042;
      pts.push(new THREE.Vector2(r, y));
    }
    const barrel = new THREE.LatheGeometry(pts, 36);
    barrel.rotateZ(Math.PI / 2);
    barrel.computeVertexNormals();

    // Zigzag festive tension cords lacing around the barrel
    const cords = [];
    const strands = 12;
    for (let i = 0; i < strands; i++) {
      const a0 = (i / strands) * Math.PI * 2;
      const a1 = ((i + 0.5) / strands) * Math.PI * 2;
      const a2 = ((i + 1) / strands) * Math.PI * 2;
      const rEnd = 0.078;
      const rMid = 0.121;
      const c1 = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.132, Math.cos(a0) * rEnd, Math.sin(a0) * rEnd),
        new THREE.Vector3(0, Math.cos(a1) * rMid, Math.sin(a1) * rMid),
        new THREE.Vector3(0.132, Math.cos(a2) * rEnd, Math.sin(a2) * rEnd),
      ]);
      cords.push(new THREE.TubeGeometry(c1, 14, 0.0042, 5, false));
    }
    return { barrelGeom: barrel, ropeGeoms: cords };
  }, []);

  useEffect(() => {
    return () => {
      barrelGeom.dispose();
      ropeGeoms.forEach((g) => g.dispose());
    };
  }, [barrelGeom, ropeGeoms]);

  return (
    <group position={[0, 0.114, 0]} rotation={[0, 0.4, 0]}>
      {/* Lacquered wooden barrel */}
      <mesh geometry={barrelGeom} castShadow>
        <meshPhysicalMaterial color={color} roughness={0.32} clearcoat={0.62} clearcoatRoughness={0.2} />
      </mesh>
      {/* Stretched parchment drumheads on both sides */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.138, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.075, 0.075, 0.008, 32]} />
            <meshPhysicalMaterial color="#f5e6cb" roughness={0.65} clearcoat={0.08} />
          </mesh>
          {/* Decorative braided rim hoop */}
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.076, 0.009, 8, 28]} />
            <meshPhysicalMaterial color="#d92b5a" roughness={0.45} sheen={0.7} sheenColor="#ff8fb0" />
          </mesh>
          {/* Traditional dark resonance syahi circle on treble side */}
          {s === 1 && (
            <mesh position={[0, -0.005, 0]}>
              <cylinderGeometry args={[0.032, 0.032, 0.003, 24]} />
              <meshStandardMaterial color="#2a2420" roughness={0.82} />
            </mesh>
          )}
        </group>
      ))}
      {/* Festive golden zigzag lacing cords */}
      {ropeGeoms.map((g, i) => (
        <mesh key={i} geometry={g} castShadow>
          <meshPhysicalMaterial color={i % 2 === 0 ? '#f2c94c' : '#e02f68'} roughness={0.42} metalness={i % 2 === 0 ? 0.55 : 0.1} />
        </mesh>
      ))}
      {/* Center decorative gold gota belt */}
      <mesh rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[0.117, 0.007, 8, 32]} />
        <meshPhysicalMaterial color="#e8c15a" roughness={0.22} metalness={0.85} />
      </mesh>
    </group>
  );
}

/* ── 16. Lush Sugar Marigold (Genda Phool) for Mehndi & Mayun Cakes ── */
function RealisticMarigold({ color }) {
  const { petalGeom, palette } = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.quadraticCurveTo(0.022, 0.026, 0.015, 0.056);
    s.quadraticCurveTo(0.006, 0.068, 0, 0.06);
    s.quadraticCurveTo(-0.006, 0.068, -0.015, 0.056);
    s.quadraticCurveTo(-0.022, 0.026, 0, 0);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.004, bevelEnabled: false });
    g.computeVertexNormals();

    const base = new THREE.Color(color);
    const deep = '#' + base.clone().lerp(new THREE.Color('#c2410c'), 0.35).getHexString();
    const bright = '#' + base.clone().lerp(new THREE.Color('#fef08a'), 0.25).getHexString();
    return { petalGeom: g, palette: [deep, color, bright] };
  }, [color]);

  useEffect(() => () => petalGeom.dispose(), [petalGeom]);

  const rings = [
    { y: 0.02, r: 0.048, tilt: 1.15, count: 14, colIdx: 2 },
    { y: 0.036, r: 0.036, tilt: 0.85, count: 12, colIdx: 1 },
    { y: 0.05, r: 0.022, tilt: 0.55, count: 9, colIdx: 1 },
    { y: 0.06, r: 0.01, tilt: 0.28, count: 6, colIdx: 0 },
  ];

  return (
    <group>
      {/* Green calyx leaves underneath */}
      {Array.from({ length: 5 }, (_, i) => {
        const a = (i / 5) * Math.PI * 2;
        return (
          <mesh key={'l' + i} position={[Math.cos(a) * 0.048, 0.01, Math.sin(a) * 0.048]} rotation={[0, -a, 0.15]} scale={[1.4, 0.3, 0.7]}>
            <sphereGeometry args={[0.028, 8, 6]} />
            <meshPhysicalMaterial color="#3c6e38" roughness={0.62} />
          </mesh>
        );
      })}
      {/* Pom-pom marigold ruffled layers */}
      {rings.flatMap((ring, ri) =>
        Array.from({ length: ring.count }, (_, i) => {
          const a = (i / ring.count) * Math.PI * 2 + ri * 0.45;
          return (
            <mesh
              key={`${ri}-${i}`}
              geometry={petalGeom}
              position={[Math.cos(a) * ring.r, ring.y, Math.sin(a) * ring.r]}
              rotation={[ring.tilt, -a + Math.PI / 2, 0]}
              castShadow
            >
              <meshPhysicalMaterial
                color={palette[ring.colIdx]}
                roughness={0.55}
                sheen={0.85}
                sheenColor={palette[2]}
                side={THREE.DoubleSide}
              />
            </mesh>
          );
        })
      )}
    </group>
  );
}

/* ── 17. Engagement / Nikah Diamond Ring Topper ── */
function RealisticRing({ color }) {
  return (
    <group>
      {/* Delicate pearl-satin mount base */}
      <mesh position={[0, 0.009, 0]} castShadow>
        <cylinderGeometry args={[0.058, 0.068, 0.018, 28]} />
        <meshPhysicalMaterial color="#fff8f0" roughness={0.4} clearcoat={0.35} />
      </mesh>
      {/* Upright polished gold ring band */}
      <mesh position={[0, 0.092, 0]} castShadow>
        <torusGeometry args={[0.082, 0.013, 14, 40]} />
        <meshPhysicalMaterial color={color} roughness={0.14} metalness={0.94} clearcoat={0.75} />
      </mesh>
      {/* Solitaire setting collet + 4 gold prongs */}
      <mesh position={[0, 0.184, 0]} castShadow>
        <cylinderGeometry args={[0.026, 0.014, 0.022, 12]} />
        <meshPhysicalMaterial color={color} roughness={0.14} metalness={0.94} />
      </mesh>
      {[0, 1, 2, 3].map((i) => {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
        return (
          <mesh key={i} position={[Math.cos(a) * 0.026, 0.208, Math.sin(a) * 0.026]} rotation={[Math.sin(a) * 0.2, 0, -Math.cos(a) * 0.2]}>
            <cylinderGeometry args={[0.004, 0.0045, 0.036, 8]} />
            <meshPhysicalMaterial color={color} roughness={0.12} metalness={0.95} />
          </mesh>
        );
      })}
      {/* Sparkling multi-faceted diamond solitaire */}
      <mesh position={[0, 0.214, 0]} scale={[1.15, 0.85, 1.15]} castShadow>
        <octahedronGeometry args={[0.038, 1]} />
        <meshPhysicalMaterial
          color="#f8fcff"
          roughness={0.02}
          metalness={0.12}
          clearcoat={1}
          clearcoatRoughness={0.02}
          iridescence={1}
          iridescenceIOR={1.8}
          reflectivity={1}
        />
      </mesh>
    </group>
  );
}

/* ── 18. Nikah / Festive Gold Crescent Moon & Hanging Star Topper ── */
function RealisticCrescent({ color }) {
  const { moonGeom, starGeom } = useMemo(() => {
    const shape = new THREE.Shape();
    const outerR = 0.14;
    const innerR = 0.108;
    const offset = 0.058;
    const pts = [];
    // Outer arc
    for (let i = 0; i <= 32; i++) {
      const a = -Math.PI * 0.72 + (i / 32) * (Math.PI * 1.44);
      pts.push([Math.cos(a) * outerR, Math.sin(a) * outerR]);
    }
    // Inner arc back
    for (let i = 32; i >= 0; i--) {
      const a = -Math.PI * 0.62 + (i / 32) * (Math.PI * 1.24);
      pts.push([offset + Math.cos(a) * innerR, Math.sin(a) * innerR]);
    }
    shape.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) shape.lineTo(pts[i][0], pts[i][1]);
    shape.closePath();
    const mg = new THREE.ExtrudeGeometry(shape, {
      depth: 0.016,
      bevelEnabled: true,
      bevelSize: 0.005,
      bevelThickness: 0.005,
      bevelSegments: 2,
    });
    mg.translate(0, 0, -0.008);
    mg.computeVertexNormals();

    // Miniature faceted star inside crescent
    const sPts = [];
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
      const r = i % 2 === 0 ? 0.036 : 0.016;
      sPts.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    const pos = [];
    for (let i = 0; i < 10; i++) {
      const p1 = sPts[i];
      const p2 = sPts[(i + 1) % 10];
      pos.push(0, 0, 0.012, p1[0], p1[1], 0, p2[0], p2[1], 0);
      pos.push(0, 0, -0.012, p2[0], p2[1], 0, p1[0], p1[1], 0);
    }
    const sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    sg.computeVertexNormals();

    return { moonGeom: mg, starGeom: sg };
  }, []);

  useEffect(() => {
    return () => {
      moonGeom.dispose();
      starGeom.dispose();
    };
  }, [moonGeom, starGeom]);

  return (
    <group>
      {/* Delicate topper stem pin */}
      <mesh position={[0, 0.06, 0]} castShadow>
        <cylinderGeometry args={[0.006, 0.005, 0.12, 10]} />
        <meshPhysicalMaterial color={color} roughness={0.16} metalness={0.92} clearcoat={0.6} />
      </mesh>
      {/* Sculpted crescent moon */}
      <mesh geometry={moonGeom} position={[0, 0.24, 0]} rotation={[0, 0, -0.22]} castShadow>
        <meshPhysicalMaterial color={color} roughness={0.16} metalness={0.92} clearcoat={0.8} clearcoatRoughness={0.1} />
      </mesh>
      {/* Hanging tiny chain + faceted star */}
      <mesh position={[0.048, 0.285, 0]}>
        <cylinderGeometry args={[0.0022, 0.0022, 0.065, 6]} />
        <meshPhysicalMaterial color={color} roughness={0.18} metalness={0.9} />
      </mesh>
      <mesh geometry={starGeom} position={[0.048, 0.245, 0]} castShadow>
        <meshPhysicalMaterial color="#f5dc88" roughness={0.14} metalness={0.92} clearcoat={0.85} />
      </mesh>
    </group>
  );
}

/* ── 19. Sculpted 3D Princess / Barbie Doll Topper ── */
function RealisticPrincessDoll({ color = '#f28cb1', accentColor = '#fff6f9', withMiniSkirt = true, scale = 1 }) {
  const { bodiceGeom, leftArmGeom, rightArmGeom, hairStrands, miniSkirtGeom, faceTex, trimColor } = useMemo(() => {
    const base = new THREE.Color(color || '#f28cb1');
    const trim = accentColor || '#' + base.clone().lerp(new THREE.Color('#ffffff'), 0.65).getHexString();

    // Sculpted sweetheart corset bodice (waist -> bust -> collar)
    const bPts = [
      new THREE.Vector2(0.088, 0.0),
      new THREE.Vector2(0.072, 0.055),
      new THREE.Vector2(0.078, 0.11),
      new THREE.Vector2(0.104, 0.175),
      new THREE.Vector2(0.112, 0.225),
      new THREE.Vector2(0.092, 0.258),
      new THREE.Vector2(0.055, 0.268),
      new THREE.Vector2(0.001, 0.27),
    ];
    const bodice = new THREE.LatheGeometry(bPts, 28);
    bodice.computeVertexNormals();

    // Left arm gracefully resting at hip/waist
    const lCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.105, 0.25, 0.0),
      new THREE.Vector3(-0.175, 0.165, 0.025),
      new THREE.Vector3(-0.155, 0.075, 0.055),
      new THREE.Vector3(-0.095, 0.045, 0.06),
    ]);
    const leftArm = new THREE.TubeGeometry(lCurve, 18, 0.023, 10, false);

    // Right arm delicately poised outward like a princess wave
    const rCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.105, 0.25, 0.0),
      new THREE.Vector3(0.18, 0.185, 0.03),
      new THREE.Vector3(0.225, 0.135, 0.075),
      new THREE.Vector3(0.235, 0.165, 0.105),
    ]);
    const rightArm = new THREE.TubeGeometry(rCurve, 18, 0.023, 10, false);

    // Flowing wavy princess hair strands cascading behind shoulders
    const strands = Array.from({ length: 11 }, (_, i) => {
      const t = (i / 10) * 2 - 1; // -1..1
      const spreadX = t * 0.125;
      const backZ = -0.055 - (1 - Math.abs(t)) * 0.055;
      const c = new THREE.CatmullRomCurve3([
        new THREE.Vector3(spreadX * 0.6, 0.455, backZ * 0.5),
        new THREE.Vector3(spreadX * 0.95, 0.36, backZ - 0.02),
        new THREE.Vector3(spreadX * 1.15, 0.24, backZ - 0.035 + Math.sin(i) * 0.014),
        new THREE.Vector3(spreadX * 1.05, 0.12, backZ - 0.015),
      ]);
      return new THREE.TubeGeometry(c, 16, 0.024, 8, false);
    });

    // Optional mini ruffled ballgown tutu skirt (for standalone topper on round/square/heart cakes)
    let mSkirt = null;
    if (withMiniSkirt) {
      const radialSegs = 48;
      const heightSegs = 12;
      const h = 0.26;
      const verts = [];
      const idx = [];
      for (let yIdx = 0; yIdx <= heightSegs; yIdx++) {
        const v = yIdx / heightSegs; // 0 = hem, 1 = waist
        const baseR = 0.088 + (0.28 - 0.088) * Math.pow(1 - v, 0.72);
        for (let xIdx = 0; xIdx <= radialSegs; xIdx++) {
          const theta = (xIdx / radialSegs) * Math.PI * 2;
          const pleat = 0.02 * (1 - v) * Math.sin(theta * 12);
          const r = baseR + pleat;
          verts.push(Math.cos(theta) * r, v * h, Math.sin(theta) * r);
        }
      }
      for (let yIdx = 0; yIdx < heightSegs; yIdx++) {
        for (let xIdx = 0; xIdx < radialSegs; xIdx++) {
          const a = yIdx * (radialSegs + 1) + xIdx;
          const b = a + radialSegs + 1;
          idx.push(a, a + 1, b, b, a + 1, b + 1);
        }
      }
      mSkirt = new THREE.BufferGeometry();
      mSkirt.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
      mSkirt.setIndex(idx);
      mSkirt.computeVertexNormals();
    }

    // Delicate painted porcelain doll face texture
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    let fTex = null;
    if (ctx) {
      ctx.fillStyle = '#f3cab2';
      ctx.fillRect(0, 0, 512, 256);

      // Front of sphere UV sits around u = 0.25 (x = 128) or u = 0.5 depending on rotation;
      // center at x = 256 and rotate head Y by -Math.PI/2 so x=256 faces +Z cleanly.
      const cx = 256;
      const cy = 132;

      // Soft rosy cheek blush
      [-34, 34].forEach((dx) => {
        const g = ctx.createRadialGradient(cx + dx, cy + 16, 2, cx + dx, cy + 16, 20);
        g.addColorStop(0, 'rgba(232, 128, 148, 0.42)');
        g.addColorStop(1, 'rgba(232, 128, 148, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx + dx, cy + 16, 20, 0, Math.PI * 2);
        ctx.fill();
      });

      // Delicate arched eyebrows
      ctx.strokeStyle = '#6e472b';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      [-24, 24].forEach((dx) => {
        const dir = dx < 0 ? -1 : 1;
        ctx.beginPath();
        ctx.moveTo(cx + dx - 12 * dir, cy - 17);
        ctx.quadraticCurveTo(cx + dx, cy - 24, cx + dx + 12 * dir, cy - 15);
        ctx.stroke();
      });

      // Expressive doll eyes with iris, pupil, lashes & sparkle catchlight
      [-23, 23].forEach((dx) => {
        // White sclera
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(cx + dx, cy - 2, 11, 8.5, 0, 0, Math.PI * 2);
        ctx.fill();
        // Warm hazel/blue iris
        ctx.fillStyle = '#4e7ca8';
        ctx.beginPath();
        ctx.arc(cx + dx, cy - 2, 6.2, 0, Math.PI * 2);
        ctx.fill();
        // Pupil
        ctx.fillStyle = '#1b1412';
        ctx.beginPath();
        ctx.arc(cx + dx, cy - 2, 3.4, 0, Math.PI * 2);
        ctx.fill();
        // Catchlight sparkle
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(cx + dx - 2.2, cy - 4.2, 2.0, 0, Math.PI * 2);
        ctx.fill();
        // Upper curved eyeliner & winged lash
        ctx.strokeStyle = '#241714';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(cx + dx, cy + 1, 11.5, Math.PI * 1.12, Math.PI * 1.88);
        ctx.stroke();
      });

      // Subtle nose highlight
      ctx.fillStyle = 'rgba(210, 152, 128, 0.55)';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 11, 3.5, 2.2, 0, 0, Math.PI * 2);
      ctx.fill();

      // Sweet smiling rose-pink lips
      ctx.fillStyle = '#d96b88';
      ctx.beginPath();
      ctx.moveTo(cx - 12, cy + 25);
      ctx.quadraticCurveTo(cx - 5, cy + 20, cx, cy + 23);
      ctx.quadraticCurveTo(cx + 5, cy + 20, cx + 12, cy + 25);
      ctx.quadraticCurveTo(cx, cy + 35, cx - 12, cy + 25);
      ctx.fill();

      ctx.strokeStyle = 'rgba(145, 42, 70, 0.55)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(cx - 10, cy + 25.5);
      ctx.quadraticCurveTo(cx, cy + 29, cx + 10, cy + 25.5);
      ctx.stroke();

      fTex = new THREE.CanvasTexture(canvas);
      fTex.colorSpace = THREE.SRGBColorSpace;
      fTex.needsUpdate = true;
    }

    return {
      bodiceGeom: bodice,
      leftArmGeom: leftArm,
      rightArmGeom: rightArm,
      hairStrands: strands,
      miniSkirtGeom: mSkirt,
      faceTex: fTex,
      trimColor: trim,
    };
  }, [color, accentColor, withMiniSkirt]);

  useEffect(() => {
    return () => {
      bodiceGeom.dispose();
      leftArmGeom.dispose();
      rightArmGeom.dispose();
      hairStrands.forEach((g) => g.dispose());
      if (miniSkirtGeom) miniSkirtGeom.dispose();
      if (faceTex) faceTex.dispose();
    };
  }, [bodiceGeom, leftArmGeom, rightArmGeom, hairStrands, miniSkirtGeom, faceTex]);

  const yOffset = withMiniSkirt ? 0.25 : 0;
  const skinMat = { color: '#f3cab2', roughness: 0.42, clearcoat: 0.14, sheen: 0.35, sheenColor: '#ffe8dc' };
  const hairColor = '#e2b254';

  return (
    <group scale={scale}>
      {/* Mini ballgown tutu base when placed as standalone topper */}
      {withMiniSkirt && miniSkirtGeom && (
        <group>
          <mesh geometry={miniSkirtGeom} castShadow receiveShadow>
            <meshPhysicalMaterial color={color} roughness={0.38} clearcoat={0.22} sheen={0.75} sheenColor={trimColor} side={THREE.DoubleSide} />
          </mesh>
          {/* Hem pearl border */}
          {Array.from({ length: 18 }, (_, i) => {
            const a = (i / 18) * Math.PI * 2;
            return (
              <mesh key={'hp' + i} position={[Math.cos(a) * 0.275, 0.015, Math.sin(a) * 0.275]}>
                <sphereGeometry args={[0.018, 8, 8]} />
                <meshPhysicalMaterial color={trimColor} roughness={0.2} clearcoat={0.85} />
              </mesh>
            );
          })}
        </group>
      )}

      <group position={[0, yOffset, 0]}>
        {/* Ruffled waist peplum petals & pearl waist belt */}
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return (
            <mesh
              key={'pep' + i}
              position={[Math.cos(a) * 0.098, 0.015, Math.sin(a) * 0.098]}
              rotation={[0.48, -a + Math.PI / 2, 0]}
              scale={[1.25, 0.55, 0.85]}
              castShadow
            >
              <sphereGeometry args={[0.044, 12, 10]} />
              <meshPhysicalMaterial color={trimColor} roughness={0.44} clearcoat={0.2} sheen={0.65} sheenColor="#ffffff" />
            </mesh>
          );
        })}
        <mesh position={[0, 0.035, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.082, 0.014, 10, 28]} />
          <meshPhysicalMaterial color="#fff9f0" roughness={0.18} clearcoat={0.9} iridescence={0.4} />
        </mesh>

        {/* Sculpted fitted corset bodice */}
        <mesh geometry={bodiceGeom} castShadow>
          <meshPhysicalMaterial color={color} roughness={0.34} clearcoat={0.28} sheen={0.85} sheenColor={trimColor} />
        </mesh>

        {/* Sweetheart pearl neckline trim */}
        {Array.from({ length: 14 }, (_, i) => {
          const a = (i / 14) * Math.PI * 2;
          return (
            <mesh key={'nk' + i} position={[Math.cos(a) * 0.098, 0.242 - Math.abs(Math.cos(a)) * 0.012, Math.sin(a) * 0.098]}>
              <sphereGeometry args={[0.012, 8, 8]} />
              <meshPhysicalMaterial color="#fffaf2" roughness={0.15} clearcoat={0.95} />
            </mesh>
          );
        })}

        {/* Off-shoulder puffed satin cap sleeves */}
        {[-1, 1].map((s) => (
          <mesh key={'slv' + s} position={[s * 0.112, 0.248, 0]} scale={[1.1, 0.82, 0.95]} castShadow>
            <sphereGeometry args={[0.04, 14, 12]} />
            <meshPhysicalMaterial color={trimColor} roughness={0.38} clearcoat={0.25} sheen={0.8} sheenColor="#ffffff" />
          </mesh>
        ))}

        {/* Upper chest, shoulders & slender neck */}
        <mesh position={[0, 0.272, 0]} scale={[1.25, 0.55, 0.85]} castShadow>
          <sphereGeometry args={[0.082, 18, 14]} />
          <meshPhysicalMaterial {...skinMat} />
        </mesh>
        <mesh position={[0, 0.335, 0]} castShadow>
          <cylinderGeometry args={[0.032, 0.038, 0.09, 16]} />
          <meshPhysicalMaterial {...skinMat} />
        </mesh>
        {/* Delicate pearl necklace */}
        <mesh position={[0, 0.305, 0.004]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.042, 0.006, 8, 24]} />
          <meshPhysicalMaterial color="#fffdf8" roughness={0.12} clearcoat={1} />
        </mesh>

        {/* Graceful posed arms & delicate hands */}
        <mesh geometry={leftArmGeom} castShadow>
          <meshPhysicalMaterial {...skinMat} />
        </mesh>
        <mesh position={[-0.095, 0.045, 0.06]}>
          <sphereGeometry args={[0.022, 10, 10]} />
          <meshPhysicalMaterial {...skinMat} />
        </mesh>
        <mesh geometry={rightArmGeom} castShadow>
          <meshPhysicalMaterial {...skinMat} />
        </mesh>
        <mesh position={[0.235, 0.165, 0.105]}>
          <sphereGeometry args={[0.022, 10, 10]} />
          <meshPhysicalMaterial {...skinMat} />
        </mesh>

        {/* Sculpted oval head with painted porcelain doll face facing +Z */}
        <mesh position={[0, 0.435, 0.004]} rotation={[0, -Math.PI / 2, 0]} scale={[0.92, 1.08, 0.94]} castShadow>
          <sphereGeometry args={[0.098, 28, 22]} />
          <meshPhysicalMaterial map={faceTex} color="#ffffff" roughness={0.4} clearcoat={0.14} sheen={0.3} sheenColor="#ffe8dc" />
        </mesh>

        {/* Voluminous princess hair: crown cap, side-swept bangs, royal bun & flowing locks */}
        <mesh position={[0, 0.452, -0.012]} scale={[1.02, 1.06, 1.04]} castShadow>
          <sphereGeometry args={[0.102, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
          <meshPhysicalMaterial color={hairColor} roughness={0.42} clearcoat={0.22} sheen={0.9} sheenColor="#fff1c4" />
        </mesh>
        {/* Side-swept bangs framing face */}
        <mesh position={[-0.042, 0.495, 0.058]} rotation={[0.25, 0.35, -0.42]} scale={[1.3, 0.65, 0.7]} castShadow>
          <sphereGeometry args={[0.052, 14, 12]} />
          <meshPhysicalMaterial color={hairColor} roughness={0.42} clearcoat={0.2} sheen={0.85} sheenColor="#fff1c4" />
        </mesh>
        <mesh position={[0.052, 0.492, 0.052]} rotation={[0.2, -0.4, 0.45]} scale={[1.15, 0.6, 0.68]} castShadow>
          <sphereGeometry args={[0.046, 14, 12]} />
          <meshPhysicalMaterial color={hairColor} roughness={0.42} clearcoat={0.2} sheen={0.85} sheenColor="#fff1c4" />
        </mesh>
        {/* High royal princess updo bun */}
        <mesh position={[0, 0.562, -0.025]} scale={[1.05, 0.88, 1.0]} castShadow>
          <sphereGeometry args={[0.068, 20, 16]} />
          <meshPhysicalMaterial color={hairColor} roughness={0.4} clearcoat={0.25} sheen={0.9} sheenColor="#fff1c4" />
        </mesh>
        {/* Flowing wavy back locks */}
        {hairStrands.map((g, i) => (
          <mesh key={'hs' + i} geometry={g} castShadow>
            <meshPhysicalMaterial color={hairColor} roughness={0.44} clearcoat={0.2} sheen={0.85} sheenColor="#fff1c4" />
          </mesh>
        ))}

        {/* Sparkling golden crystal princess tiara */}
        <group position={[0, 0.545, 0.036]} rotation={[-0.22, 0, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.062, 0.0065, 8, 24, Math.PI]} />
            <meshPhysicalMaterial color="#ecc76b" roughness={0.14} metalness={0.92} clearcoat={0.8} />
          </mesh>
          {[-0.45, -0.22, 0, 0.22, 0.45].map((ang, i) => {
            const peakH = i === 2 ? 0.042 : i === 1 || i === 3 ? 0.028 : 0.018;
            return (
              <group key={'tg' + i} position={[Math.sin(ang) * 0.06, peakH * 0.5, Math.cos(ang) * 0.06 - 0.06]}>
                <mesh>
                  <coneGeometry args={[0.008, peakH, 5]} />
                  <meshPhysicalMaterial color="#ecc76b" roughness={0.14} metalness={0.92} clearcoat={0.8} />
                </mesh>
                <mesh position={[0, peakH * 0.52, 0.003]}>
                  <octahedronGeometry args={[i === 2 ? 0.011 : 0.007, 0]} />
                  <meshPhysicalMaterial color="#ffffff" roughness={0.05} metalness={0.2} clearcoat={1} iridescence={0.8} />
                </mesh>
              </group>
            );
          })}
        </group>
      </group>
    </group>
  );
}

/* ── 20. Hajj & Umrah 3D Kaaba Centerpiece with Gold Kiswah, Signpost & Tasbeeh ── */
function RealisticKaaba({ color = '#18181b' }) {
  const { signTex, tasbeehPts } = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 192;
    const ctx = canvas.getContext('2d');
    let tex = null;
    if (ctx) {
      ctx.fillStyle = '#5c3b22';
      ctx.fillRect(0, 0, 256, 192);
      ctx.fillStyle = '#f5d782';
      ctx.font = '700 38px "DM Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('MAKKAH', 128, 36);
      ctx.fillText('MADINA', 128, 96);
      ctx.fillText('HAJJ', 128, 156);
      tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.needsUpdate = true;
    }
    const beads = Array.from({ length: 13 }, (_, i) => {
      const t = i / 12;
      const a = -0.7 + t * 2.1;
      return [Math.cos(a) * 0.165, 0.016, Math.sin(a) * 0.165];
    });
    return { signTex: tex, tasbeehPts: beads };
  }, []);

  useEffect(() => () => { if (signTex) signTex.dispose(); }, [signTex]);

  return (
    <group>
      {/* Marble plinth base (Shadherwan) */}
      <mesh position={[0, 0.012, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.27, 0.024, 0.27]} />
        <meshPhysicalMaterial color="#f2ece2" roughness={0.3} clearcoat={0.35} />
      </mesh>
      {/* Main velvet-black Kiswah Kaaba cube */}
      <mesh position={[0, 0.145, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.23, 0.25, 0.23]} />
        <meshPhysicalMaterial color={color} roughness={0.78} sheen={0.45} sheenColor="#2f2a24" />
      </mesh>
      {/* Gleaming gold Hizam calligraphy band around upper third */}
      <mesh position={[0, 0.205, 0]}>
        <boxGeometry args={[0.236, 0.032, 0.236]} />
        <meshPhysicalMaterial color="#e5be5c" roughness={0.2} metalness={0.88} clearcoat={0.6} />
      </mesh>
      <mesh position={[0, 0.175, 0]}>
        <boxGeometry args={[0.234, 0.008, 0.234]} />
        <meshPhysicalMaterial color="#d4aa48" roughness={0.22} metalness={0.86} />
      </mesh>
      {/* Ornate Golden Kaaba Door (Bab al-Kaaba) on front face */}
      <mesh position={[0.032, 0.115, 0.117]} castShadow>
        <boxGeometry args={[0.056, 0.105, 0.008]} />
        <meshPhysicalMaterial color="#ecc76b" roughness={0.16} metalness={0.92} clearcoat={0.75} />
      </mesh>
      {/* Gold decorative medallions on sides */}
      {[-0.055, 0.055].map((x, i) => (
        <mesh key={'km' + i} position={[x, 0.13, 0.117]}>
          <octahedronGeometry args={[0.014, 0]} />
          <meshPhysicalMaterial color="#e6c166" roughness={0.18} metalness={0.9} />
        </mesh>
      ))}
      {/* Hajar al-Aswad silver frame at front-right corner */}
      <mesh position={[0.114, 0.085, 0.114]} rotation={[0, Math.PI / 4, 0]}>
        <torusGeometry args={[0.016, 0.0045, 8, 16]} />
        <meshPhysicalMaterial color="#d8dde4" roughness={0.14} metalness={0.95} />
      </mesh>

      {/* Miniature Makkah / Madina wooden signpost beside Kaaba */}
      <group position={[0.2, 0, -0.05]} rotation={[0, -0.35, 0]}>
        <mesh position={[0, 0.16, 0]} castShadow>
          <cylinderGeometry args={[0.009, 0.011, 0.32, 10]} />
          <meshStandardMaterial color="#5c3b22" roughness={0.75} />
        </mesh>
        {[0.27, 0.215, 0.16].map((y, idx) => (
          <mesh key={'sp' + idx} position={[idx % 2 === 0 ? 0.015 : -0.015, y, 0]} rotation={[0, idx * 0.14 - 0.1, 0]} castShadow>
            <boxGeometry args={[0.13, 0.038, 0.012]} />
            <meshPhysicalMaterial map={signTex} color="#ffffff" roughness={0.55} />
          </mesh>
        ))}
      </group>

      {/* Draped black & gold Tasbeeh prayer beads */}
      {tasbeehPts.map((pos, i) => (
        <mesh key={'tb' + i} position={pos} castShadow>
          <sphereGeometry args={[0.014, 10, 8]} />
          <meshPhysicalMaterial
            color={i % 4 === 0 ? '#e5be5c' : '#1b1a1e'}
            roughness={0.2}
            metalness={i % 4 === 0 ? 0.88 : 0.1}
            clearcoat={0.85}
          />
        </mesh>
      ))}
    </group>
  );
}

/* ── 21. Sculpted Segmented Belgian Chocolate Bar Topper ── */
function RealisticChocBar({ color = '#4a2617' }) {
  const squares = [];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 2; c++) {
      squares.push({ x: (c - 0.5) * 0.072, y: 0.065 + r * 0.072 });
    }
  }
  return (
    <group rotation={[-0.24, 0.15, 0.18]}>
      {/* Base chocolate slab */}
      <mesh position={[0, 0.135, 0]} castShadow>
        <boxGeometry args={[0.156, 0.23, 0.024]} />
        <meshPhysicalMaterial color={color} roughness={0.22} clearcoat={0.55} clearcoatRoughness={0.18} />
      </mesh>
      {/* 6 raised beveled chocolate squares */}
      {squares.map((sq, i) => (
        <mesh key={i} position={[sq.x, sq.y, 0.014]} castShadow>
          <boxGeometry args={[0.06, 0.06, 0.012]} />
          <meshPhysicalMaterial color={color} roughness={0.2} clearcoat={0.62} clearcoatRoughness={0.16} />
        </mesh>
      ))}
    </group>
  );
}

/* ── 22. Gold-Foil Ferrero Rocher / Chocolate Sphere in Fluted Cup ── */
function RealisticFerrero({ color = '#e2bd5d' }) {
  const isMetallicGold = color.toLowerCase() === '#e2bd5d' || color.toLowerCase() === '#d4af37';
  return (
    <group>
      {/* Dark fluted patisserie paper cup */}
      <mesh position={[0, 0.028, 0]} castShadow>
        <cylinderGeometry args={[0.088, 0.062, 0.056, 20]} />
        <meshStandardMaterial color="#3b2316" roughness={0.88} />
      </mesh>
      {/* Crinkled gold foil or smooth white/milk chocolate sphere */}
      <mesh position={[0, 0.095, 0]} castShadow>
        <icosahedronGeometry args={[0.076, isMetallicGold ? 2 : 4]} />
        <meshPhysicalMaterial
          color={color}
          roughness={isMetallicGold ? 0.22 : 0.18}
          metalness={isMetallicGold ? 0.88 : 0.04}
          clearcoat={0.75}
          clearcoatRoughness={0.14}
          flatShading={isMetallicGold}
        />
      </mesh>
      {/* Tiny signature white & gold oval sticker on top when gold foil */}
      {isMetallicGold && (
        <mesh position={[0, 0.172, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.35, 0.85, 1]}>
          <circleGeometry args={[0.026, 16]} />
          <meshStandardMaterial color="#fffaf0" roughness={0.45} />
        </mesh>
      )}
    </group>
  );
}

/* ── 23. Crisp Rolled Chocolate Wafer / Pocky Sticks Bundle ── */
function RealisticWafer({ color = '#5a3220' }) {
  const sticks = [
    { pos: [-0.032, 0.16, 0.01], rot: [0.12, 0.2, 0.22], len: 0.36 },
    { pos: [0.028, 0.18, -0.01], rot: [-0.1, -0.15, -0.16], len: 0.42 },
    { pos: [0.0, 0.14, 0.026], rot: [0.22, 0.1, -0.06], len: 0.32 },
  ];
  return (
    <group>
      {sticks.map((s, i) => (
        <group key={i} position={s.pos} rotation={s.rot}>
          <mesh castShadow>
            <cylinderGeometry args={[0.016, 0.016, s.len, 14]} />
            <meshPhysicalMaterial color={color} roughness={0.34} clearcoat={0.45} clearcoatRoughness={0.22} />
          </mesh>
          {/* Crisp biscuit core peek at top tip */}
          <mesh position={[0, s.len / 2 + 0.002, 0]}>
            <cylinderGeometry args={[0.013, 0.013, 0.008, 12]} />
            <meshStandardMaterial color="#d9b27c" roughness={0.8} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function DecorationShape({ object }) {
  switch (object.type) {
    case 'doll':
      return <RealisticPrincessDoll color={object.color} withMiniSkirt />;
    case 'kaaba':
      return <RealisticKaaba color={object.color} />;
    case 'chocbar':
      return <RealisticChocBar color={object.color} />;
    case 'ferrero':
      return <RealisticFerrero color={object.color} />;
    case 'wafer':
      return <RealisticWafer color={object.color} />;
    case 'flower':
      return <SugarRose color={object.color} />;
    case 'marigold':
      return <RealisticMarigold color={object.color} />;
    case 'dholki':
      return <RealisticDholki color={object.color} />;
    case 'gradcap':
      return <RealisticGradCap color={object.color} />;
    case 'diploma':
      return <RealisticDiploma color={object.color} />;
    case 'ring':
      return <RealisticRing color={object.color} />;
    case 'crescent':
      return <RealisticCrescent color={object.color} />;
    case 'candle':
      return <RealisticCandle color={object.color} />;
    case 'pearl':
      return <RealisticPearl color={object.color} />;
    case 'berry':
      return <RealisticBerry color={object.color} />;
    case 'bow':
      return <RealisticBow color={object.color} />;
    case 'butterfly':
      return <RealisticButterfly color={object.color} />;
    case 'macaron':
      return <RealisticMacaron color={object.color} />;
    case 'star':
      return <RealisticStar color={object.color} />;
    case 'cherry':
      return <RealisticCherry color={object.color} />;
    case 'truffle':
      return <RealisticTruffle color={object.color} />;
    case 'crown':
      return <RealisticCrown color={object.color} />;
    case 'leaf':
      return <RealisticLeaf color={object.color} />;
    default:
      return (
        <mesh castShadow>
          <icosahedronGeometry args={[0.12, 0]} />
          <meshPhysicalMaterial color={object.color} roughness={0.32} metalness={0.35} clearcoat={0.15} />
        </mesh>
      );
  }
}

/* ═══════════════════════════════════════════════════════════════
   CAKE GEOMETRY & LAYER/TOP COLOR CAPS
   ═══════════════════════════════════════════════════════════════ */

function createHeartShape(radius) {
  const sh = new THREE.Shape();
  const pts = [];
  for (let i = 0; i <= 120; i++) {
    const a = (i / 120) * Math.PI * 2;
    pts.push([
      ((16 * Math.pow(Math.sin(a), 3)) / 18) * radius,
      ((13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 18) * radius,
    ]);
  }
  sh.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) sh.lineTo(pts[i][0], pts[i][1]);
  sh.closePath();
  return sh;
}

/* ── Rounded cake tier geometry (centered lathe with smooth bevelled edges) ── */
function RoundedCakeGeometry({ radius, height = TIER_HEIGHT }) {
  const geom = useMemo(() => {
    const bevel = 0.035;
    const steps = 4;
    const pts = [new THREE.Vector2(0.0001, 0)];
    for (let i = 0; i <= steps; i++) {
      const a = -Math.PI / 2 + (i / steps) * (Math.PI / 2);
      pts.push(new THREE.Vector2(radius - bevel + Math.cos(a) * bevel, bevel + Math.sin(a) * bevel));
    }
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * (Math.PI / 2);
      pts.push(new THREE.Vector2(radius - bevel + Math.cos(a) * bevel, height - bevel + Math.sin(a) * bevel));
    }
    pts.push(new THREE.Vector2(0.0001, height));
    const g = new THREE.LatheGeometry(pts, 64);
    g.translate(0, -height / 2, 0);
    g.computeVertexNormals();
    return g;
  }, [radius, height]);

  useEffect(() => () => geom.dispose(), [geom]);

  return <primitive object={geom} attach="geometry" />;
}

/* ── Fluted Princess Ballgown Dome Skirt Geometry ── */
function DollSkirtGeometry({ radius = 0.92, height = 1.08, ribbed = false }) {
  const geom = useMemo(() => {
    const radialSegs = 72;
    const heightSegs = 28;
    const waistR = 0.135;
    const verts = [];
    const idx = [];

    for (let yIdx = 0; yIdx <= heightSegs; yIdx++) {
      const v = yIdx / heightSegs; // 0 = hem (bottom), 1 = waist (top)
      // Lush bell-shaped crinoline ballgown silhouette
      const bell = Math.pow(1 - v, 0.68) * (1 + 0.14 * Math.sin(v * Math.PI));
      const baseR = waistR + (radius - waistR) * bell;
      const pleatAmp = (ribbed ? 0.034 : 0.018) * (1 - v) * (1 - 0.35 * v);
      const pleatFreq = ribbed ? 22 : 14;
      for (let xIdx = 0; xIdx <= radialSegs; xIdx++) {
        const theta = (xIdx / radialSegs) * Math.PI * 2;
        const r = Math.max(0.05, baseR + pleatAmp * Math.sin(theta * pleatFreq + v * 0.35));
        verts.push(Math.cos(theta) * r, v * height, Math.sin(theta) * r);
      }
    }

    for (let yIdx = 0; yIdx < heightSegs; yIdx++) {
      for (let xIdx = 0; xIdx < radialSegs; xIdx++) {
        const a = yIdx * (radialSegs + 1) + xIdx;
        const b = a + radialSegs + 1;
        idx.push(a, a + 1, b, b, a + 1, b + 1);
      }
    }

    // Cap bottom cleanly so there are no underside holes
    const bottomCenter = verts.length / 3;
    verts.push(0, 0, 0);
    for (let xIdx = 0; xIdx < radialSegs; xIdx++) {
      idx.push(bottomCenter, xIdx + 1, xIdx);
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }, [radius, height, ribbed]);

  useEffect(() => () => geom.dispose(), [geom]);

  return <primitive object={geom} attach="geometry" />;
}

/* ── Princess Ballgown Dress Details (Rosette swirls, Lambeth pearl swags, ruffled hem & waist lace) ── */
function DollDressDetails({ radius, height, design, tierColor }) {
  const piping = design.piping || 'none';
  const pipingColor = design.pipingColor || '#fff8ed';
  const accentColor = design.topColor || pipingColor;
  const waistR = 0.135;

  const radiusAtV = (v) => {
    const bell = Math.pow(1 - v, 0.68) * (1 + 0.14 * Math.sin(v * Math.PI));
    return waistR + (radius - waistR) * bell;
  };

  return (
    <group>
      {/* Hem scalloped piping / pearl trim around bottom of ballgown */}
      {Array.from({ length: 44 }, (_, i) => {
        const a = (i / 44) * Math.PI * 2;
        const r = radius + 0.015;
        return (
          <mesh key={'hem' + i} position={[Math.cos(a) * r, 0.028, Math.sin(a) * r]} scale={[1.2, 0.85, 1.0]} castShadow>
            <sphereGeometry args={[0.036, 10, 8]} />
            <meshPhysicalMaterial color={pipingColor} roughness={0.62} clearcoat={0.18} />
          </mesh>
        );
      })}

      {/* Shell piping: 2 cascading horizontal ruffle lace tiers across the skirt */}
      {piping === 'shell' &&
        [0.24, 0.52, 0.76].map((v, rowIdx) => {
          const r = radiusAtV(v) + 0.022;
          const cnt = Math.max(18, Math.round(r * 46));
          return Array.from({ length: cnt }, (_, i) => {
            const a = (i / cnt) * Math.PI * 2 + rowIdx * 0.2;
            return (
              <mesh
                key={`sh-${rowIdx}-${i}`}
                position={[Math.cos(a) * r, v * height, Math.sin(a) * r]}
                scale={[1.25, 0.75, 1.05]}
                castShadow
              >
                <sphereGeometry args={[0.038, 10, 8]} />
                <meshPhysicalMaterial color={rowIdx === 2 ? accentColor : pipingColor} roughness={0.65} clearcoat={0.14} />
              </mesh>
            );
          });
        })}

      {/* Rosette piping: lush buttercream rosette gown wrapping the dome */}
      {piping === 'rosette' &&
        [0.14, 0.34, 0.54, 0.74].map((v, rowIdx) => {
          const r = radiusAtV(v) + 0.028;
          const cnt = Math.max(10, Math.round(r * 24));
          const col = rowIdx % 2 === 0 ? tierColor : pipingColor;
          return Array.from({ length: cnt }, (_, i) => {
            const a = (i / cnt) * Math.PI * 2 + rowIdx * 0.35;
            return (
              <group key={`ros-${rowIdx}-${i}`} position={[Math.cos(a) * r, v * height, Math.sin(a) * r]} rotation={[0, -a + Math.PI / 2, 0]}>
                <mesh castShadow>
                  <sphereGeometry args={[0.068, 12, 10]} />
                  <meshPhysicalMaterial color={col} roughness={0.68} clearcoat={0.12} />
                </mesh>
                <mesh position={[0, 0, 0.048]}>
                  <torusGeometry args={[0.036, 0.015, 8, 16]} />
                  <meshPhysicalMaterial color={pipingColor} roughness={0.62} clearcoat={0.16} />
                </mesh>
              </group>
            );
          });
        })}

      {/* Lambeth piping: royal draped pearl swags + golden/pearl medallions down the princess gown */}
      {piping === 'lambeth' &&
        [0.34, 0.66].map((vBase, tierIdx) => {
          const swags = tierIdx === 0 ? 10 : 8;
          return Array.from({ length: swags * 7 }, (_, idx) => {
            const seg = Math.floor(idx / 7);
            const step = idx % 7;
            const localT = step / 6;
            const a = ((seg + localT) / swags) * Math.PI * 2;
            const droopV = Math.max(0.06, vBase - Math.sin(localT * Math.PI) * 0.16);
            const r = radiusAtV(droopV) + 0.024;
            const isKnot = step === 0 || step === 6;
            return (
              <mesh key={`lmb-${tierIdx}-${idx}`} position={[Math.cos(a) * r, droopV * height, Math.sin(a) * r]} castShadow>
                <sphereGeometry args={[isKnot ? 0.032 : 0.018, 10, 8]} />
                <meshPhysicalMaterial
                  color={isKnot ? accentColor : pipingColor}
                  roughness={isKnot ? 0.25 : 0.5}
                  metalness={isKnot ? 0.25 : 0.05}
                  clearcoat={0.7}
                />
              </mesh>
            );
          });
        })}

      {/* Princess front V-panel pearl accents for couture gown look */}
      {Array.from({ length: 7 }, (_, i) => {
        const v = 0.16 + i * 0.11;
        const r = radiusAtV(v) + 0.02;
        const spread = (1 - v) * 0.48;
        return [-1, 1].map((s) => (
          <mesh key={`vp-${i}-${s}`} position={[Math.sin(s * spread) * r, v * height, Math.cos(s * spread) * r]}>
            <sphereGeometry args={[0.016, 8, 8]} />
            <meshPhysicalMaterial color="#fffaf2" roughness={0.14} clearcoat={0.95} iridescence={0.4} />
          </mesh>
        ));
      })}
    </group>
  );
}

/* ── Heart cake tier geometry ── */
function HeartGeometry({ radius = 1, height = TIER_HEIGHT }) {
  const geom = useMemo(() => {
    const bevelThickness = 0.035;
    const depth = Math.max(0.1, height - bevelThickness * 2);
    const shape = createHeartShape(radius);
    const g = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: true,
      bevelSize: 0.035,
      bevelThickness,
      bevelSegments: 4,
      steps: 1,
    });
    g.rotateX(-Math.PI / 2);
    g.translate(0, -depth / 2, 0);
    g.computeVertexNormals();
    return g;
  }, [radius, height]);

  useEffect(() => () => geom.dispose(), [geom]);

  return <primitive object={geom} attach="geometry" />;
}

/* ── Independent Top-Surface Icing Layer (matches round, square, or heart tier) ── */
function TopSurfaceCap({ shape, radius, color, design }) {
  const matProps = frostingMaterial(design, color);

  const heartTopGeom = useMemo(() => {
    if (shape !== 'heart') return null;
    const g = new THREE.ExtrudeGeometry(createHeartShape(radius * 0.995), {
      depth: 0.016,
      bevelEnabled: true,
      bevelSize: 0.014,
      bevelThickness: 0.008,
      bevelSegments: 3,
    });
    g.rotateX(-Math.PI / 2);
    g.computeVertexNormals();
    return g;
  }, [shape, radius]);

  const roundTopGeom = useMemo(() => {
    if (shape !== 'round') return null;
    const capH = 0.024;
    const r = radius * 0.995;
    const b = 0.014;
    const pts = [
      new THREE.Vector2(0.0001, 0),
      new THREE.Vector2(r, 0),
      new THREE.Vector2(r, capH - b),
      new THREE.Vector2(r - b, capH),
      new THREE.Vector2(0.0001, capH),
    ];
    const g = new THREE.LatheGeometry(pts, 64);
    g.computeVertexNormals();
    return g;
  }, [shape, radius]);

  useEffect(() => {
    return () => {
      if (heartTopGeom) heartTopGeom.dispose();
      if (roundTopGeom) roundTopGeom.dispose();
    };
  }, [heartTopGeom, roundTopGeom]);

  if (shape === 'heart' && heartTopGeom) {
    return (
      <mesh position={[0, TIER_HEIGHT - 0.012, 0]} geometry={heartTopGeom} receiveShadow castShadow>
        <meshPhysicalMaterial {...matProps} />
      </mesh>
    );
  }
  if (shape === 'square') {
    return (
      <mesh position={[0, TIER_HEIGHT + 0.002, 0]} receiveShadow castShadow>
        <boxGeometry args={[radius * 1.995, 0.024, radius * 1.995]} />
        <meshPhysicalMaterial {...matProps} />
      </mesh>
    );
  }
  return (
    <mesh position={[0, TIER_HEIGHT - 0.012, 0]} geometry={roundTopGeom} receiveShadow castShadow>
      <meshPhysicalMaterial {...matProps} />
    </mesh>
  );
}

/* ── Perimeter helper ── */
function perimeter(shape, r, u) {
  const a = u * Math.PI * 2;
  if (shape === 'round') return [Math.cos(a) * r, Math.sin(a) * r];
  if (shape === 'square') {
    const side = (u * 4) % 4;
    const q = (u * 4) % 1;
    if (side < 1) return [-r + 2 * r * q, -r];
    if (side < 2) return [r, -r + 2 * r * q];
    if (side < 3) return [r - 2 * r * q, r];
    return [-r, r - 2 * r * q];
  }
  return [
    ((16 * Math.sin(a) ** 3) / 18) * r,
    -((13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 18) * r,
  ];
}

/* ── Frosting material ── */
function frostingMaterial(design, overrideColor) {
  const color = overrideColor || design.icingColor;
  const props = { color, metalness: 0 };
  switch (design.frosting) {
    case 'fondant':
      return {
        ...props,
        roughness: 0.3,
        clearcoat: 0.36,
        clearcoatRoughness: 0.15,
        sheen: 0.32,
        sheenRoughness: 0.4,
        sheenColor: color,
      };
    case 'ganache':
      return {
        ...props,
        roughness: 0.11,
        clearcoat: 0.92,
        clearcoatRoughness: 0.05,
        sheen: 0.5,
        sheenRoughness: 0.22,
        sheenColor: '#8b6040',
      };
    case 'whipped cream':
      return {
        ...props,
        roughness: 0.84,
        clearcoat: 0.06,
        sheen: 0.24,
        sheenRoughness: 0.78,
        sheenColor: '#fffdf5',
      };
    case 'buttercream':
    default:
      return {
        ...props,
        roughness: 0.68,
        clearcoat: 0.12,
        clearcoatRoughness: 0.38,
        sheen: 0.18,
        sheenRoughness: 0.58,
        sheenColor: color,
      };
  }
}

/* ── Sculpted Piping details (shell, rosette, lambeth with vintage swags) ── */
function PipingDetail({ shape, radius: r, design }) {
  const piping = design.piping || 'none';
  if (piping === 'none') return null;
  const pipingColor = design.pipingColor || '#fff8ed';
  const count = shape === 'square' ? 48 : 64;
  const swagCount = shape === 'square' ? 8 : 10;

  return (
    <group>
      {/* Top rim piping */}
      {Array.from({ length: count }, (_, i) => {
        const u = i / count;
        const [x, z] = perimeter(shape, r * 0.955, u);
        const angle = Math.atan2(x, z);
        const size = piping === 'rosette' ? 0.052 : piping === 'lambeth' ? 0.048 : 0.038;
        const scl = piping === 'lambeth' ? [1.35, 0.78, 1.15] : piping === 'rosette' ? [1.1, 0.85, 1.1] : [1.25, 0.82, 0.95];
        return (
          <group key={i} position={[x, TIER_HEIGHT + 0.018, z]} rotation={[0, angle, 0]}>
            <mesh scale={scl} castShadow>
              <sphereGeometry args={[size, 12, 10]} />
              <meshPhysicalMaterial color={pipingColor} roughness={0.72} clearcoat={0.1} />
            </mesh>
            {piping === 'rosette' && i % 2 === 0 && (
              <mesh position={[0, 0.025, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.022, 0.011, 8, 14]} />
                <meshPhysicalMaterial color={pipingColor} roughness={0.68} clearcoat={0.1} />
              </mesh>
            )}
          </group>
        );
      })}

      {/* Lambeth vintage draped side swags */}
      {piping === 'lambeth' &&
        Array.from({ length: swagCount * 7 }, (_, idx) => {
          const seg = Math.floor(idx / 7);
          const step = idx % 7;
          const localT = step / 6;
          const u = (seg + localT) / swagCount;
          const [x, z] = perimeter(shape, r * 1.015, u);
          const droop = Math.sin(localT * Math.PI) * 0.2;
          const beadR = step === 0 || step === 6 ? 0.026 : 0.017;
          return (
            <mesh key={'sw' + idx} position={[x, TIER_HEIGHT - 0.06 - droop, z]} castShadow>
              <sphereGeometry args={[beadR, 10, 8]} />
              <meshPhysicalMaterial color={pipingColor} roughness={0.68} clearcoat={0.12} />
            </mesh>
          );
        })}

      {/* Bottom border piping */}
      {Array.from({ length: count }, (_, i) => {
        const [x, z] = perimeter(shape, r * 0.995, i / count);
        return (
          <mesh key={'b' + i} position={[x, 0.025, z]} castShadow>
            <sphereGeometry args={[0.032, 10, 8]} />
            <meshPhysicalMaterial color={pipingColor} roughness={0.72} clearcoat={0.1} />
          </mesh>
        );
      })}
    </group>
  );
}

/* ── Surface Textures: Ribbing, Chocolate Crumb Coat, and Islamic Mosque Skyline Wrap ── */
function RibbingDetail({ shape, radius: r, color, design }) {
  const mosqueTex = useMemo(() => {
    if (design.texture !== 'mosque') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.clearRect(0, 0, 1024, 256);

    // Repeating silhouette of domes, minarets & arches along the bottom border
    ctx.fillStyle = '#18181b';
    ctx.fillRect(0, 224, 1024, 32);

    const units = 4;
    const unitW = 1024 / units;
    for (let u = 0; u < units; u++) {
      const ox = u * unitW;
      // Central grand dome
      ctx.beginPath();
      ctx.moveTo(ox + unitW * 0.32, 224);
      ctx.quadraticCurveTo(ox + unitW * 0.32, 118, ox + unitW * 0.5, 92);
      ctx.quadraticCurveTo(ox + unitW * 0.68, 118, ox + unitW * 0.68, 224);
      ctx.closePath();
      ctx.fill();
      // Gold finial crescent spire
      ctx.fillStyle = '#e2bd5d';
      ctx.fillRect(ox + unitW * 0.5 - 2, 66, 4, 28);
      ctx.beginPath();
      ctx.arc(ox + unitW * 0.5, 62, 6, 0, Math.PI * 2);
      ctx.fill();

      // Side domes
      ctx.fillStyle = '#18181b';
      [0.24, 0.76].forEach((fx) => {
        ctx.beginPath();
        ctx.arc(ox + unitW * fx, 198, 24, Math.PI, 0);
        ctx.lineTo(ox + unitW * fx + 24, 224);
        ctx.lineTo(ox + unitW * fx - 24, 224);
        ctx.closePath();
        ctx.fill();
      });

      // Slender flanking minarets
      [0.11, 0.89].forEach((fx) => {
        const mx = ox + unitW * fx;
        ctx.fillStyle = '#18181b';
        ctx.fillRect(mx - 7, 86, 14, 138);
        ctx.fillRect(mx - 12, 112, 24, 7);
        ctx.beginPath();
        ctx.moveTo(mx - 8, 86);
        ctx.lineTo(mx, 56);
        ctx.lineTo(mx + 8, 86);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#e2bd5d';
        ctx.fillRect(mx - 1.5, 44, 3, 14);
      });

      // Gold arch trim accents
      ctx.strokeStyle = '#e2bd5d';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(ox + unitW * 0.5, 224, 22, Math.PI, 0);
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, [design.texture]);

  useEffect(() => () => { if (mosqueTex) mosqueTex.dispose(); }, [mosqueTex]);

  const crumbData = useMemo(() => {
    if (design.texture !== 'crumb') return [];
    const items = [];
    const rings = 9;
    const perRing = shape === 'square' ? 36 : 44;
    for (let row = 0; row < rings; row++) {
      const y = 0.06 + (row / (rings - 1)) * (TIER_HEIGHT - 0.12);
      for (let i = 0; i < perRing; i++) {
        const jitterU = (((row * 17 + i * 31) % 19) / 19 - 0.5) * 0.012;
        const u = (i / perRing + row * 0.011 + jitterU + 1) % 1;
        const [x, z] = perimeter(shape, r * 1.006, u);
        const s = 0.016 + ((i * 7 + row * 13) % 5) * 0.004;
        items.push({ pos: [x, y, z], rot: [(i * 1.3) % 3, (row * 1.7) % 3, (i + row) % 3], scale: [s * 1.4, s * 0.7, s] });
      }
    }
    return items;
  }, [design.texture, shape, r]);

  if (design.texture === 'ribbed') {
    const count = shape === 'square' ? 60 : 80;
    return (
      <group>
        {Array.from({ length: count }, (_, i) => {
          const [x, z] = perimeter(shape, r * 1.003, i / count);
          return (
            <mesh key={i} position={[x, TIER_HEIGHT / 2, z]}>
              <cylinderGeometry args={[0.012, 0.012, TIER_HEIGHT - 0.05, 6]} />
              <meshPhysicalMaterial color={color} roughness={0.82} clearcoat={0.06} />
            </mesh>
          );
        })}
      </group>
    );
  }

  if (design.texture === 'crumb') {
    const crumbColor = isDarkHex(color) ? '#3b1e12' : '#4a2819';
    return (
      <group>
        {crumbData.map((c, i) => (
          <mesh key={i} position={c.pos} rotation={c.rot} scale={c.scale}>
            <dodecahedronGeometry args={[1, 0]} />
            <meshPhysicalMaterial color={crumbColor} roughness={0.68} clearcoat={0.18} />
          </mesh>
        ))}
      </group>
    );
  }

  if (design.texture === 'mosque' && mosqueTex && shape === 'round') {
    return (
      <mesh position={[0, 0.24, 0]}>
        <cylinderGeometry args={[r + 0.008, r + 0.008, 0.44, 64, 1, true]} />
        <meshStandardMaterial map={mosqueTex} transparent depthWrite={false} roughness={0.45} />
      </mesh>
    );
  }

  return null;
}

/* ── Drip styles & material presets ── */
const DRIP_PRESETS = {
  chocolate: { color: '#3d2117', roughness: 0.11, metalness: 0.02, clearcoat: 0.96, clearcoatRoughness: 0.05 },
  'white-choc': { color: '#fff5e4', roughness: 0.16, metalness: 0.0, clearcoat: 0.88, clearcoatRoughness: 0.08 },
  gold: { color: '#e2bd5d', roughness: 0.14, metalness: 0.88, clearcoat: 0.85, clearcoatRoughness: 0.06 },
  'rose-gold': { color: '#d8958b', roughness: 0.15, metalness: 0.84, clearcoat: 0.85, clearcoatRoughness: 0.06 },
  silver: { color: '#d5dbe2', roughness: 0.12, metalness: 0.92, clearcoat: 0.9, clearcoatRoughness: 0.05 },
  pink: { color: '#e89ab2', roughness: 0.14, metalness: 0.0, clearcoat: 0.92, clearcoatRoughness: 0.06 },
  caramel: { color: '#b86d24', roughness: 0.09, metalness: 0.04, clearcoat: 1.0, clearcoatRoughness: 0.04 },
  berry: { color: '#8c233f', roughness: 0.1, metalness: 0.02, clearcoat: 0.98, clearcoatRoughness: 0.04 },
  matcha: { color: '#83a871', roughness: 0.18, metalness: 0.0, clearcoat: 0.84, clearcoatRoughness: 0.08 },
  biscoff: { color: '#a86936', roughness: 0.22, metalness: 0.02, clearcoat: 0.78, clearcoatRoughness: 0.1 },
  rainbow: { color: '#f4a8c0', roughness: 0.13, metalness: 0.0, clearcoat: 0.94, clearcoatRoughness: 0.05 },
  double: { color: '#3d2117', roughness: 0.11, metalness: 0.02, clearcoat: 0.96, clearcoatRoughness: 0.05 },
};

const RAINBOW_DRIP_COLORS = ['#f497b6', '#f7b28b', '#f8df86', '#9ed8b6', '#97c9f2', '#c5a8eb'];

/* ── Drip effect (12 patisserie styles, teardrop tips, memoized geometries) ── */
function DripDetail({ shape, radius: r, design }) {
  const drip = design.drip || 'none';
  const pattern = design.dripPattern || 'classic';
  const count = shape === 'square' ? 36 : 48;

  const { dripData, overlayData, heartCapGeom } = useMemo(() => {
    if (drip === 'none') return { dripData: [], overlayData: [], heartCapGeom: null };

    const buildStrands = (strandCount, scaleLen, thickMult, phaseOffset, radialOut) =>
      Array.from({ length: strandCount }, (_, i) => {
        const u = (i + phaseOffset) / strandCount;
        const [x, z] = perimeter(shape, r * radialOut, u);
        const [ix, iz] = perimeter(shape, r * 0.9, u);
        const seed = ((i * 17 + 7) % 13) / 13;
        const altWave = 0.5 + 0.5 * Math.sin(i * 1.9 + phaseOffset * 3);
        const baseLen =
          pattern === 'long'
            ? 0.18 + seed * 0.34
            : pattern === 'short'
              ? 0.045 + seed * 0.11
              : pattern === 'thick'
                ? 0.11 + altWave * 0.22
                : 0.09 + seed * 0.23;
        const len = Math.min(TIER_HEIGHT - 0.08, baseLen * scaleLen);
        const baseThick = pattern === 'thick' ? 0.026 : pattern === 'short' ? 0.017 : 0.019;
        const thick = (baseThick + (seed > 0.58 ? 0.007 : 0)) * thickMult;
        const curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(ix, TIER_HEIGHT + 0.02, iz),
          new THREE.Vector3(x, TIER_HEIGHT + 0.006, z),
          new THREE.Vector3(x * 1.008, TIER_HEIGHT - 0.06, z * 1.008),
          new THREE.Vector3(x * 1.006, TIER_HEIGHT - 0.025 - len, z * 1.006),
        ]);
        const geom = new THREE.TubeGeometry(curve, 14, thick, 8, false);
        const strandColor =
          drip === 'rainbow' ? RAINBOW_DRIP_COLORS[i % RAINBOW_DRIP_COLORS.length] : null;
        return {
          geom,
          tipPos: [x * 1.006, TIER_HEIGHT - 0.028 - len, z * 1.006],
          tipRadius: thick * 1.42,
          color: strandColor,
        };
      });

    const primary = buildStrands(count, 1, 1, 0, 1.008);
    // Double drip adds a gleaming shorter metallic gold layer over rich chocolate
    const secondary = drip === 'double' ? buildStrands(Math.floor(count * 0.65), 0.58, 0.85, 0.35, 1.018) : [];

    let hCap = null;
    if (shape === 'heart') {
      hCap = new THREE.ExtrudeGeometry(createHeartShape(r * 0.985), {
        depth: 0.022,
        bevelEnabled: false,
      });
      hCap.rotateX(-Math.PI / 2);
      hCap.computeVertexNormals();
    }

    return { dripData: primary, overlayData: secondary, heartCapGeom: hCap };
  }, [drip, pattern, shape, r, count]);

  useEffect(() => {
    return () => {
      dripData.forEach((d) => d.geom.dispose());
      overlayData.forEach((d) => d.geom.dispose());
      if (heartCapGeom) heartCapGeom.dispose();
    };
  }, [dripData, overlayData, heartCapGeom]);

  if (drip === 'none') return null;
  const preset = DRIP_PRESETS[drip] || DRIP_PRESETS.chocolate;
  const effectiveColor = drip === 'rainbow' ? preset.color : design.dripColor || preset.color;
  const matProps = {
    color: effectiveColor,
    roughness: preset.roughness,
    metalness: preset.metalness,
    clearcoat: preset.clearcoat,
    clearcoatRoughness: preset.clearcoatRoughness,
  };
  const goldMatProps = DRIP_PRESETS.gold;

  return (
    <group>
      {/* Glossy top glaze pool */}
      {shape === 'heart' && heartCapGeom ? (
        <mesh position={[0, TIER_HEIGHT + 0.004, 0]} geometry={heartCapGeom} castShadow>
          <meshPhysicalMaterial {...matProps} />
        </mesh>
      ) : (
        <mesh position={[0, TIER_HEIGHT + 0.012, 0]} castShadow>
          {shape === 'square' ? (
            <boxGeometry args={[r * 1.95, 0.022, r * 1.95]} />
          ) : (
            <cylinderGeometry args={[r * 0.975, r * 0.975, 0.022, 48]} />
          )}
          <meshPhysicalMaterial {...matProps} />
        </mesh>
      )}

      {/* Primary drips with realistic plump teardrop tips */}
      {dripData.map((d, i) => {
        const strandMat = d.color ? { ...matProps, color: d.color } : matProps;
        return (
          <group key={i}>
            <mesh geometry={d.geom} castShadow>
              <meshPhysicalMaterial {...strandMat} />
            </mesh>
            <mesh position={d.tipPos} scale={[1, 1.32, 1]}>
              <sphereGeometry args={[d.tipRadius, 10, 10]} />
              <meshPhysicalMaterial {...strandMat} />
            </mesh>
          </group>
        );
      })}

      {/* Secondary metallic gold overlay strands for Double Drip */}
      {overlayData.map((d, i) => (
        <group key={'ov' + i}>
          <mesh geometry={d.geom} castShadow>
            <meshPhysicalMaterial {...goldMatProps} />
          </mesh>
          <mesh position={d.tipPos} scale={[1, 1.32, 1]}>
            <sphereGeometry args={[d.tipRadius, 10, 10]} />
            <meshPhysicalMaterial {...goldMatProps} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* ── Cake board / plate ── */
function CakeBoard() {
  return (
    <group position={[0, -0.025, 0]}>
      <mesh receiveShadow>
        <cylinderGeometry args={[1.22, 1.24, 0.05, 64]} />
        <meshPhysicalMaterial color="#f5f0ea" roughness={0.35} clearcoat={0.35} metalness={0.02} />
      </mesh>
      <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.22, 0.024, 12, 64]} />
        <meshPhysicalMaterial color="#d4c4b0" roughness={0.2} metalness={0.7} clearcoat={0.4} />
      </mesh>
    </group>
  );
}

/* ── Subtle sponge seam between tiers ── */
function SpongeLayer({ radius, y, flavour }) {
  const spongeColor =
    { vanilla: '#f0d9a0', chocolate: '#5c3a1e', 'red velvet': '#8b2020', lemon: '#ebe070' }[flavour] || '#f0d9a0';
  return (
    <mesh position={[0, y + 0.008, 0]}>
      <cylinderGeometry args={[radius * 0.99, radius * 0.99, 0.016, 48]} />
      <meshStandardMaterial color={spongeColor} roughness={0.92} />
    </mesh>
  );
}

/* ── Cake message with full customization (top, curved front side, standing topper) & drag-to-move ── */
const TEXT_FONTS = {
  script: (px) => `italic 600 ${px}px "Playfair Display", Georgia, serif`,
  classic: (px) => `700 ${px}px "Playfair Display", Georgia, serif`,
  modern: (px) => `700 ${px}px "DM Sans", system-ui, sans-serif`,
  cursive: (px) => `italic 500 ${px}px "Brush Script MT", "Segoe Script", "Playfair Display", cursive`,
};

function CakeMessage({
  message,
  textStyle,
  shape,
  tiers,
  top,
  topRadius,
  surfaceColor,
  frontTierColor,
  selected,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
}) {
  const ts = textStyle || {};
  const placement = ts.placement || 'top';
  const fontKey = ts.font || 'script';
  const sizeScale = Number.isFinite(ts.size) ? ts.size : 1;
  const rotDeg = Number.isFinite(ts.rotation) ? ts.rotation : 0;
  const outline = ts.outline === true;
  const offset = Array.isArray(ts.offset) && ts.offset.length === 2 ? ts.offset : [0, placement === 'front' ? 0 : 0.08];
  const tierIdx = Math.min(Math.max(0, Number(ts.tier ?? 0)), tiers - 1);
  const frontR = 0.9 - tierIdx * 0.16;
  const frontY = tierIdx * TIER_HEIGHT + TIER_HEIGHT / 2;

  const activeBgColor = shape === 'doll' && placement === 'top' ? '#f5f0ea' : placement === 'front' ? frontTierColor : surfaceColor;
  const isTopper = placement === 'topper';
  const textColor = ts.color || (isTopper ? '#d4a644' : isDarkHex(activeBgColor) ? '#fff4e3' : '#49352f');

  const texture = useMemo(() => {
    const trimmed = (message || '').trim();
    if (!trimmed) return null;
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const darkText = isDarkHex(textColor);
    const fontFn = TEXT_FONTS[fontKey] || TEXT_FONTS.script;

    const rawLines = trimmed.split('\n');
    const lines = [];
    const baseFontSize = trimmed.length > 28 ? 64 : trimmed.length > 16 ? 82 : 102;
    ctx.font = fontFn(baseFontSize);
    const maxLineWidth = 860;

    for (const raw of rawLines) {
      const words = raw.trim().split(/\s+/).filter(Boolean);
      let current = '';
      for (const word of words) {
        const test = current ? `${current} ${word}` : word;
        if (ctx.measureText(test).width > maxLineWidth && current) {
          lines.push(current);
          current = word;
        } else {
          current = test;
        }
      }
      if (current) lines.push(current);
    }

    const displayLines = lines.slice(0, 3);
    const lineHeight = baseFontSize * 1.18;
    const startY = canvas.height / 2 - ((displayLines.length - 1) * lineHeight) / 2;

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';

    if (isTopper) {
      // Subtle translucent frosted acrylic backing pill on topper mode
      const maxW = Math.min(920, Math.max(360, ...displayLines.map((l) => ctx.measureText(l).width + 110)));
      const boxH = Math.min(430, displayLines.length * lineHeight + 90);
      const bx = (canvas.width - maxW) / 2;
      const by = (canvas.height - boxH) / 2;
      const r = 46;
      ctx.beginPath();
      ctx.moveTo(bx + r, by);
      ctx.lineTo(bx + maxW - r, by);
      ctx.quadraticCurveTo(bx + maxW, by, bx + maxW, by + r);
      ctx.lineTo(bx + maxW, by + boxH - r);
      ctx.quadraticCurveTo(bx + maxW, by + boxH, bx + maxW - r, by + boxH);
      ctx.lineTo(bx + r, by + boxH);
      ctx.quadraticCurveTo(bx, by + boxH, bx, by + boxH - r);
      ctx.lineTo(bx, by + r);
      ctx.quadraticCurveTo(bx, by, bx + r, by);
      ctx.closePath();
      ctx.fillStyle = 'rgba(255, 252, 246, 0.88)';
      ctx.fill();
      ctx.lineWidth = 8;
      ctx.strokeStyle = textColor;
      ctx.stroke();
    }

    displayLines.forEach((line, idx) => {
      const y = startY + idx * lineHeight;
      if (outline && !isTopper) {
        ctx.lineWidth = 6;
        ctx.strokeStyle = darkText ? 'rgba(58, 40, 32, 0.45)' : 'rgba(20, 14, 10, 0.5)';
        ctx.strokeText(line, canvas.width / 2, y, maxLineWidth);
      }
      ctx.fillStyle = textColor;
      ctx.fillText(line, canvas.width / 2, y, maxLineWidth);
    });

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    tex.needsUpdate = true;
    return tex;
  }, [message, textColor, fontKey, outline, isTopper]);

  const curvedFrontGeom = useMemo(() => {
    if (placement !== 'front' || shape !== 'round') return null;
    const arcW = Math.min(frontR * 1.45, 1.18) * sizeScale;
    const arcH = arcW * 0.48;
    const thetaLength = Math.min(Math.PI * 0.78, arcW / (frontR + 0.018));
    const g = new THREE.CylinderGeometry(
      frontR + 0.018,
      frontR + 0.018,
      Math.min(TIER_HEIGHT * 0.86, arcH),
      32,
      1,
      true,
      -thetaLength / 2,
      thetaLength
    );
    return g;
  }, [placement, shape, frontR, sizeScale]);

  useEffect(() => {
    return () => {
      if (texture) texture.dispose();
    };
  }, [texture]);

  useEffect(() => {
    return () => {
      if (curvedFrontGeom) curvedFrontGeom.dispose();
    };
  }, [curvedFrontGeom]);

  if (!texture) return null;

  const baseW = Math.min(topRadius * 1.38, 1.18) * sizeScale;
  const baseH = baseW * 0.5;
  const rotRad = (rotDeg * Math.PI) / 180;
  const pointerHandlers = { onPointerDown, onPointerMove, onPointerUp, onPointerCancel };

  // 1. Standing upright acrylic/gold cake topper
  if (placement === 'topper') {
    const plaqueW = Math.min(topRadius * 1.5, 1.2) * sizeScale;
    const plaqueH = plaqueW * 0.48;
    const pinSpread = Math.min(plaqueW * 0.24, 0.22);
    return (
      <group position={[offset[0], top + 0.01, offset[1]]} rotation={[0, rotRad, 0]} {...pointerHandlers}>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * pinSpread, 0.14, 0]} castShadow>
            <cylinderGeometry args={[0.008, 0.006, 0.28, 10]} />
            <meshPhysicalMaterial color="#e0be6e" roughness={0.18} metalness={0.92} clearcoat={0.6} />
          </mesh>
        ))}
        <mesh position={[0, 0.22 + plaqueH / 2, 0]} castShadow>
          <planeGeometry args={[plaqueW, plaqueH]} />
          <meshPhysicalMaterial
            map={texture}
            transparent
            roughness={0.22}
            clearcoat={0.85}
            side={THREE.DoubleSide}
            alphaTest={0.04}
          />
        </mesh>
        {selected && (
          <mesh position={[0, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[Math.max(0.24, plaqueW * 0.42), 0.012, 8, 36]} />
            <meshBasicMaterial color="#4dabf7" transparent opacity={0.75} depthTest={false} />
          </mesh>
        )}
      </group>
    );
  }

  // 2. Front side of cake (curved cylinder wrap on round cakes, flush plane on square/heart)
  if (placement === 'front') {
    const clampedY = Math.max(-TIER_HEIGHT * 0.28, Math.min(TIER_HEIGHT * 0.28, offset[1]));
    if (shape === 'round' && curvedFrontGeom) {
      const azimuth = offset[0] * 1.6;
      return (
        <group position={[0, frontY + clampedY, 0]} rotation={[0, azimuth, 0]} {...pointerHandlers}>
          <mesh geometry={curvedFrontGeom}>
            <meshStandardMaterial map={texture} transparent depthWrite={false} roughness={0.5} />
          </mesh>
          {selected && (
            <mesh position={[0, 0, frontR + 0.026]}>
              <ringGeometry args={[0.24, 0.265, 32]} />
              <meshBasicMaterial color="#4dabf7" transparent opacity={0.75} side={THREE.DoubleSide} depthTest={false} />
            </mesh>
          )}
        </group>
      );
    }
    const frontW = Math.min(frontR * 1.5, 1.15) * sizeScale;
    const frontH = Math.min(TIER_HEIGHT * 0.84, frontW * 0.48);
    const frontZ = shape === 'square' ? frontR + 0.02 : frontR * 0.62;
    return (
      <group position={[offset[0], frontY + clampedY, frontZ]} rotation={[0, 0, rotRad]} {...pointerHandlers}>
        <mesh>
          <planeGeometry args={[frontW, frontH]} />
          <meshStandardMaterial map={texture} transparent depthWrite={false} roughness={0.5} />
        </mesh>
        {selected && (
          <mesh position={[0, 0, 0.008]}>
            <ringGeometry args={[Math.max(0.18, frontH * 0.55), Math.max(0.2, frontH * 0.55 + 0.02), 32]} />
            <meshBasicMaterial color="#4dabf7" transparent opacity={0.75} depthTest={false} />
          </mesh>
        )}
      </group>
    );
  }

  // 3. Default: flat iced lettering on top of the cake (or on the front cake board for Princess Doll cakes)
  if (shape === 'doll') {
    const boardW = Math.min(1.25, 1.05) * sizeScale;
    const boardH = boardW * 0.36;
    return (
      <group
        position={[offset[0], 0.012, 1.02 + Math.max(-0.12, Math.min(0.16, offset[1]))]}
        rotation={[-Math.PI / 2, 0, rotRad]}
        {...pointerHandlers}
      >
        <mesh>
          <planeGeometry args={[boardW, boardH]} />
          <meshStandardMaterial map={texture} transparent depthWrite={false} roughness={0.5} />
        </mesh>
        {selected && (
          <mesh position={[0, 0, 0.005]}>
            <ringGeometry args={[Math.max(0.18, boardH * 0.56), Math.max(0.2, boardH * 0.56 + 0.02), 36]} />
            <meshBasicMaterial color="#4dabf7" transparent opacity={0.78} depthTest={false} />
          </mesh>
        )}
      </group>
    );
  }

  return (
    <group position={[offset[0], top + 0.032, offset[1]]} rotation={[-Math.PI / 2, 0, rotRad]} {...pointerHandlers}>
      <mesh>
        <planeGeometry args={[baseW, baseH]} />
        <meshStandardMaterial map={texture} transparent depthWrite={false} roughness={0.52} />
      </mesh>
      {selected && (
        <mesh position={[0, 0, 0.005]}>
          <ringGeometry args={[Math.max(0.22, baseH * 0.56), Math.max(0.24, baseH * 0.56 + 0.022), 36]} />
          <meshBasicMaterial color="#4dabf7" transparent opacity={0.78} depthTest={false} />
        </mesh>
      )}
    </group>
  );
}

/* ── Naked / Exposed-Sponge Layered Tier (3 moist sponge layers + 2 lush cream/fudge fillings) ── */
function NakedTierLayers({ shape, radius, fillingColor, flavour, topColor, design }) {
  const spongeHex =
    { vanilla: '#d4a359', chocolate: '#361c12', 'red velvet': '#781d25', lemon: '#dec45b' }[flavour] || '#d4a359';
  const fillMat = frostingMaterial({ ...design, frosting: 'whipped cream' }, fillingColor);
  const topMat = frostingMaterial({ ...design, frosting: 'buttercream' }, topColor || fillingColor);
  const spongeH = 0.16;
  const fillH = 0.095;
  const spongeYs = [0.085, 0.34, 0.595];
  const fillYs = [0.212, 0.468];

  const renderDisc = (r, h, matProps) => {
    if (shape === 'square') return <boxGeometry args={[r * 2, h, r * 2]} />;
    if (shape === 'heart') return <HeartGeometry radius={r} height={h} />;
    return <cylinderGeometry args={[r, r, h, 56]} />;
  };

  // Peek-out whipped cream / berry dollops between naked sponge layers
  const puffCount = shape === 'square' ? 24 : 30;
  const showBerries = flavour !== 'chocolate' && !isDarkHex(fillingColor);

  return (
    <group>
      {/* 3 Exposed moist sponge layers */}
      {spongeYs.map((y, idx) => (
        <mesh key={'sp' + idx} position={[0, y, 0]} castShadow receiveShadow>
          {renderDisc(radius * 0.995, spongeH)}
          <meshStandardMaterial color={spongeHex} roughness={0.94} metalness={0} />
        </mesh>
      ))}
      {/* 2 Thick cream / chocolate fudge filling layers */}
      {fillYs.map((y, idx) => (
        <group key={'fl' + idx} position={[0, y, 0]}>
          <mesh castShadow receiveShadow>
            {renderDisc(radius * 0.985, fillH)}
            <meshPhysicalMaterial {...fillMat} />
          </mesh>
          {/* Organic piped cream / fudge edge puffs (and berry peeks on vanilla/lemon Victoria sponge) */}
          {Array.from({ length: puffCount }, (_, i) => {
            const [x, z] = perimeter(shape, radius * 0.985, i / puffCount);
            const isBerry = showBerries && i % 3 === 0;
            return (
              <mesh key={i} position={[x, 0, z]} scale={[1.15, 0.85, 1.15]} castShadow>
                <sphereGeometry args={[isBerry ? 0.044 : 0.048, 10, 8]} />
                {isBerry ? (
                  <meshPhysicalMaterial color={i % 6 === 0 ? '#b81d38' : '#2d2754'} roughness={0.25} clearcoat={0.85} />
                ) : (
                  <meshPhysicalMaterial {...fillMat} />
                )}
              </mesh>
            );
          })}
        </group>
      ))}
      {/* Smooth iced top surface cap */}
      <mesh position={[0, TIER_HEIGHT - 0.02, 0]} castShadow receiveShadow>
        {renderDisc(radius * 0.99, 0.045)}
        <meshPhysicalMaterial {...topMat} />
      </mesh>
    </group>
  );
}

/* ── Main cake mesh (tiers with per-tier & top-surface colors + Princess Doll + Naked Sponge mode) ── */
function CakeMesh({ design, cakeMeshes }) {
  cakeMeshes.current.length = design.tiers;
  const tierColors = Array.isArray(design.tierColors) ? design.tierColors : [];

  if (design.shape === 'doll') {
    const { baseTiers, skirtY, skirtH, skirtR } = getDollLayout(design.tiers);
    const gownColor = tierColors[design.tiers - 1] || design.icingColor;
    const gownMatProps = frostingMaterial(design, gownColor);
    const bodiceColor = design.topColor || gownColor;

    return (
      <group>
        {/* Optional cylindrical base tiers underneath the ballgown dome */}
        {Array.from({ length: baseTiers }, (_, i) => {
          const radius = 0.92 - i * 0.16;
          const y = i * TIER_HEIGHT;
          const tierColor = tierColors[i] || design.icingColor;
          const matProps = frostingMaterial(design, tierColor);
          return (
            <group key={i} position={[0, y, 0]}>
              <mesh
                ref={(el) => {
                  cakeMeshes.current[i] = el;
                }}
                userData={{ cakeSurface: true }}
                castShadow
                receiveShadow
                position={[0, TIER_HEIGHT / 2, 0]}
              >
                <RoundedCakeGeometry radius={radius} height={TIER_HEIGHT} />
                <meshPhysicalMaterial {...matProps} />
              </mesh>
              {i > 0 && <SpongeLayer radius={radius} y={0} flavour={design.flavour} />}
              <PipingDetail shape="round" radius={radius} design={design} />
              <RibbingDetail shape="round" radius={radius} color={tierColor} design={design} />
              <DripDetail shape="round" radius={radius} design={design} />
            </group>
          );
        })}

        {/* Sculpted Ballgown Dome Skirt + Integrated Princess Doll rising from waist */}
        <group position={[0, skirtY, 0]}>
          <mesh
            ref={(el) => {
              cakeMeshes.current[baseTiers] = el;
            }}
            userData={{ cakeSurface: true }}
            castShadow
            receiveShadow
          >
            <DollSkirtGeometry radius={skirtR} height={skirtH} ribbed={design.texture === 'ribbed'} />
            <meshPhysicalMaterial {...gownMatProps} />
          </mesh>
          <DollDressDetails radius={skirtR} height={skirtH} design={design} tierColor={gownColor} />
          <group position={[0, skirtH - 0.02, 0]}>
            <RealisticPrincessDoll
              color={bodiceColor}
              accentColor={design.pipingColor || '#fff8ed'}
              withMiniSkirt={false}
              scale={design.tiers === 1 ? 1.25 : design.tiers === 2 ? 1.15 : 1.05}
            />
          </group>
        </group>
      </group>
    );
  }

  return (
    <group>
      {Array.from({ length: design.tiers }, (_, i) => {
        const radius = 0.9 - i * 0.16;
        const y = i * TIER_HEIGHT;
        const tierColor = tierColors[i] || design.icingColor;
        const matProps = frostingMaterial(design, tierColor);
        const hasCustomTop = Boolean(design.topColor && design.topColor.toLowerCase() !== tierColor.toLowerCase());

        const isNaked = design.frosting === 'naked';

        return (
          <group key={i} position={[0, y, 0]}>
            {/* Main cake tier body (invisible raycast collider when naked layered sponge renders visibly) */}
            <mesh
              ref={(el) => {
                cakeMeshes.current[i] = el;
              }}
              userData={{ cakeSurface: true }}
              castShadow={!isNaked}
              receiveShadow={!isNaked}
              position={[0, TIER_HEIGHT / 2, 0]}
            >
              {design.shape === 'square' ? (
                <boxGeometry args={[radius * 2, TIER_HEIGHT, radius * 2, 2, 2, 2]} />
              ) : design.shape === 'heart' ? (
                <HeartGeometry radius={radius} height={TIER_HEIGHT} />
              ) : (
                <RoundedCakeGeometry radius={radius} height={TIER_HEIGHT} />
              )}
              {isNaked ? (
                <meshBasicMaterial transparent opacity={0} depthWrite={false} />
              ) : (
                <meshPhysicalMaterial {...matProps} />
              )}
            </mesh>

            {/* Visible multi-layer exposed sponge & cream/fudge filling for Naked cakes */}
            {isNaked && (
              <NakedTierLayers
                shape={design.shape}
                radius={radius}
                fillingColor={tierColor}
                flavour={design.flavour}
                topColor={design.topColor}
                design={design}
              />
            )}

            {/* Independent top surface color cap */}
            {!isNaked && hasCustomTop && (
              <TopSurfaceCap shape={design.shape} radius={radius} color={design.topColor} design={design} />
            )}

            {/* Subtle sponge peek between tiers */}
            {!isNaked && i > 0 && design.shape === 'round' && <SpongeLayer radius={radius} y={0} flavour={design.flavour} />}

            {/* Surface details */}
            <PipingDetail shape={design.shape} radius={radius} design={design} />
            {!isNaked && <RibbingDetail shape={design.shape} radius={radius} color={tierColor} design={design} />}
            <DripDetail shape={design.shape} radius={radius} design={design} />
          </group>
        );
      })}
    </group>
  );
}

/* ═══════════════════════════════════════════════════════════════
   EDITOR WORLD
   ═══════════════════════════════════════════════════════════════ */
function EditorWorld({ design, selectedId, onSelect, onMove, onMoveText }) {
  const cakeMeshes = useRef([]);
  const controls = useRef();
  const drag = useRef(null);
  const { camera, gl } = useThree();
  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const pointer = useMemo(() => new THREE.Vector2(), []);
  const isDoll = design.shape === 'doll';
  const dollLayout = isDoll ? getDollLayout(design.tiers) : null;
  const top = isDoll ? dollLayout.waistY : design.tiers * TIER_HEIGHT;
  const topRadius = isDoll ? dollLayout.skirtR : 0.9 - (design.tiers - 1) * 0.16;
  const focusY = isDoll ? Math.max(0.85, (dollLayout.waistY + 0.55) / 2) : Math.max(0.55, (design.tiers * TIER_HEIGHT) / 2);

  const tierColors = Array.isArray(design.tierColors) ? design.tierColors : [];
  const topTierColor = tierColors[design.tiers - 1] || design.icingColor;
  const textStyle = design.textStyle || {};
  const frontTierIdx = Math.min(Math.max(0, Number(textStyle.tier ?? 0)), design.tiers - 1);
  const frontTierColor = tierColors[frontTierIdx] || design.icingColor;
  const activeDripPreset = design.drip && design.drip !== 'none' ? DRIP_PRESETS[design.drip] : null;
  const topSurfaceColor = activeDripPreset
    ? design.dripColor || activeDripPreset.color
    : design.topColor || topTierColor;

  const setPointerFromEvent = (clientX, clientY) => {
    const rect = gl.domElement.getBoundingClientRect();
    pointer.set(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
  };

  const findSurface = (clientX, clientY) => {
    setPointerFromEvent(clientX, clientY);
    const hits = raycaster.intersectObjects(cakeMeshes.current.filter(Boolean), false);
    if (hits.length) {
      const hit = hits[0];
      const n = hit.face.normal.clone().transformDirection(hit.object.matrixWorld);
      return hit.point.clone().addScaledVector(n, 0.015);
    }
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -top);
    const point = new THREE.Vector3();
    return raycaster.ray.intersectPlane(plane, point) ? point : null;
  };

  const findTextOffset = (clientX, clientY) => {
    setPointerFromEvent(clientX, clientY);
    const placement = textStyle.placement || 'top';
    if (placement === 'front') {
      const frontR = 0.9 - frontTierIdx * 0.16;
      const frontY = frontTierIdx * TIER_HEIGHT + TIER_HEIGHT / 2;
      const hits = raycaster.intersectObjects(cakeMeshes.current.filter(Boolean), false);
      if (hits.length) {
        const p = hits[0].point;
        const dy = Math.max(-0.2, Math.min(0.2, p.y - frontY));
        if (design.shape === 'round') {
          const az = Math.atan2(p.x, p.z);
          return [Math.max(-1.2, Math.min(1.2, az / 1.6)), dy];
        }
        return [Math.max(-frontR * 0.65, Math.min(frontR * 0.65, p.x)), dy];
      }
      const frontPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -frontR);
      const pt = new THREE.Vector3();
      if (raycaster.ray.intersectPlane(frontPlane, pt)) {
        const dy = Math.max(-0.2, Math.min(0.2, pt.y - frontY));
        return [Math.max(-0.7, Math.min(0.7, pt.x)), dy];
      }
      return null;
    }
    const topPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -top);
    const pt = new THREE.Vector3();
    if (!raycaster.ray.intersectPlane(topPlane, pt)) return null;
    const lim = topRadius * 0.72;
    return [Math.max(-lim, Math.min(lim, pt.x)), Math.max(-lim, Math.min(lim, pt.z))];
  };

  const move = (e) => {
    if (!drag.current) return;
    if (drag.current === '__text__') {
      if (!onMoveText) return;
      const nextOffset = findTextOffset(e.clientX, e.clientY);
      if (nextOffset) onMoveText(nextOffset);
      return;
    }
    const pos = findSurface(e.clientX, e.clientY);
    if (pos) onMove(drag.current, [pos.x, pos.y, pos.z]);
  };

  const end = () => {
    drag.current = null;
    if (controls.current) controls.current.enabled = true;
  };

  return (
    <>
      {/* Three-point studio lighting */}
      <ambientLight intensity={0.45} color="#ffffff" />
      <hemisphereLight intensity={0.65} groundColor="#e4dfd9" color="#fffdf9" />
      <directionalLight
        position={[5, 8, 4]}
        intensity={1.9}
        color="#fff8f0"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0002}
        shadow-camera-left={-3}
        shadow-camera-right={3}
        shadow-camera-top={3}
        shadow-camera-bottom={-3}
      />
      <directionalLight position={[-4, 4, -3]} intensity={0.85} color="#f3f2ff" />
      <directionalLight position={[0, 3, -6]} intensity={0.6} color="#efe7ff" />
      <spotLight position={[0, 9, 0]} angle={0.35} penumbra={0.7} intensity={0.7} color="#ffffff" />

      {/* Local procedural studio environment */}
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={2.2} position={[0, 6, 2]} rotation={[Math.PI / 2, 0, 0]} scale={[8, 6, 1]} color="#fffaf2" />
        <Lightformer form="rect" intensity={1.4} position={[-6, 3, 2]} rotation={[0, Math.PI / 2, 0]} scale={[6, 4, 1]} color="#f5f3ff" />
        <Lightformer form="rect" intensity={1.2} position={[6, 3, -2]} rotation={[0, -Math.PI / 2, 0]} scale={[6, 4, 1]} color="#fff0e2" />
        <Lightformer form="ring" intensity={0.8} position={[0, -4, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={10} color="#eae2d8" />
      </Environment>

      <CakeBoard />
      <CakeMesh design={design} cakeMeshes={cakeMeshes} />

      {(design.objects || []).map((obj) => (
        <group
          key={obj.id}
          position={obj.position}
          rotation={obj.rotation}
          scale={obj.scale}
          onPointerDown={(e) => {
            e.stopPropagation();
            onSelect(obj.id);
            drag.current = obj.id;
            if (controls.current) controls.current.enabled = false;
            e.target?.setPointerCapture?.(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (drag.current === obj.id) {
              e.stopPropagation();
              move(e);
            }
          }}
          onPointerUp={(e) => {
            e.stopPropagation();
            end();
            e.target?.releasePointerCapture?.(e.pointerId);
          }}
          onPointerCancel={end}
        >
          <DecorationShape object={obj} />
          {selectedId === obj.id && (
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.18, 0.012, 8, 32]} />
              <meshBasicMaterial color="#4dabf7" transparent opacity={0.75} depthTest={false} />
            </mesh>
          )}
        </group>
      ))}

      {design.message && (
        <CakeMessage
          message={design.message}
          textStyle={design.textStyle}
          shape={design.shape}
          tiers={design.tiers}
          top={top}
          topRadius={topRadius}
          surfaceColor={topSurfaceColor}
          frontTierColor={frontTierColor}
          selected={selectedId === '__text__'}
          onPointerDown={(e) => {
            if (!onMoveText) return;
            e.stopPropagation();
            onSelect('__text__');
            drag.current = '__text__';
            if (controls.current) controls.current.enabled = false;
            e.target?.setPointerCapture?.(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (drag.current === '__text__') {
              e.stopPropagation();
              move(e);
            }
          }}
          onPointerUp={(e) => {
            if (drag.current === '__text__') {
              e.stopPropagation();
              end();
              e.target?.releasePointerCapture?.(e.pointerId);
            }
          }}
          onPointerCancel={end}
        />
      )}

      <ContactShadows position={[0, -0.05, 0]} opacity={0.38} blur={2.4} far={5} resolution={1024} />
      <OrbitControls
        ref={controls}
        makeDefault
        target={[0, focusY, 0]}
        minDistance={2}
        maxDistance={9}
        maxPolarAngle={Math.PI / 2.05}
        enableDamping
        dampingFactor={0.08}
      />
    </>
  );
}

/* ── Exported scene component ── */
export default function CakeScene({ design, selectedId, onSelect, onMove, onMoveText }) {
  return (
    <div className="scene">
      <SceneErrorBoundary
        fallback={
          <div style={{ display: 'grid', placeItems: 'center', height: '100%', color: '#6f6258', fontSize: 13 }}>
            Unable to initialize 3D preview. Please refresh or enable WebGL.
          </div>
        }
      >
        <Canvas shadows camera={{ position: [3.4, 2.6, 5.0], fov: 32 }} dpr={[1, 2]}>
          <color attach="background" args={['#f5f4f2']} />
          <Suspense fallback={null}>
            <EditorWorld
              design={design}
              selectedId={selectedId}
              onSelect={onSelect}
              onMove={onMove}
              onMoveText={onMoveText}
            />
          </Suspense>
        </Canvas>
      </SceneErrorBoundary>
      <span className="scene-hint">Click text or decorations to select · Drag to move · Drag background to rotate</span>
    </div>
  );
}
