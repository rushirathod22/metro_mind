import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";

function PuneMetroCoach({ isLead = false, isTail = false }) {
  return (
    <group>
      {/* Main Silver-Ivory Coach Body */}
      <mesh position={[0, 0.42, 0]} castShadow>
        <boxGeometry args={[2.8, 0.72, 0.86]} />
        <meshStandardMaterial color="#E8ECF4" metalness={0.35} roughness={0.28} />
      </mesh>

      {/* Dark Roof Band */}
      <mesh position={[0, 0.81, 0]}>
        <boxGeometry args={[2.76, 0.08, 0.8]} />
        <meshStandardMaterial color="#334155" metalness={0.4} roughness={0.4} />
      </mesh>

      {/* Rooftop HVAC AC Pods */}
      {[-0.65, 0.65].map((x) => (
        <mesh key={x} position={[x, 0.89, 0]}>
          <boxGeometry args={[0.68, 0.1, 0.54]} />
          <meshStandardMaterial color="#94A3B8" metalness={0.4} roughness={0.35} />
        </mesh>
      ))}

      {/* Pantograph on Middle Coach */}
      {!isLead && !isTail && (
        <group position={[0, 0.96, 0]}>
          <mesh position={[0, 0.14, 0]} rotation={[0, 0, 0.35]}>
            <boxGeometry args={[0.04, 0.34, 0.04]} />
            <meshStandardMaterial color="#CBD5E1" metalness={0.7} />
          </mesh>
          <mesh position={[0, 0.28, 0]}>
            <boxGeometry args={[0.12, 0.03, 0.56]} />
            <meshStandardMaterial color="#E2E8F0" metalness={0.8} />
          </mesh>
        </group>
      )}

      {/* Signature Pune Metro Pink/Magenta Lower Band */}
      <mesh position={[0, 0.2, 0]}>
        <boxGeometry args={[2.82, 0.22, 0.88]} />
        <meshStandardMaterial
          color="#E83E8C"
          emissive="#B81768"
          emissiveIntensity={0.45}
          roughness={0.25}
        />
      </mesh>

      {/* Lavender Upper Accent Line */}
      <mesh position={[0, 0.68, 0]}>
        <boxGeometry args={[2.82, 0.07, 0.875]} />
        <meshStandardMaterial color="#9333EA" emissive="#7E22CE" emissiveIntensity={0.35} />
      </mesh>

      {/* Passenger Windows & Twin Doors (both sides) */}
      {[-0.85, 0, 0.85].map((wx, i) => (
        <mesh key={`win-${i}`} position={[wx, 0.48, 0]}>
          <boxGeometry args={[0.42, 0.24, 0.885]} />
          <meshStandardMaterial color="#0F172A" metalness={0.8} roughness={0.1} />
        </mesh>
      ))}
      {[-0.42, 0.42].map((dx, i) => (
        <mesh key={`door-${i}`} position={[dx, 0.41, 0]}>
          <boxGeometry args={[0.32, 0.52, 0.882]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.3} roughness={0.35} />
        </mesh>
      ))}

      {/* Maha Metro Diagonal Tricolour Stripe on Lead Coach */}
      {isLead && (
        <group position={[0.58, 0.42, 0]} rotation={[0, 0, -0.45]}>
          <mesh position={[-0.08, 0, 0]}>
            <boxGeometry args={[0.07, 0.66, 0.89]} />
            <meshStandardMaterial color="#F97316" emissive="#EA580C" emissiveIntensity={0.25} />
          </mesh>
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[0.07, 0.66, 0.89]} />
            <meshStandardMaterial color="#9333EA" emissive="#7E22CE" emissiveIntensity={0.25} />
          </mesh>
          <mesh position={[0.08, 0, 0]}>
            <boxGeometry args={[0.07, 0.66, 0.89]} />
            <meshStandardMaterial color="#22C55E" emissive="#16A34A" emissiveIntensity={0.25} />
          </mesh>
        </group>
      )}

      {/* Aerodynamic Sloped Front / Tail Nose */}
      {(isLead || isTail) && (
        <group position={[isLead ? 1.56 : -1.56, 0.38, 0]} scale={[isLead ? 1 : -1, 1, 1]}>
          {/* Cream/Ivory Nose */}
          <mesh position={[0.05, -0.04, 0]} rotation={[0, 0, -0.22]}>
            <boxGeometry args={[0.52, 0.64, 0.84]} />
            <meshStandardMaterial color="#F1F5F9" metalness={0.35} roughness={0.25} />
          </mesh>
          {/* Dark Panoramic Windshield */}
          <mesh position={[0.18, 0.12, 0]} rotation={[0, 0, -0.32]}>
            <boxGeometry args={[0.32, 0.36, 0.72]} />
            <meshStandardMaterial color="#090D16" metalness={0.9} roughness={0.08} />
          </mesh>
          {/* Purple + Pink U-Frame Accent */}
          <mesh position={[0.28, -0.18, 0]}>
            <boxGeometry args={[0.16, 0.1, 0.78]} />
            <meshStandardMaterial color="#E83E8C" emissive="#E83E8C" emissiveIntensity={0.8} />
          </mesh>
          {/* Dual Glowing Headlights */}
          {[-0.26, 0.26].map((hz) => (
            <mesh key={hz} position={[0.33, -0.14, hz]}>
              <boxGeometry args={[0.05, 0.08, 0.14]} />
              <meshStandardMaterial color="#FFFBEB" emissive="#FF65B4" emissiveIntensity={2.8} />
            </mesh>
          ))}
        </group>
      )}

      {/* Undercarriage Bogies & Wheels */}
      {[-0.85, 0.85].map((bx) => (
        <group key={bx} position={[bx, 0.04, 0]}>
          <mesh>
            <boxGeometry args={[0.62, 0.12, 0.7]} />
            <meshStandardMaterial color="#1E293B" roughness={0.8} />
          </mesh>
          {[-0.18, 0.18].map((wx) => (
            <mesh key={wx} position={[wx, -0.05, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.09, 0.09, 0.78, 12]} />
              <meshStandardMaterial color="#475569" metalness={0.7} />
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
      // Smooth continuous motion with gentle slowdown near the station
      const x = ((t * 2.4 + 16) % 34) - 17;
      trainRef.current.position.x = x;
    }
    if (pulseRef.current) {
      pulseRef.current.position.x = ((t * 5.0 + 16) % 34) - 17;
    }
  });

  return (
    <group>
      <group ref={trainRef} position={[1.2, 1.15, 0.35]}>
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

      {/* Traveling Pink Light Strip on Track */}
      <mesh ref={pulseRef} position={[0, 1.08, 0.85]}>
        <boxGeometry args={[3.2, 0.05, 0.07]} />
        <meshStandardMaterial color="#FF65B4" emissive="#FF65B4" emissiveIntensity={2.6} />
      </mesh>
    </group>
  );
}

function PuneMetroStation({ reducedMotion }) {
  const nodeRef = useRef();

  useFrame((state) => {
    if (reducedMotion || !nodeRef.current) return;
    const s = 1 + 0.16 * Math.sin(state.clock.getElapsedTime() * 2.5);
    nodeRef.current.scale.set(s, s, 1);
  });

  const ribs = [-3.6, -2.4, -1.2, 0, 1.2, 2.4, 3.6];

  return (
    <group position={[1.2, 1.0, 0]}>
      {/* Elevated Platform Deck */}
      <mesh position={[0, 0.08, -0.85]}>
        <boxGeometry args={[8.4, 0.22, 1.65]} />
        <meshStandardMaterial color="#334155" roughness={0.65} metalness={0.2} />
      </mesh>

      {/* Tactile Yellow Platform Safety Edge */}
      <mesh position={[0, 0.2, -0.06]}>
        <boxGeometry args={[8.4, 0.02, 0.08]} />
        <meshStandardMaterial color="#FFBF69" emissive="#F59E0B" emissiveIntensity={0.45} />
      </mesh>

      {/* Iconic Curved Pune Metro Station Canopy (Ribbed Steel & Translucent Roof) */}
      <mesh position={[0, 2.15, -0.45]} rotation={[0.12, 0, Math.PI / 2]}>
        <cylinderGeometry args={[1.9, 1.9, 8.6, 20, 1, true, 0, Math.PI]} />
        <meshStandardMaterial
          color="#94A3B8"
          transparent
          opacity={0.28}
          metalness={0.5}
          roughness={0.2}
          side={2}
        />
      </mesh>

      {/* Signature Pink Architectural Wave Arch */}
      <mesh position={[0, 1.85, 0.65]} rotation={[0, 0, 0]}>
        <torusGeometry args={[1.65, 0.07, 12, 32, Math.PI]} />
        <meshStandardMaterial color="#E83E8C" emissive="#E83E8C" emissiveIntensity={1.4} />
      </mesh>

      {/* Steel Canopy Ribs */}
      {ribs.map((rx) => (
        <mesh key={rx} position={[rx, 2.15, -0.45]} rotation={[0.12, Math.PI / 2, 0]}>
          <torusGeometry args={[1.92, 0.035, 8, 24, Math.PI]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.6} roughness={0.3} />
        </mesh>
      ))}

      {/* Station Concourse Support Columns */}
      {[-3.2, 0, 3.2].map((cx) => (
        <mesh key={cx} position={[cx, -0.95, -0.9]}>
          <boxGeometry args={[0.45, 2.2, 0.6]} />
          <meshStandardMaterial color="#1E293B" roughness={0.75} />
        </mesh>
      ))}

      {/* Glowing Station Nameboard */}
      <mesh position={[0, 1.48, -1.45]}>
        <boxGeometry args={[3.2, 0.36, 0.08]} />
        <meshStandardMaterial color="#E83E8C" emissive="#B81768" emissiveIntensity={0.9} />
      </mesh>

      {/* Pulsing Station Marker */}
      <mesh ref={nodeRef} position={[0, 2.85, 0.65]}>
        <torusGeometry args={[0.24, 0.045, 12, 24]} />
        <meshStandardMaterial color="#FF65B4" emissive="#FF65B4" emissiveIntensity={2.0} />
      </mesh>
    </group>
  );
}

function ViaductAndTracks() {
  const pillars = [-14, -9.5, -5, -0.5, 4, 8.5, 13];
  const sleepers = useMemo(() => {
    const arr = [];
    for (let x = -18; x <= 18; x += 0.65) arr.push(x);
    return arr;
  }, []);

  return (
    <group>
      {/* Concrete Viaduct Box Girder */}
      <mesh position={[0, 0.85, 0.35]}>
        <boxGeometry args={[42, 0.36, 1.7]} />
        <meshStandardMaterial color="#1E293B" roughness={0.75} metalness={0.2} />
      </mesh>

      {/* Dual Steel Rails */}
      {[-0.24, 0.24].map((rz) => (
        <mesh key={rz} position={[0, 1.07, 0.35 + rz]}>
          <boxGeometry args={[42, 0.04, 0.05]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.85} roughness={0.2} />
        </mesh>
      ))}

      {/* Concrete Sleepers */}
      {sleepers.map((sx) => (
        <mesh key={sx} position={[sx, 1.04, 0.35]}>
          <boxGeometry args={[0.18, 0.03, 0.92]} />
          <meshStandardMaterial color="#334155" roughness={0.85} />
        </mesh>
      ))}

      {/* Pink Illuminated Track Edge */}
      <mesh position={[0, 1.05, 1.18]}>
        <boxGeometry args={[42, 0.04, 0.05]} />
        <meshStandardMaterial color="#E83E8C" emissive="#E83E8C" emissiveIntensity={1.5} />
      </mesh>

      {/* Overhead Catenary Wire & Masts */}
      <mesh position={[0, 2.55, 0.35]}>
        <boxGeometry args={[42, 0.015, 0.015]} />
        <meshStandardMaterial color="#94A3B8" metalness={0.8} />
      </mesh>
      {[-12, -6, 6, 12].map((mx) => (
        <group key={mx} position={[mx, 1.85, 1.05]}>
          <mesh>
            <boxGeometry args={[0.07, 1.7, 0.07]} />
            <meshStandardMaterial color="#64748B" metalness={0.6} />
          </mesh>
          <mesh position={[0, 0.72, -0.35]}>
            <boxGeometry args={[0.05, 0.05, 0.75]} />
            <meshStandardMaterial color="#64748B" metalness={0.6} />
          </mesh>
        </group>
      ))}

      {/* Viaduct Pillars */}
      {pillars.map((x) => (
        <mesh key={x} position={[x, -0.8, 0.35]}>
          <boxGeometry args={[0.62, 3.1, 0.85]} />
          <meshStandardMaterial color="#162038" roughness={0.85} />
        </mesh>
      ))}

      {/* Urban Ground & Mula-Mutha River Reflection Strip */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.2, 0]}>
        <planeGeometry args={[80, 40]} />
        <meshStandardMaterial color="#090E1C" roughness={0.9} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.18, 4.5]}>
        <planeGeometry args={[80, 4.2]} />
        <meshStandardMaterial color="#111C38" metalness={0.75} roughness={0.18} />
      </mesh>
    </group>
  );
}

function PuneSkyline({ reducedMotion }) {
  const skylineRef = useRef();
  const buildings = useMemo(() => {
    const items = [];
    for (let i = -16; i <= 16; i += 2.0) {
      const h = 2.4 + ((Math.abs(i * 19) % 8) * 0.7);
      const w = 1.25 + ((Math.abs(i * 7) % 3) * 0.22);
      const z = -4.8 - ((Math.abs(i * 11) % 4) * 1.4);
      items.push({ x: i, h, w, z, accent: Math.abs(Math.round(i)) % 2 === 0 });
    }
    return items;
  }, []);

  useFrame((state) => {
    if (reducedMotion || !skylineRef.current) return;
    skylineRef.current.position.x = Math.sin(state.clock.getElapsedTime() * 0.14) * 0.3;
  });

  return (
    <group ref={skylineRef}>
      {buildings.map((b, i) => (
        <group key={i} position={[b.x, b.h / 2 - 2.2, b.z]}>
          <mesh>
            <boxGeometry args={[b.w, b.h, b.w]} />
            <meshStandardMaterial color="#131B33" roughness={0.8} metalness={0.2} />
          </mesh>
          {b.accent && (
            <mesh position={[0, b.h / 2 - 0.15, b.w / 2 + 0.01]}>
              <boxGeometry args={[b.w * 0.68, 0.07, 0.02]} />
              <meshStandardMaterial
                color={i % 3 === 0 ? "#E83E8C" : "#B99AFF"}
                emissive={i % 3 === 0 ? "#E83E8C" : "#B99AFF"}
                emissiveIntensity={1.0}
              />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
}

export default function MetroScene3D({ reducedMotion = false }) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [4.2, 3.0, 9.2], fov: 42 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      className="w-full h-full"
    >
      <color attach="background" args={["#0B1020"]} />
      <fog attach="fog" args={["#0B1020", 14, 38]} />

      <hemisphereLight intensity={0.95} color="#CBD5E1" groundColor="#0B1020" />
      <directionalLight position={[8, 12, 10]} intensity={1.85} color="#F8FAFC" />
      <pointLight position={[2, 3.5, 4.5]} intensity={3.2} color="#FF65B4" distance={22} />
      <pointLight position={[-4, 3, 4]} intensity={1.8} color="#B99AFF" distance={18} />

      <group position={[1.2, -0.35, 0]} rotation={[0, -0.18, 0]}>
        <ViaductAndTracks />
        <PuneMetroStation reducedMotion={reducedMotion} />
        <PuneMetroTrain reducedMotion={reducedMotion} />
        <PuneSkyline reducedMotion={reducedMotion} />
      </group>
    </Canvas>
  );
}
