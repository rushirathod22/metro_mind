import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

function SkyBackdrop() {
  // Bright sunlit daytime sky gradient
  const skyTexture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 16;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0.0, "#38BDF8");
    grad.addColorStop(0.45, "#7DD3FC");
    grad.addColorStop(0.78, "#E0F2FE");
    grad.addColorStop(1.0, "#FDE68A");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 16, 256);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  return (
    <mesh position={[0, 4.5, -24]}>
      <planeGeometry args={[120, 44]} />
      <meshBasicMaterial map={skyTexture} depthWrite={false} fog={false} />
    </mesh>
  );
}

function PuneMetroCoach({ isLead = false, isTail = false }) {
  return (
    <group>
      {/* Bright Silver-White Coach Body */}
      <mesh position={[0, 0.42, 0]} castShadow>
        <boxGeometry args={[2.8, 0.72, 0.86]} />
        <meshStandardMaterial color="#F8FAFC" metalness={0.25} roughness={0.25} />
      </mesh>

      {/* Roof & HVAC AC Pods */}
      <mesh position={[0, 0.81, 0]}>
        <boxGeometry args={[2.76, 0.08, 0.8]} />
        <meshStandardMaterial color="#94A3B8" metalness={0.35} roughness={0.35} />
      </mesh>
      {[-0.65, 0.65].map((x) => (
        <mesh key={x} position={[x, 0.89, 0]}>
          <boxGeometry args={[0.68, 0.1, 0.54]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.35} roughness={0.3} />
        </mesh>
      ))}

      {/* Pantograph on Middle Coach */}
      {!isLead && !isTail && (
        <group position={[0, 0.96, 0]}>
          <mesh position={[0, 0.14, 0]} rotation={[0, 0, 0.35]}>
            <boxGeometry args={[0.04, 0.34, 0.04]} />
            <meshStandardMaterial color="#475569" metalness={0.65} />
          </mesh>
          <mesh position={[0, 0.28, 0]}>
            <boxGeometry args={[0.12, 0.03, 0.56]} />
            <meshStandardMaterial color="#334155" metalness={0.7} />
          </mesh>
        </group>
      )}

      {/* Signature Pune Metro Pink/Magenta Lower Band */}
      <mesh position={[0, 0.2, 0]}>
        <boxGeometry args={[2.82, 0.22, 0.88]} />
        <meshStandardMaterial color="#E83E8C" roughness={0.28} />
      </mesh>

      {/* Purple Upper Accent Line */}
      <mesh position={[0, 0.68, 0]}>
        <boxGeometry args={[2.82, 0.07, 0.875]} />
        <meshStandardMaterial color="#9333EA" />
      </mesh>

      {/* Tinted Daytime Passenger Windows & Twin Doors */}
      {[-0.85, 0, 0.85].map((wx, i) => (
        <mesh key={`win-${i}`} position={[wx, 0.48, 0]}>
          <boxGeometry args={[0.42, 0.24, 0.885]} />
          <meshStandardMaterial color="#1E293B" metalness={0.7} roughness={0.15} />
        </mesh>
      ))}
      {[-0.42, 0.42].map((dx, i) => (
        <mesh key={`door-${i}`} position={[dx, 0.41, 0]}>
          <boxGeometry args={[0.32, 0.52, 0.882]} />
          <meshStandardMaterial color="#E2E8F0" metalness={0.2} roughness={0.35} />
        </mesh>
      ))}

      {/* Maha Metro Diagonal Tricolour Stripe */}
      {isLead && (
        <group position={[0.58, 0.42, 0]} rotation={[0, 0, -0.45]}>
          <mesh position={[-0.08, 0, 0]}>
            <boxGeometry args={[0.07, 0.66, 0.89]} />
            <meshStandardMaterial color="#F97316" />
          </mesh>
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[0.07, 0.66, 0.89]} />
            <meshStandardMaterial color="#9333EA" />
          </mesh>
          <mesh position={[0.08, 0, 0]}>
            <boxGeometry args={[0.07, 0.66, 0.89]} />
            <meshStandardMaterial color="#22C55E" />
          </mesh>
        </group>
      )}

      {/* Sloped Front / Tail Nose */}
      {(isLead || isTail) && (
        <group position={[isLead ? 1.56 : -1.56, 0.38, 0]} scale={[isLead ? 1 : -1, 1, 1]}>
          <mesh position={[0.05, -0.04, 0]} rotation={[0, 0, -0.22]}>
            <boxGeometry args={[0.52, 0.64, 0.84]} />
            <meshStandardMaterial color="#F8FAFC" metalness={0.25} roughness={0.25} />
          </mesh>
          <mesh position={[0.18, 0.12, 0]} rotation={[0, 0, -0.32]}>
            <boxGeometry args={[0.32, 0.36, 0.72]} />
            <meshStandardMaterial color="#0F172A" metalness={0.85} roughness={0.1} />
          </mesh>
          <mesh position={[0.28, -0.18, 0]}>
            <boxGeometry args={[0.16, 0.1, 0.78]} />
            <meshStandardMaterial color="#E83E8C" />
          </mesh>
          {[-0.26, 0.26].map((hz) => (
            <mesh key={hz} position={[0.33, -0.14, hz]}>
              <boxGeometry args={[0.05, 0.08, 0.14]} />
              <meshStandardMaterial color="#FEF08A" emissive="#FDE047" emissiveIntensity={1.6} />
            </mesh>
          ))}
        </group>
      )}

      {/* Bogies & Wheels */}
      {[-0.85, 0.85].map((bx) => (
        <group key={bx} position={[bx, 0.04, 0]}>
          <mesh>
            <boxGeometry args={[0.62, 0.12, 0.7]} />
            <meshStandardMaterial color="#334155" roughness={0.7} />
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
      trainRef.current.position.x = ((t * 2.3 + 16) % 34) - 17;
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

      {/* Traveling Pink Light Strip along Viaduct */}
      <mesh ref={pulseRef} position={[0, 1.08, 1.18]}>
        <boxGeometry args={[3.4, 0.05, 0.07]} />
        <meshStandardMaterial color="#FF65B4" emissive="#E83E8C" emissiveIntensity={1.8} />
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
    <group position={[1.8, 1.0, 0]}>
      {/* Elevated Concrete Platform */}
      <mesh position={[0, 0.08, -0.85]}>
        <boxGeometry args={[8.4, 0.22, 1.65]} />
        <meshStandardMaterial color="#CBD5E1" roughness={0.55} metalness={0.1} />
      </mesh>

      {/* Tactile Yellow Safety Strip */}
      <mesh position={[0, 0.2, -0.06]}>
        <boxGeometry args={[8.4, 0.02, 0.08]} />
        <meshStandardMaterial color="#FACC15" />
      </mesh>

      {/* Sunlit Glass & Steel Arched Canopy */}
      <mesh position={[0, 2.15, -0.45]} rotation={[0.12, 0, Math.PI / 2]}>
        <cylinderGeometry args={[1.95, 1.95, 8.6, 20, 1, true, 0, Math.PI]} />
        <meshStandardMaterial
          color="#BAE6FD"
          transparent
          opacity={0.42}
          metalness={0.35}
          roughness={0.15}
          side={2}
        />
      </mesh>

      {/* Signature Pink Architectural Wave Arch */}
      <mesh position={[0, 1.85, 0.65]}>
        <torusGeometry args={[1.7, 0.08, 12, 32, Math.PI]} />
        <meshStandardMaterial color="#E83E8C" emissive="#E83E8C" emissiveIntensity={0.45} />
      </mesh>

      {/* Steel Canopy Ribs */}
      {ribs.map((rx) => (
        <mesh key={rx} position={[rx, 2.15, -0.45]} rotation={[0.12, Math.PI / 2, 0]}>
          <torusGeometry args={[1.97, 0.04, 8, 24, Math.PI]} />
          <meshStandardMaterial color="#F8FAFC" metalness={0.5} roughness={0.25} />
        </mesh>
      ))}

      {/* Concourse Pillars */}
      {[-3.2, 0, 3.2].map((cx) => (
        <mesh key={cx} position={[cx, -0.95, -0.9]}>
          <boxGeometry args={[0.45, 2.2, 0.6]} />
          <meshStandardMaterial color="#94A3B8" roughness={0.6} />
        </mesh>
      ))}

      {/* Station Nameboard */}
      <mesh position={[0, 1.48, -1.45]}>
        <boxGeometry args={[3.4, 0.4, 0.08]} />
        <meshStandardMaterial color="#E83E8C" />
      </mesh>

      {/* Pulsing Station Node */}
      <mesh ref={nodeRef} position={[0, 2.88, 0.65]}>
        <torusGeometry args={[0.24, 0.045, 12, 24]} />
        <meshStandardMaterial color="#E83E8C" emissive="#FF65B4" emissiveIntensity={1.2} />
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
      {/* Bright Sunlit Concrete Viaduct */}
      <mesh position={[0, 0.85, 0.35]}>
        <boxGeometry args={[42, 0.36, 1.7]} />
        <meshStandardMaterial color="#CBD5E1" roughness={0.65} metalness={0.1} />
      </mesh>

      {/* Dual Steel Rails */}
      {[-0.24, 0.24].map((rz) => (
        <mesh key={rz} position={[0, 1.07, 0.35 + rz]}>
          <boxGeometry args={[42, 0.04, 0.05]} />
          <meshStandardMaterial color="#475569" metalness={0.85} roughness={0.25} />
        </mesh>
      ))}

      {/* Concrete Sleepers */}
      {sleepers.map((sx) => (
        <mesh key={sx} position={[sx, 1.04, 0.35]}>
          <boxGeometry args={[0.18, 0.03, 0.92]} />
          <meshStandardMaterial color="#94A3B8" roughness={0.8} />
        </mesh>
      ))}

      {/* Pink Track Accent */}
      <mesh position={[0, 1.05, 1.18]}>
        <boxGeometry args={[42, 0.045, 0.05]} />
        <meshStandardMaterial color="#E83E8C" emissive="#E83E8C" emissiveIntensity={0.8} />
      </mesh>

      {/* Overhead Catenary Wire & Masts */}
      <mesh position={[0, 2.55, 0.35]}>
        <boxGeometry args={[42, 0.015, 0.015]} />
        <meshStandardMaterial color="#64748B" metalness={0.8} />
      </mesh>
      {[-12, -6, 6, 12].map((mx) => (
        <group key={mx} position={[mx, 1.85, 1.05]}>
          <mesh>
            <boxGeometry args={[0.07, 1.7, 0.07]} />
            <meshStandardMaterial color="#E2E8F0" metalness={0.5} />
          </mesh>
          <mesh position={[0, 0.72, -0.35]}>
            <boxGeometry args={[0.05, 0.05, 0.75]} />
            <meshStandardMaterial color="#E2E8F0" metalness={0.5} />
          </mesh>
        </group>
      ))}

      {/* Concrete Viaduct Pillars */}
      {pillars.map((x) => (
        <mesh key={x} position={[x, -0.8, 0.35]}>
          <boxGeometry args={[0.62, 3.1, 0.85]} />
          <meshStandardMaterial color="#94A3B8" roughness={0.75} />
        </mesh>
      ))}

      {/* Sunlit Green Park Ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.2, -3]}>
        <planeGeometry args={[90, 32]} />
        <meshStandardMaterial color="#4ADE80" roughness={0.9} />
      </mesh>
      {/* Stone River Embankment Wall */}
      <mesh position={[0, -1.98, 2.5]}>
        <boxGeometry args={[90, 0.45, 0.35]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.75} />
      </mesh>
      {/* Bright Daytime Turquoise Mula-Mutha River */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.14, 6.2]}>
        <planeGeometry args={[90, 7.2]} />
        <meshStandardMaterial
          color="#38BDF8"
          metalness={0.45}
          roughness={0.18}
        />
      </mesh>
    </group>
  );
}

const PASTEL_PALETTE = [
  { wall: "#FB7185", trim: "#F43F5E" }, // Coral
  { wall: "#A7F3D0", trim: "#34D399" }, // Mint
  { wall: "#FEF3C7", trim: "#FBBF24" }, // Cream
  { wall: "#DDD6FE", trim: "#A78BFA" }, // Lavender
  { wall: "#BAE6FD", trim: "#38BDF8" }, // Sky Blue
];

function PuneHillAndCity({ reducedMotion }) {
  const skylineRef = useRef();

  const buildings = useMemo(() => {
    const items = [];
    for (let i = -15; i <= 15; i += 2.2) {
      const h = 2.6 + ((Math.abs(i * 19) % 7) * 0.65);
      const w = 1.45 + ((Math.abs(i * 7) % 3) * 0.25);
      const z = -4.8 - ((Math.abs(i * 11) % 4) * 1.4);
      const palette = PASTEL_PALETTE[Math.abs(Math.round(i)) % PASTEL_PALETTE.length];
      items.push({ x: i, h, w, z, ...palette });
    }
    return items;
  }, []);

  const trees = useMemo(() => {
    const t = [];
    for (let x = -14; x <= 14; x += 2.4) {
      t.push({ x, z: 2.0 + ((Math.abs(x * 3) % 2) * 0.4), s: 0.48 + ((Math.abs(x) % 3) * 0.12) });
    }
    return t;
  }, []);

  useFrame((state) => {
    if (reducedMotion || !skylineRef.current) return;
    skylineRef.current.position.x = Math.sin(state.clock.getElapsedTime() * 0.12) * 0.25;
  });

  return (
    <group ref={skylineRef}>
      {/* Sunlit Green Pune Hill + Heritage Fort */}
      <group position={[-1.5, -0.6, -12.5]}>
        <mesh position={[0, 1.5, 0]}>
          <coneGeometry args={[7.5, 5.2, 8]} />
          <meshStandardMaterial color="#22C55E" roughness={0.85} />
        </mesh>
        <mesh position={[0, 4.05, 0]}>
          <boxGeometry args={[2.8, 0.55, 1.4]} />
          <meshStandardMaterial color="#D97706" roughness={0.75} />
        </mesh>
      </group>

      {/* Bright Daytime Pastel City Buildings (Miniature City Style) */}
      {buildings.map((b, i) => (
        <group key={i} position={[b.x, b.h / 2 - 2.2, b.z]}>
          {/* Main Building Block */}
          <mesh>
            <boxGeometry args={[b.w, b.h, b.w]} />
            <meshStandardMaterial color={b.wall} roughness={0.6} />
          </mesh>
          {/* Rooftop Parapet Rim */}
          <mesh position={[0, b.h / 2 + 0.06, 0]}>
            <boxGeometry args={[b.w + 0.08, 0.12, b.w + 0.08]} />
            <meshStandardMaterial color={b.trim} roughness={0.5} />
          </mesh>
          {/* Rooftop Penthouse / AC Unit */}
          <mesh position={[0.15, b.h / 2 + 0.22, 0]}>
            <boxGeometry args={[b.w * 0.45, 0.24, b.w * 0.45]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.5} />
          </mesh>
          {/* Daytime Window Bands */}
          {[-0.2, 0.18].map((wy, wi) => (
            <mesh key={wi} position={[0, b.h * wy, b.w / 2 + 0.01]}>
              <boxGeometry args={[b.w * 0.68, 0.2, 0.02]} />
              <meshStandardMaterial color="#334155" metalness={0.4} roughness={0.2} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Vibrant Daytime Trees along the Riverbank */}
      {trees.map((tr, i) => (
        <group key={`tree-${i}`} position={[tr.x, -2.15, tr.z]}>
          <mesh position={[0, 0.28, 0]}>
            <cylinderGeometry args={[0.06, 0.09, 0.55, 6]} />
            <meshStandardMaterial color="#92400E" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.65, 0]}>
            <sphereGeometry args={[tr.s * 0.85, 10, 10]} />
            <meshStandardMaterial color="#16A34A" roughness={0.8} />
          </mesh>
          <mesh position={[tr.s * 0.35, 0.55, 0.12]}>
            <sphereGeometry args={[tr.s * 0.6, 8, 8]} />
            <meshStandardMaterial color="#22C55E" roughness={0.8} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export default function MetroScene3D({ reducedMotion = false }) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [3.8, 2.5, 11.8], fov: 44 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      className="w-full h-full"
    >
      <color attach="background" args={["#7DD3FC"]} />
      <fog attach="fog" args={["#DBEAFE", 28, 72]} />

      <hemisphereLight intensity={2.0} color="#FFFFFF" groundColor="#CBD5E1" />
      <directionalLight position={[12, 18, 12]} intensity={2.4} color="#FFFDF7" />
      <directionalLight position={[-8, 10, -6]} intensity={0.85} color="#BAE6FD" />

      <SkyBackdrop />
      <group position={[1.4, -1.1, 0]} rotation={[0, -0.16, 0]}>
        <ViaductAndTracks />
        <PuneMetroStation reducedMotion={reducedMotion} />
        <PuneMetroTrain reducedMotion={reducedMotion} />
        <PuneHillAndCity reducedMotion={reducedMotion} />
      </group>
    </Canvas>
  );
}
