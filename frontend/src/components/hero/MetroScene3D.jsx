import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";

function PuneMetroCoach({ isLead = false, isTail = false }) {
  return (
    <group>
      {/* Sleek Metallic Silver-White Coach Body */}
      <mesh position={[0, 0.42, 0]} castShadow>
        <boxGeometry args={[2.8, 0.72, 0.86]} />
        <meshStandardMaterial color="#E2E8F0" metalness={0.45} roughness={0.22} />
      </mesh>

      {/* Roof & HVAC AC Pods */}
      <mesh position={[0, 0.81, 0]}>
        <boxGeometry args={[2.76, 0.08, 0.8]} />
        <meshStandardMaterial color="#64748B" metalness={0.45} roughness={0.35} />
      </mesh>
      {[-0.65, 0.65].map((x) => (
        <mesh key={x} position={[x, 0.89, 0]}>
          <boxGeometry args={[0.68, 0.1, 0.54]} />
          <meshStandardMaterial color="#94A3B8" metalness={0.4} roughness={0.3} />
        </mesh>
      ))}

      {/* Pantograph */}
      {!isLead && !isTail && (
        <group position={[0, 0.96, 0]}>
          <mesh position={[0, 0.14, 0]} rotation={[0, 0, 0.35]}>
            <boxGeometry args={[0.04, 0.34, 0.04]} />
            <meshStandardMaterial color="#CBD5E1" metalness={0.75} />
          </mesh>
          <mesh position={[0, 0.28, 0]}>
            <boxGeometry args={[0.12, 0.03, 0.56]} />
            <meshStandardMaterial color="#F1F5F9" metalness={0.8} />
          </mesh>
        </group>
      )}

      {/* Signature Pune Metro Pink/Magenta Lower Band */}
      <mesh position={[0, 0.2, 0]}>
        <boxGeometry args={[2.82, 0.22, 0.88]} />
        <meshStandardMaterial color="#E83E8C" emissive="#B81768" emissiveIntensity={0.45} roughness={0.25} />
      </mesh>

      {/* Purple Upper Accent Line */}
      <mesh position={[0, 0.68, 0]}>
        <boxGeometry args={[2.82, 0.06, 0.875]} />
        <meshStandardMaterial color="#9333EA" emissive="#7E22CE" emissiveIntensity={0.3} />
      </mesh>

      {/* Warm Lit Passenger Windows & Twin Doors */}
      {[-0.85, 0, 0.85].map((wx, i) => (
        <mesh key={`win-${i}`} position={[wx, 0.48, 0]}>
          <boxGeometry args={[0.42, 0.24, 0.885]} />
          <meshStandardMaterial color="#FEF3C7" emissive="#F59E0B" emissiveIntensity={0.65} roughness={0.18} />
        </mesh>
      ))}
      {[-0.42, 0.42].map((dx, i) => (
        <mesh key={`door-${i}`} position={[dx, 0.41, 0]}>
          <boxGeometry args={[0.32, 0.52, 0.882]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.25} roughness={0.35} />
        </mesh>
      ))}

      {/* Maha Metro Diagonal Tricolour Stripe */}
      {isLead && (
        <group position={[0.58, 0.42, 0]} rotation={[0, 0, -0.45]}>
          <mesh position={[-0.08, 0, 0]}>
            <boxGeometry args={[0.06, 0.66, 0.89]} />
            <meshStandardMaterial color="#F97316" />
          </mesh>
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[0.06, 0.66, 0.89]} />
            <meshStandardMaterial color="#9333EA" />
          </mesh>
          <mesh position={[0.08, 0, 0]}>
            <boxGeometry args={[0.06, 0.66, 0.89]} />
            <meshStandardMaterial color="#22C55E" />
          </mesh>
        </group>
      )}

      {/* Aerodynamic Sloped Nose */}
      {(isLead || isTail) && (
        <group position={[isLead ? 1.56 : -1.56, 0.38, 0]} scale={[isLead ? 1 : -1, 1, 1]}>
          <mesh position={[0.05, -0.04, 0]} rotation={[0, 0, -0.22]}>
            <boxGeometry args={[0.52, 0.64, 0.84]} />
            <meshStandardMaterial color="#E2E8F0" metalness={0.35} roughness={0.24} />
          </mesh>
          <mesh position={[0.18, 0.12, 0]} rotation={[0, 0, -0.32]}>
            <boxGeometry args={[0.32, 0.36, 0.72]} />
            <meshStandardMaterial color="#0F172A" metalness={0.9} roughness={0.08} />
          </mesh>
          <mesh position={[0.28, -0.18, 0]}>
            <boxGeometry args={[0.16, 0.1, 0.78]} />
            <meshStandardMaterial color="#E83E8C" emissive="#E83E8C" emissiveIntensity={0.75} />
          </mesh>
          {[-0.26, 0.26].map((hz) => (
            <mesh key={hz} position={[0.33, -0.14, hz]}>
              <boxGeometry args={[0.05, 0.08, 0.14]} />
              <meshStandardMaterial color="#FFFBEB" emissive="#FF65B4" emissiveIntensity={2.4} />
            </mesh>
          ))}
        </group>
      )}

      {/* Bogies & Wheels */}
      {[-0.85, 0.85].map((bx) => (
        <group key={bx} position={[bx, 0.04, 0]}>
          <mesh>
            <boxGeometry args={[0.62, 0.12, 0.7]} />
            <meshStandardMaterial color="#1E293B" roughness={0.75} />
          </mesh>
          {[-0.18, 0.18].map((wx) => (
            <mesh key={wx} position={[wx, -0.05, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.09, 0.09, 0.78, 12]} />
              <meshStandardMaterial color="#64748B" metalness={0.7} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

function PuneMetroTrain({ reducedMotion }) {
  const trainRef = useRef();
  const pulseRef = useRef();

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.getElapsedTime();
    if (trainRef.current) {
      // Smoothly glides back and forth inside the dedicated 3D stage so it stays centered
      trainRef.current.position.x = Math.sin(t * 0.42) * 3.8;
    }
    if (pulseRef.current) {
      pulseRef.current.position.x = ((t * 4.5 + 12) % 24) - 12;
    }
  });

  return (
    <group>
      <group ref={trainRef} position={[0, 1.15, 0.35]}>
        <group position={[-2.95, 0, 0]}>
          <PuneMetroCoach isTail />
        </group>
        <group position={[0, 0, 0]}>
          <PuneMetroCoach />
        </group>
        <group position={[2.95, 0, 0]}>
          <PuneMetroCoach isLead />
        </group>
      </group>

      {/* Traveling Pink Light Pulse */}
      <mesh ref={pulseRef} position={[0, 1.08, 1.18]}>
        <boxGeometry args={[2.8, 0.05, 0.06]} />
        <meshStandardMaterial color="#FF65B4" emissive="#FF65B4" emissiveIntensity={2.5} />
      </mesh>
    </group>
  );
}

function ViaductAndTracks() {
  const pillars = [-10, -5, 0, 5, 10];
  const sleepers = useMemo(() => {
    const arr = [];
    for (let x = -14; x <= 14; x += 0.65) arr.push(x);
    return arr;
  }, []);

  return (
    <group>
      {/* Concrete Viaduct */}
      <mesh position={[0, 0.85, 0.35]}>
        <boxGeometry args={[32, 0.36, 1.7]} />
        <meshStandardMaterial color="#475569" roughness={0.55} metalness={0.25} />
      </mesh>

      {/* Dual Steel Rails */}
      {[-0.24, 0.24].map((rz) => (
        <mesh key={rz} position={[0, 1.07, 0.35 + rz]}>
          <boxGeometry args={[32, 0.04, 0.05]} />
          <meshStandardMaterial color="#E2E8F0" metalness={0.85} roughness={0.2} />
        </mesh>
      ))}

      {/* Concrete Sleepers */}
      {sleepers.map((sx) => (
        <mesh key={sx} position={[sx, 1.04, 0.35]}>
          <boxGeometry args={[0.18, 0.03, 0.92]} />
          <meshStandardMaterial color="#334155" roughness={0.8} />
        </mesh>
      ))}

      {/* Pink Illuminated Track Edge */}
      <mesh position={[0, 1.05, 1.18]}>
        <boxGeometry args={[32, 0.045, 0.05]} />
        <meshStandardMaterial color="#E83E8C" emissive="#E83E8C" emissiveIntensity={1.6} />
      </mesh>

      {/* Overhead Catenary Wire & Masts */}
      <mesh position={[0, 2.55, 0.35]}>
        <boxGeometry args={[32, 0.015, 0.015]} />
        <meshStandardMaterial color="#CBD5E1" metalness={0.8} />
      </mesh>
      {[-8, 0, 8].map((mx) => (
        <group key={mx} position={[mx, 1.85, 1.05]}>
          <mesh>
            <boxGeometry args={[0.06, 1.7, 0.06]} />
            <meshStandardMaterial color="#94A3B8" metalness={0.5} />
          </mesh>
          <mesh position={[0, 0.72, -0.35]}>
            <boxGeometry args={[0.04, 0.04, 0.75]} />
            <meshStandardMaterial color="#94A3B8" metalness={0.5} />
          </mesh>
        </group>
      ))}

      {/* Viaduct Pillars */}
      {pillars.map((x) => (
        <mesh key={x} position={[x, -0.8, 0.35]}>
          <boxGeometry args={[0.55, 3.1, 0.75]} />
          <meshStandardMaterial color="#334155" roughness={0.7} />
        </mesh>
      ))}

      {/* Sleek Studio Ground Grid */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.2, 0]}>
        <planeGeometry args={[60, 30]} />
        <meshStandardMaterial color="#0D1429" roughness={0.85} metalness={0.2} />
      </mesh>
    </group>
  );
}

function ArchitecturalSkyline({ reducedMotion }) {
  const groupRef = useRef();
  const towers = useMemo(
    () => [
      { x: -7.5, h: 4.4, w: 1.5, z: -4.2, glow: "#E83E8C" },
      { x: -4.8, h: 5.8, w: 1.7, z: -5.4, glow: "#B99AFF" },
      { x: -2.0, h: 3.9, w: 1.4, z: -4.5, glow: "#38D996" },
      { x: 1.2, h: 6.4, w: 1.8, z: -5.8, glow: "#E83E8C" },
      { x: 4.3, h: 4.9, w: 1.6, z: -4.6, glow: "#B99AFF" },
      { x: 7.4, h: 5.3, w: 1.7, z: -5.2, glow: "#FF65B4" },
    ],
    []
  );

  useFrame((state) => {
    if (reducedMotion || !groupRef.current) return;
    groupRef.current.position.x = Math.sin(state.clock.getElapsedTime() * 0.2) * 0.2;
  });

  return (
    <group ref={groupRef}>
      {towers.map((t, i) => (
        <group key={i} position={[t.x, t.h / 2 - 2.2, t.z]}>
          <mesh>
            <boxGeometry args={[t.w, t.h, t.w]} />
            <meshStandardMaterial color="#182240" roughness={0.45} metalness={0.45} />
          </mesh>
          {/* Sleek Roofline Neon Accent */}
          <mesh position={[0, t.h / 2 + 0.03, 0]}>
            <boxGeometry args={[t.w + 0.04, 0.06, t.w + 0.04]} />
            <meshStandardMaterial color={t.glow} emissive={t.glow} emissiveIntensity={1.2} />
          </mesh>
          {/* Architectural Window Strips */}
          {[-0.22, 0.08, 0.34].map((wy, wi) => (
            <mesh key={wi} position={[0, t.h * wy, t.w / 2 + 0.01]}>
              <boxGeometry args={[t.w * 0.72, 0.1, 0.02]} />
              <meshStandardMaterial color="#E2E8F0" emissive={t.glow} emissiveIntensity={0.45} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

export default function MetroScene3D({ reducedMotion = false }) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 2.1, 9.6], fov: 40 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      className="w-full h-full"
    >
      <color attach="background" args={["#0F1733"]} />
      <fog attach="fog" args={["#0F1733", 14, 34]} />

      <hemisphereLight intensity={1.4} color="#E2E8F0" groundColor="#0B1020" />
      <directionalLight position={[6, 10, 8]} intensity={2.2} color="#FFFBEB" />
      <pointLight position={[0, 3.2, 4.5]} intensity={3.0} color="#FF65B4" distance={20} />
      <pointLight position={[-4, 2.5, 4]} intensity={1.8} color="#B99AFF" distance={16} />

      <group position={[0, -0.65, 0]} rotation={[0, -0.14, 0]}>
        <ViaductAndTracks />
        <PuneMetroTrain reducedMotion={reducedMotion} />
        <ArchitecturalSkyline reducedMotion={reducedMotion} />
      </group>
    </Canvas>
  );
}
