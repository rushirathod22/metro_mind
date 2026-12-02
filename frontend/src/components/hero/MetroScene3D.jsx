import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

const STATION_X = [-9, 0, 9];

function MetroTrain({ reducedMotion }) {
  const trainRef = useRef();
  const pulseRef = useRef();

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();
    if (trainRef.current) {
      // Smooth continuous loop across the elevated viaduct
      const x = ((t * 2.6 + 18) % 36) - 18;
      trainRef.current.position.x = x;
    }
    if (pulseRef.current) {
      const px = ((t * 5.2 + 18) % 36) - 18;
      pulseRef.current.position.x = px;
    }
  });

  return (
    <group>
      {/* Moving 3-car Metro Train */}
      <group ref={trainRef} position={[0, 1.38, 0]}>
        {[-2.35, 0, 2.35].map((offset, idx) => (
          <group key={idx} position={[offset, 0, 0]}>
            {/* Train Body */}
            <mesh castShadow>
              <boxGeometry args={[2.1, 0.58, 0.72]} />
              <meshStandardMaterial color="#E2E8F0" metalness={0.45} roughness={0.25} />
            </mesh>
            {/* Pink Line Livery Stripe */}
            <mesh position={[0, -0.1, 0]}>
              <boxGeometry args={[2.12, 0.14, 0.74]} />
              <meshStandardMaterial
                color="#E83E8C"
                emissive="#E83E8C"
                emissiveIntensity={0.65}
                roughness={0.3}
              />
            </mesh>
            {/* Illuminated Windows */}
            <mesh position={[0, 0.1, 0]}>
              <boxGeometry args={[1.82, 0.18, 0.74]} />
              <meshStandardMaterial
                color="#B99AFF"
                emissive="#B99AFF"
                emissiveIntensity={0.45}
                roughness={0.2}
              />
            </mesh>
          </group>
        ))}
        {/* Front Headlight Glow */}
        <mesh position={[3.42, -0.05, 0]}>
          <boxGeometry args={[0.08, 0.14, 0.52]} />
          <meshStandardMaterial color="#FF65B4" emissive="#FF65B4" emissiveIntensity={2.2} />
        </mesh>
      </group>

      {/* Traveling Pink Light Pulse along the Track */}
      <mesh ref={pulseRef} position={[0, 1.02, 0.42]}>
        <boxGeometry args={[2.6, 0.06, 0.08]} />
        <meshStandardMaterial color="#FF65B4" emissive="#FF65B4" emissiveIntensity={2.5} />
      </mesh>
    </group>
  );
}

function StationMarkers({ reducedMotion }) {
  const ringsRef = useRef([]);

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();
    ringsRef.current.forEach((mesh, idx) => {
      if (!mesh) return;
      const scale = 1 + 0.18 * Math.sin(t * 2.4 + idx * 1.3);
      mesh.scale.set(scale, scale, 1);
    });
  });

  return (
    <group>
      {STATION_X.map((x, idx) => (
        <group key={x} position={[x, 1.0, 0]}>
          {/* Station Platform & Canopy */}
          <mesh position={[0, 0.05, -0.75]}>
            <boxGeometry args={[3.4, 0.16, 0.85]} />
            <meshStandardMaterial color="#1D2640" metalness={0.3} roughness={0.6} />
          </mesh>
          <mesh position={[0, 1.05, -0.75]}>
            <boxGeometry args={[3.6, 0.08, 1.05]} />
            <meshStandardMaterial color="#151C30" metalness={0.5} roughness={0.3} />
          </mesh>
          <mesh position={[0, 1.01, -0.25]}>
            <boxGeometry args={[3.6, 0.04, 0.06]} />
            <meshStandardMaterial color="#E83E8C" emissive="#E83E8C" emissiveIntensity={1.6} />
          </mesh>
          {/* Pulsing Station Node */}
          <mesh
            ref={(el) => {
              ringsRef.current[idx] = el;
            }}
            position={[0, 1.42, 0.4]}
          >
            <torusGeometry args={[0.22, 0.04, 12, 24]} />
            <meshStandardMaterial color="#FF65B4" emissive="#FF65B4" emissiveIntensity={1.8} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Skyline({ reducedMotion }) {
  const skylineRef = useRef();
  const buildings = useMemo(() => {
    const items = [];
    for (let i = -16; i <= 16; i += 2.1) {
      const h = 2.2 + ((Math.abs(i * 17) % 7) * 0.75);
      const w = 1.3 + ((Math.abs(i * 5) % 3) * 0.25);
      const z = -4.2 - ((Math.abs(i * 11) % 4) * 1.4);
      items.push({ x: i, h, w, z, accent: Math.abs(Math.round(i)) % 3 === 0 });
    }
    return items;
  }, []);

  useFrame((state) => {
    if (reducedMotion || !skylineRef.current) return;
    // Minimal subtle parallax
    skylineRef.current.position.x = Math.sin(state.clock.getElapsedTime() * 0.15) * 0.35;
  });

  return (
    <group ref={skylineRef}>
      {buildings.map((b, i) => (
        <group key={i} position={[b.x, b.h / 2 - 2.2, b.z]}>
          <mesh>
            <boxGeometry args={[b.w, b.h, b.w]} />
            <meshStandardMaterial color="#11182D" roughness={0.85} metalness={0.15} />
          </mesh>
          {b.accent && (
            <mesh position={[0, b.h / 2 - 0.12, b.w / 2 + 0.01]}>
              <boxGeometry args={[b.w * 0.7, 0.06, 0.02]} />
              <meshStandardMaterial
                color={i % 2 === 0 ? "#E83E8C" : "#B99AFF"}
                emissive={i % 2 === 0 ? "#E83E8C" : "#B99AFF"}
                emissiveIntensity={1.1}
              />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
}

function ElevatedViaduct() {
  const pillars = [-14, -9, -4.5, 0, 4.5, 9, 14];
  return (
    <group>
      {/* Main Viaduct Deck */}
      <mesh position={[0, 0.9, 0]}>
        <boxGeometry args={[42, 0.28, 1.3]} />
        <meshStandardMaterial color="#151C30" roughness={0.7} metalness={0.25} />
      </mesh>
      {/* Pink Illuminated Railway Strip */}
      <mesh position={[0, 1.05, 0.42]}>
        <boxGeometry args={[42, 0.04, 0.06]} />
        <meshStandardMaterial color="#E83E8C" emissive="#E83E8C" emissiveIntensity={1.3} />
      </mesh>
      <mesh position={[0, 1.05, -0.42]}>
        <boxGeometry args={[42, 0.04, 0.06]} />
        <meshStandardMaterial color="#B99AFF" emissive="#B99AFF" emissiveIntensity={0.6} />
      </mesh>
      {/* Support Pillars */}
      {pillars.map((x) => (
        <mesh key={x} position={[x, -0.8, 0]}>
          <boxGeometry args={[0.55, 3.2, 0.75]} />
          <meshStandardMaterial color="#12192C" roughness={0.8} />
        </mesh>
      ))}
      {/* Ground Plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.2, 0]}>
        <planeGeometry args={[80, 40]} />
        <meshStandardMaterial color="#080C18" roughness={0.95} />
      </mesh>
    </group>
  );
}

export default function MetroScene3D({ reducedMotion = false }) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 2.9, 10.5], fov: 44 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      className="w-full h-full"
    >
      <color attach="background" args={["#0B1020"]} />
      <fog attach="fog" args={["#0B1020", 12, 34]} />

      <ambientLight intensity={0.65} color="#B99AFF" />
      <directionalLight position={[8, 12, 8]} intensity={1.25} color="#F8FAFC" />
      <pointLight position={[0, 3, 4]} intensity={2.2} color="#E83E8C" distance={22} />
      <pointLight position={[-8, 2.5, 3]} intensity={1.4} color="#B99AFF" distance={16} />

      <group position={[0, -0.4, 0]} rotation={[0, -0.08, 0]}>
        <ElevatedViaduct />
        <StationMarkers reducedMotion={reducedMotion} />
        <MetroTrain reducedMotion={reducedMotion} />
        <Skyline reducedMotion={reducedMotion} />
      </group>
    </Canvas>
  );
}
