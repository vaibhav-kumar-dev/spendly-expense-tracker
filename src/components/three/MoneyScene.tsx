import { memo, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, RoundedBox } from '@react-three/drei';
import { onCoinPop } from '../../lib/coinEvents';
import {
  COIN_HALF,
  clamp01,
  createCardTexture,
  createCoinGeometry,
  createCoinMaterials,
  createFaceGeometry,
  createShadowTexture,
  dropCurve,
  easeInOutCubic,
  easeOutCubic,
  type CoinMaterials,
} from './coinKit';
import type { TxType } from '../../types';

export interface SceneProps {
  /** Render continuously; false pauses the loop (off-screen or hidden tab). */
  active: boolean;
  /** prefers-reduced-motion: draw one settled frame, no idle motion. */
  reduced: boolean;
  dark: boolean;
  phone: boolean;
  onReady: () => void;
}

const STACK = 7;
const COIN_SCALE = 0.84;
/** Spacing between stacked coins, in the stack's local (unscaled) units. */
const STEP = COIN_HALF * 2 * 1.04;

/** Seeded so the "messy" stack looks the same on every load. */
const rand = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

interface Shared {
  geo: THREE.LatheGeometry;
  faceGeo: THREE.CircleGeometry;
  gold: CoinMaterials;
  mint: CoinMaterials;
  pop: CoinMaterials;
}

function CoinMesh({ shared, mats }: { shared: Shared; mats: CoinMaterials }) {
  return (
    <>
      <mesh geometry={shared.geo} material={mats.body} />
      <mesh geometry={shared.faceGeo} material={mats.face} position-y={0.058} rotation-x={-Math.PI / 2} />
      <mesh geometry={shared.faceGeo} material={mats.face} position-y={-0.058} rotation-x={Math.PI / 2} />
    </>
  );
}

/** Seconds since this component's first frame; frozen at `settled` under reduced motion. */
function useSceneTime(reduced: boolean) {
  const start = useRef<number | null>(null);
  return (elapsed: number) => {
    if (reduced) return 12;
    if (start.current === null) start.current = elapsed;
    return elapsed - start.current;
  };
}

function CoinStack({ shared, reduced }: { shared: Shared; reduced: boolean }) {
  const coins = useRef<(THREE.Group | null)[]>([]);
  const popRing = useRef<THREE.Mesh>(null);
  const pop = useRef<{ at: number | null; kind: TxType }>({ at: null, kind: 'expense' });
  const time = useSceneTime(reduced);
  const clock = useThree((s) => s.clock);

  useEffect(
    () =>
      onCoinPop((kind) => {
        if (reduced) return;
        // small delay so the pop happens as the modal clears
        pop.current = { at: clock.elapsedTime + 0.25, kind };
      }),
    [reduced, clock],
  );

  const layout = useMemo(
    () =>
      Array.from({ length: STACK }, (_, i) => ({
        x: (rand(i) - 0.5) * 0.09,
        z: (rand(i + 20) - 0.5) * 0.09,
        spin: rand(i + 40) * Math.PI * 2,
        tilt: (rand(i + 60) - 0.5) * 0.05,
        y: i * STEP,
        delay: 0.05 + i * 0.085,
      })),
    [],
  );

  useFrame((state) => {
    const t = time(state.clock.elapsedTime);
    layout.forEach((c, i) => {
      const g = coins.current[i];
      if (!g) return;
      const p = clamp01((t - c.delay) / 0.85);
      const fall = dropCurve(p);
      g.position.set(c.x, c.y + fall * (4.2 + i * 0.25), c.z);
      // flips one and a half turns on the way down, landing flat
      const flip = (1 - easeOutCubic(clamp01(p / 0.7))) * (Math.PI * 3 + 0.5);
      g.rotation.set(c.tilt + flip, c.spin + (1 - easeOutCubic(p)) * 2, c.tilt * 0.6);
      g.visible = t > c.delay - 0.05;
    });

    // The top coin pops when a transaction is added
    const top = coins.current[STACK - 1];
    const ring = popRing.current;
    const at = pop.current.at;
    if (top && ring) {
      const pt = at === null ? -1 : (state.clock.elapsedTime - at) / 1.15;
      if (pt >= 0 && pt <= 1) {
        const c = layout[STACK - 1];
        const arc = 4 * pt * (1 - pt);
        top.position.y = c.y + arc * 1.7;
        top.rotation.x = c.tilt + easeInOutCubic(pt) * Math.PI * 2;
        top.rotation.y = c.spin + easeInOutCubic(pt) * Math.PI * 3;
        top.scale.setScalar(1 + Math.sin(pt * Math.PI) * 0.22);
        shared.pop.body.emissiveIntensity = shared.pop.face.emissiveIntensity = Math.sin(pt * Math.PI) * 0.55;
        const rp = clamp01(pt / 0.6);
        ring.visible = true;
        ring.scale.setScalar(0.4 + easeOutCubic(rp) * 2.4);
        (ring.material as THREE.MeshBasicMaterial).opacity = (1 - rp) * 0.8;
      } else {
        top.scale.setScalar(1);
        shared.pop.body.emissiveIntensity = shared.pop.face.emissiveIntensity = 0;
        ring.visible = false;
        if (pt > 1) pop.current.at = null;
      }
    }
  });

  return (
    <group scale={COIN_SCALE}>
      {layout.map((_, i) => (
        <group
          key={i}
          ref={(el) => {
            coins.current[i] = el;
          }}
        >
          <CoinMesh shared={shared} mats={i === STACK - 1 ? shared.pop : i % 3 === 1 ? shared.mint : shared.gold} />
        </group>
      ))}
      <mesh ref={popRing} position-y={(STACK - 1) * STEP + COIN_HALF} rotation-x={-Math.PI / 2} visible={false}>
        <ringGeometry args={[0.95, 1.05, 64]} />
        <meshBasicMaterial color="#d4fb5c" transparent opacity={0} depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  );
}

/** Three loose coins on a tilted orbit around the stack, spinning as they go. */
function OrbitCoins({ shared, reduced }: { shared: Shared; reduced: boolean }) {
  const refs = useRef<(THREE.Group | null)[]>([]);
  const time = useSceneTime(reduced);
  const orbit = useMemo(() => [0, 1, 2].map((k) => ({ phase: (k / 3) * Math.PI * 2 + 0.6, delay: 0.55 + k * 0.14 })), []);

  useFrame((state) => {
    const t = time(state.clock.elapsedTime);
    orbit.forEach((o, k) => {
      const g = refs.current[k];
      if (!g) return;
      const a = o.phase + t * 0.32;
      const p = clamp01((t - o.delay) / 0.9);
      const fall = dropCurve(p);
      g.position.set(Math.cos(a) * 1.85, 0.3 + Math.sin(a * 2) * 0.18 + fall * 4.5, Math.sin(a) * 1.3);
      // coins stand up, face the viewer, and keep spinning
      g.rotation.set(Math.PI / 2 - 0.25 + (1 - easeOutCubic(p)) * Math.PI * 4, 0, a * 1.6 + t * 0.9);
      g.visible = t > o.delay - 0.05;
    });
  });

  return (
    <>
      {orbit.map((o, k) => (
        <group
          key={o.phase}
          ref={(el) => {
            refs.current[k] = el;
          }}
          scale={0.48}
        >
          <CoinMesh shared={shared} mats={k === 1 ? shared.mint : shared.gold} />
        </group>
      ))}
    </>
  );
}

function DebitCard({ reduced }: { reduced: boolean }) {
  const ref = useRef<THREE.Group>(null);
  const invalidate = useThree((s) => s.invalidate);
  const time = useSceneTime(reduced);
  const face = useMemo(() => createCardTexture(invalidate), [invalidate]);
  useEffect(() => () => face.dispose(), [face]);

  useFrame((state) => {
    const g = ref.current;
    if (!g) return;
    const t = time(state.clock.elapsedTime);
    const p = easeOutCubic(clamp01(t / 1.1));
    g.position.set(0.4, 0.5 + Math.sin(t * 0.9 + 1) * 0.07 - (1 - p) * 1.2, -0.9);
    g.rotation.set(-0.32 + Math.sin(t * 0.6) * 0.04, -0.52 + (1 - p) * 1.4, 0.2 + Math.sin(t * 0.5) * 0.03);
    g.scale.setScalar(0.85 + p * 0.15);
  });

  return (
    <group ref={ref}>
      <RoundedBox args={[3.1, 1.95, 0.07]} radius={0.1} smoothness={4} bevelSegments={3}>
        <meshPhysicalMaterial
          color="#0d3a28"
          metalness={0.6}
          roughness={0.24}
          clearcoat={1}
          clearcoatRoughness={0.06}
        />
      </RoundedBox>
      <mesh position-z={0.037}>
        <planeGeometry args={[3.06, 1.92]} />
        <meshStandardMaterial map={face} transparent roughness={0.35} metalness={0.2} polygonOffset polygonOffsetFactor={-2} />
      </mesh>
      {/* EMV chip */}
      <RoundedBox args={[0.42, 0.32, 0.025]} radius={0.045} smoothness={2} position={[-1.08, 0.12, 0.045]}>
        <meshStandardMaterial color="#e6d58a" metalness={1} roughness={0.25} />
      </RoundedBox>
    </group>
  );
}

const Studio = memo(function Studio({ dark }: { dark: boolean }) {
  return (
    <Environment resolution={128} frames={1}>
      <Lightformer form="rect" intensity={dark ? 2.2 : 3} position={[0, 4, 2]} rotation-x={Math.PI / 2} scale={[10, 3, 1]} />
      <Lightformer form="rect" intensity={2.5} color="#c6f432" position={[-5, 1, 1]} rotation-y={Math.PI / 2} scale={[4, 6, 1]} />
      <Lightformer form="rect" intensity={dark ? 2 : 2.6} color="#6ee7b7" position={[5, -1, 2]} rotation-y={-Math.PI / 2} scale={[4, 6, 1]} />
      <Lightformer form="ring" intensity={4} color="#ffffff" position={[2, 2, 5]} scale={2} />
      <Lightformer form="rect" intensity={dark ? 0.8 : 1.6} color={dark ? '#1d4a35' : '#f3f8ef'} position={[0, -4, 0]} rotation-x={-Math.PI / 2} scale={[10, 10, 1]} />
      <color attach="background" args={[dark ? '#123726' : '#cfe3d3']} />
    </Environment>
  );
});

/** Pointer tilt + gentle sway and bob for everything inside. */
function Rig({ reduced, children }: { reduced: boolean; children: React.ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const time = useSceneTime(reduced);

  useEffect(() => {
    if (reduced) return;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [reduced]);

  useFrame((state, delta) => {
    const g = ref.current;
    if (!g) return;
    const t = time(state.clock.elapsedTime);
    const d = Math.min(delta, 0.1);
    const ty = Math.sin(t * 0.22) * 0.28 + pointer.current.x * 0.38;
    const tx = 0.12 + pointer.current.y * 0.22;
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, ty, 3, d);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, tx, 3, d);
    g.position.y = Math.sin(t * 1.05) * 0.08;
  });

  return <group ref={ref}>{children}</group>;
}

function Shadow({ dark }: { dark: boolean }) {
  const tex = useMemo(createShadowTexture, []);
  useEffect(() => () => tex.dispose(), [tex]);
  return (
    <mesh position={[-0.35, -1.62, 0.85]} rotation-x={-Math.PI / 2} scale={[3.8, 2.6, 1]}>
      <planeGeometry />
      <meshBasicMaterial map={tex} transparent opacity={dark ? 0.75 : 0.32} depthWrite={false} />
    </mesh>
  );
}

/** Frames the composition for the container's aspect ratio. */
function CameraFit() {
  const { camera, size } = useThree();
  useEffect(() => {
    const aspect = size.width / Math.max(size.height, 1);
    camera.position.set(0, 0.45, aspect < 0.9 ? 11.2 : aspect < 1.4 ? 9.4 : 8.2);
    camera.lookAt(0, -0.1, 0);
  }, [camera, size]);
  return null;
}

function Scene({ reduced, dark }: { reduced: boolean; dark: boolean }) {
  const shared = useMemo<Shared>(
    () => ({
      geo: createCoinGeometry(64),
      faceGeo: createFaceGeometry(),
      gold: createCoinMaterials('#d2e04a'),
      mint: createCoinMaterials('#c9eedd'),
      pop: createCoinMaterials('#e3f27a', '#c6f432'),
    }),
    [],
  );
  useEffect(
    () => () => {
      shared.geo.dispose();
      shared.faceGeo.dispose();
      shared.gold.dispose();
      shared.mint.dispose();
      shared.pop.dispose();
    },
    [shared],
  );

  return (
    <>
      <CameraFit />
      <ambientLight intensity={dark ? 0.25 : 0.55} />
      <directionalLight position={[3, 5, 4]} intensity={dark ? 1.6 : 2.2} />
      <pointLight position={[-2.5, -0.5, 2.5]} intensity={dark ? 14 : 6} color="#c6f432" distance={9} />
      <Studio dark={dark} />
      <Rig reduced={reduced}>
        <DebitCard reduced={reduced} />
        <group position={[-0.35, -1.52, 0.85]}>
          <CoinStack shared={shared} reduced={reduced} />
        </group>
        <OrbitCoins shared={shared} reduced={reduced} />
      </Rig>
      <Shadow dark={dark} />
    </>
  );
}

/** Signals readiness after the first real frame, so the canvas can fade in over the placeholder. */
function ReadySignal({ onReady }: { onReady: () => void }) {
  const done = useRef(false);
  useFrame(() => {
    if (done.current) return;
    done.current = true;
    requestAnimationFrame(onReady);
  });
  return null;
}

export default function MoneyScene({ active, reduced, dark, phone, onReady }: SceneProps) {
  return (
    <Canvas
      dpr={[1, phone ? 1.25 : 1.5]}
      camera={{ position: [0, 0.45, 8], fov: 30, near: 0.1, far: 50 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      frameloop={reduced ? 'demand' : active ? 'always' : 'never'}
      style={{ touchAction: 'pan-y' }}
    >
      <Scene reduced={reduced} dark={dark} />
      <ReadySignal onReady={onReady} />
    </Canvas>
  );
}
