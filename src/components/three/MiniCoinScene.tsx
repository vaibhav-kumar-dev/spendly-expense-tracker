import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { createCoinGeometry, createCoinMaterials, createFaceGeometry } from './coinKit';

const UP = new THREE.Vector3(0, 1, 0);

export interface MiniCoinProps {
  active: boolean;
  reduced: boolean;
  onReady: () => void;
}

function SpinningCoin({ reduced, onReady }: { reduced: boolean; onReady: () => void }) {
  const ref = useRef<THREE.Group>(null);
  const ready = useRef(false);
  const parts = useMemo(() => ({ geo: createCoinGeometry(48), face: createFaceGeometry(), mats: createCoinMaterials('#d9e85a') }), []);
  useEffect(
    () => () => {
      parts.geo.dispose();
      parts.face.dispose();
      parts.mats.dispose();
    },
    [parts],
  );

  useFrame((state) => {
    const g = ref.current;
    if (g) {
      const t = reduced ? 0.6 : state.clock.elapsedTime;
      g.rotation.set(Math.PI / 2 - 0.15, 0, 0);
      g.rotateOnWorldAxis(UP, t * 1.8);
      g.position.y = reduced ? 0 : Math.sin(t * 2) * 0.06;
    }
    if (!ready.current) {
      ready.current = true;
      requestAnimationFrame(onReady);
    }
  });

  return (
    <group ref={ref}>
      <mesh geometry={parts.geo} material={parts.mats.body} />
      <mesh geometry={parts.face} material={parts.mats.face} position-y={0.058} rotation-x={-Math.PI / 2} />
      <mesh geometry={parts.face} material={parts.mats.face} position-y={-0.058} rotation-x={Math.PI / 2} />
    </group>
  );
}

/** A single glossy coin spinning in place: used for empty states. */
export default function MiniCoinScene({ active, reduced, onReady }: MiniCoinProps) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 4.2], fov: 32 }}
      gl={{ antialias: true, alpha: true }}
      frameloop={reduced ? 'demand' : active ? 'always' : 'never'}
    >
      <ambientLight intensity={0.5} />
      <directionalLight position={[2, 3, 4]} intensity={2} />
      <Environment resolution={64} frames={1}>
        <Lightformer form="rect" intensity={3} position={[0, 3, 2]} rotation-x={Math.PI / 2} scale={[8, 3, 1]} />
        <Lightformer form="rect" intensity={2.5} color="#c6f432" position={[-4, 0, 1]} rotation-y={Math.PI / 2} scale={[3, 5, 1]} />
        <Lightformer form="rect" intensity={2} color="#6ee7b7" position={[4, 0, 1]} rotation-y={-Math.PI / 2} scale={[3, 5, 1]} />
      </Environment>
      <SpinningCoin reduced={reduced} onReady={onReady} />
    </Canvas>
  );
}
