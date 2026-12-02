import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

function SkyBackdrop() {
  // Bright golden-hour / daytime Pune sky gradient dome
  const skyTexture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 16;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0.0, "#1E2552");
    grad.addColorStop(0.38, "#3B387A");
    grad.addColorStop(0.68, "#8B4A8B");
    grad.addColorStop(0.88, "#E86A92");
    grad.addColorStop(1.0, "#F59E6C");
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
        <meshStandardMaterial color="#F1F5F9" metalness={0.35} roughness={0.22} />
      </mesh>

      {/* Roof & HVAC AC Pods */}
      <mesh position={[0, 0.81, 0]}>
        <boxGeometry args={[2.76, 0.08, 0.8]} />
        <meshStandardMaterial color="#64748B" metalness={0.4} roughness={0.35} />
      </mesh>
      {[-0.65, 0.65].map((x) => (
        <mesh key={x} position={[x, 0.89, 0]}>
          <boxGeometry args={[0.68, 0.1, 0.54]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.4} roughness={0.3} />
        </mesh>
      ))}

      {/* Pantograph on Middle Coach */}
      {!isLead && !isTail && (
        <group position={[0, 0.96, 0]}>
          <mesh position={[0, 0.14, 0]} rotation={[0, 0, 0.35]}>
            <boxGeometry args={[0.04, 0.34, 0.04]} />
            <meshStandardMaterial color="#E2E8F0" metalness={0.75} />
          </mesh>
          <mesh position={[0, 0.28, 0]}>
            <boxGeometry args={[0.12, 0.03, 0.56]} />
            <meshStandardMaterial color="#F8FAFC" metalness={0.8} />
          </mesh>
        </group>
      )}

      {/* Signature Pune Metro Pink/Magenta Lower Band */}
      <mesh position={[0, 0.2, 0]}>
        <boxGeometry args={[2.82, 0.22, 0.88]} />
        <meshStandardMaterial
          color="#E83E8C"
          emissive="#E83E8C"
          emissiveIntensity={0.4}
          roughness={0.25}
        />
      </mesh>

      {/* Purple Upper Accent Line */}
      <mesh position={[0, 0.68, 0]}>
        <boxGeometry args={[2.82, 0.07, 0.875]} />
        <meshStandardMaterial color="#9333EA" emissive="#7E22CE" emissiveIntensity={0.3} />
      </mesh>

      {/* Warm Lit Passenger Windows & Twin Doors */}
      {[-0.85, 0, 0.85].map((wx, i) => (
        <mesh key={`win-${i}`} position={[wx, 0.48, 0]}>
          <boxGeometry args={[0.42, 0.24, 0.885]} />
          <meshStandardMaterial
            color="#FEF3C7"
            emissive="#F59E0B"
            emissiveIntensity={0.75}
            roughness={0.2}
          />
        </mesh>
      ))}
      {[-0.42, 0.42].map((dx, i) => (
        <mesh key={`door-${i}`} position={[dx, 0.41, 0]}>
          <boxGeometry args={[0.32, 0.52, 0.882]} />
          <meshStandardMaterial color="#E2E8F0" metalness={0.3} roughness={0.3} />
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
            <meshStandardMaterial color="#F8FAFC" metalness={0.3} roughness={0.22} />
          </mesh>
          <mesh position={[0.18, 0.12, 0]} rotation={[0, 0, -0.32]}>
            <boxGeometry args={[0.32, 0.36, 0.72]} />
            <meshStandardMaterial color="#0F172A" metalness={0.9} roughness={0.08} />
          </mesh>
          <mesh position={[0.28, -0.18, 0]}>
            <boxGeometry args={[0.16, 0.1, 0.78]} />
            <meshStandardMaterial color="#E83E8C" emissive="#E83E8C" emissiveIntensity={0.85} />
          </mesh>
          {[-0.26, 0.26].map((hz) => (
            <mesh key={hz} position={[0.33, -0.14, hz]}>
              <boxGeometry args={[0.05, 0.08, 0.14]} />
              <meshStandardMaterial color="#FFFBEB" emissive="#FF65B4" emissiveIntensity={2.6} />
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
        <meshStandardMaterial color="#FF65B4" emissive="#FF65B4" emissiveIntensity={2.8} />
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
      {/* Warm Interior Station Light */}
      <pointLight position={[0, 1.8, -0.5]} intensity={4.5} color="#FDE68A" distance={11} />

      {/* Elevated Platform Deck */}
      <mesh position={[0, 0.08, -0.85]}>
        <boxGeometry args={[8.4, 0.22, 1.65]} />
        <meshStandardMaterial color="#64748B" roughness={0.55} metalness={0.2} />
      </mesh>

      {/* Tactile Yellow Safety Strip */}
      <mesh position={[0, 0.2, -0.06]}>
        <boxGeometry args={[8.4, 0.02, 0.08]} />
        <meshStandardMaterial color="#FBBF24" emissive="#F59E0B" emissiveIntensity={0.6} />
      </mesh>

      {/* Bright Glass & Steel Arched Canopy */}
      <mesh position={[0, 2.15, -0.45]} rotation={[0.12, 0, Math.PI / 2]}>
        <cylinderGeometry args={[1.95, 1.95, 8.6, 20, 1, true, 0, Math.PI]} />
        <meshStandardMaterial
          color="#E2E8F0"
          transparent
          opacity={0.34}
          metalness={0.45}
          roughness={0.18}
          side={2}
        />
      </mesh>

      {/* Signature Pink Architectural Wave Arch */}
      <mesh position={[0, 1.85, 0.65]}>
        <torusGeometry args={[1.7, 0.08, 12, 32, Math.PI]} />
        <meshStandardMaterial color="#E83E8C" emissive="#E83E8C" emissiveIntensity={1.5} />
      </mesh>

      {/* Steel Canopy Ribs */}
      {ribs.map((rx) => (
        <mesh key={rx} position={[rx, 2.15, -0.45]} rotation={[0.12, Math.PI / 2, 0]}>
          <torusGeometry args={[1.97, 0.04, 8, 24, Math.PI]} />
          <meshStandardMaterial color="#E2E8F0" metalness={0.6} roughness={0.25} />
        </mesh>
      ))}

      {/* Concourse Pillars */}
      {[-3.2, 0, 3.2].map((cx) => (
        <mesh key={cx} position={[cx, -0.95, -0.9]}>
          <boxGeometry args={[0.45, 2.2, 0.6]} />
          <meshStandardMaterial color="#475569" roughness={0.65} />
        </mesh>
      ))}

      {/* Illuminated Station Nameboard */}
      <mesh position={[0, 1.48, -1.45]}>
        <boxGeometry args={[3.4, 0.4, 0.08]} />
        <meshStandardMaterial color="#E83E8C" emissive="#E83E8C" emissiveIntensity={1.1} />
      </mesh>

      {/* Pulsing Station Node */}
      <mesh ref={nodeRef} position={[0, 2.88, 0.65]}>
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
      {/* Sunlit Concrete Viaduct Box Girder */}
      <mesh position={[0, 0.85, 0.35]}>
        <boxGeometry args={[42, 0.36, 1.7]} />
        <meshStandardMaterial color="#64748B" roughness={0.65} metalness={0.15} />
      </mesh>

      {/* Dual Steel Rails */}
      {[-0.24, 0.24].map((rz) => (
        <mesh key={rz} position={[0, 1.07, 0.35 + rz]}>
          <boxGeometry args={[42, 0.04, 0.05]} />
          <meshStandardMaterial color="#E2E8F0" metalness={0.85} roughness={0.2} />
        </mesh>
      ))}

      {/* Concrete Sleepers */}
      {sleepers.map((sx) => (
        <mesh key={sx} position={[sx, 1.04, 0.35]}>
          <boxGeometry args={[0.18, 0.03, 0.92]} />
          <meshStandardMaterial color="#475569" roughness={0.8} />
        </mesh>
      ))}

      {/* Pink Illuminated Track Edge */}
      <mesh position={[0, 1.05, 1.18]}>
        <boxGeometry args={[42, 0.045, 0.05]} />
        <meshStandardMaterial color="#E83E8C" emissive="#E83E8C" emissiveIntensity={1.6} />
      </mesh>

      {/* Overhead Catenary Wire & Masts */}
      <mesh position={[0, 2.55, 0.35]}>
        <boxGeometry args={[42, 0.015, 0.015]} />
        <meshStandardMaterial color="#CBD5E1" metalness={0.8} />
      </mesh>
      {[-12, -6, 6, 12].map((mx) => (
        <group key={mx} position={[mx, 1.85, 1.05]}>
          <mesh>
            <boxGeometry args={[0.07, 1.7, 0.07]} />
            <meshStandardMaterial color="#94A3B8" metalness={0.5} />
          </mesh>
          <mesh position={[0, 0.72, -0.35]}>
            <boxGeometry args={[0.05, 0.05, 0.75]} />
            <meshStandardMaterial color="#94A3B8" metalness={0.5} />
          </mesh>
        </group>
      ))}

      {/* Concrete Viaduct Pillars */}
      {pillars.map((x) => (
        <mesh key={x} position={[x, -0.8, 0.35]}>
          <boxGeometry args={[0.62, 3.1, 0.85]} />
          <meshStandardMaterial color="#475569" roughness={0.75} />
        </mesh>
      ))}

      {/* Urban Ground & Lush Grassy Riverbank */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.2, -3]}>
        <planeGeometry args={[90, 32]} />
        <meshStandardMaterial color="#182C25" roughness={0.9} />
      </mesh>
      {/* Stone River Embankment Wall */}
      <mesh position={[0, -1.98, 2.5]}>
        <boxGeometry args={[90, 0.45, 0.35]} />
        <meshStandardMaterial color="#64748B" roughness={0.8} />
      </mesh>
      {/* Shimmering Mula-Mutha River with Golden & Pink Sunset Reflections */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.14, 6.2]}>
        <planeGeometry args={[90, 7.2]} />
        <meshStandardMaterial
          color="#1E3A5F"
          emissive="#1E293B"
          emissiveIntensity={0.35}
          metalness={0.85}
          roughness={0.14}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1.8, -2.12, 4.6]}>
        <planeGeometry args={[28, 1.4]} />
        <meshBasicMaterial color="#E83E8C" transparent opacity={0.16} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.5, -2.11, 5.4]}>
        <planeGeometry args={[18, 0.7]} />
        <meshBasicMaterial color="#F59E6C" transparent opacity={0.18} />
      </mesh>
    </group>
  );
}

function PuneHillAndCity({ reducedMotion }) {
  const skylineRef = useRef();

  const buildings = useMemo(() => {
    const items = [];
    for (let i = -15; i <= 15; i += 2.1) {
      const h = 2.6 + ((Math.abs(i * 19) % 7) * 0.65);
      const w = 1.3 + ((Math.abs(i * 7) % 3) * 0.2);
      const z = -5.2 - ((Math.abs(i * 11) % 4) * 1.3);
      items.push({ x: i, h, w, z, lit: Math.abs(Math.round(i)) % 2 === 0 });
    }
    return items;
  }, []);

  const trees = useMemo(() => {
    const t = [];
    for (let x = -14; x <= 14; x += 2.6) {
      t.push({ x, z: 2.3 + ((Math.abs(x * 3) % 2) * 0.5), s: 0.45 + ((Math.abs(x) % 3) * 0.12) });
    }
    return t;
  }, []);

  useFrame((state) => {
    if (reducedMotion || !skylineRef.current) return;
    skylineRef.current.position.x = Math.sin(state.clock.getElapsedTime() * 0.12) * 0.25;
  });

  return (
    <group ref={skylineRef}>
      {/* Parvati / Sinhagad-inspired Green Hill + Heritage Fort Silhouette */}
      <group position={[-1.5, -0.6, -12.5]}>
        <mesh position={[0, 1.5, 0]}>
          <coneGeometry args={[7.5, 5.2, 8]} />
          <meshStandardMaterial color="#1E3A2F" roughness={0.9} />
        </mesh>
        {/* Heritage Fort Walls & Warm Lights on Hilltop */}
        <mesh position={[0, 4.05, 0]}>
          <boxGeometry args={[2.8, 0.55, 1.4]} />
          <meshStandardMaterial color="#785A40" roughness={0.8} />
        </mesh>
        <mesh position={[0, 4.35, 0.72]}>
          <boxGeometry args={[2.4, 0.12, 0.05]} />
          <meshStandardMaterial color="#FDE68A" emissive="#F59E0B" emissiveIntensity={1.6} />
        </mesh>
      </group>

      {/* Lit City Buildings */}
      {buildings.map((b, i) => (
        <group key={i} position={[b.x, b.h / 2 - 2.2, b.z]}>
          <mesh>
            <boxGeometry args={[b.w, b.h, b.w]} />
            <meshStandardMaterial color="#2D3758" roughness={0.7} metalness={0.2} />
          </mesh>
          {b.lit && (
            <>
              <mesh position={[0, b.h * 0.15, b.w / 2 + 0.01]}>
                <boxGeometry args={[b.w * 0.65, 0.18, 0.02]} />
                <meshStandardMaterial color="#FDE68A" emissive="#F59E0B" emissiveIntensity={1.1} />
              </mesh>
              <mesh position={[0, -b.h * 0.12, b.w / 2 + 0.01]}>
                <boxGeometry args={[b.w * 0.65, 0.18, 0.02]} />
                <meshStandardMaterial color="#FDE68A" emissive="#FBBF24" emissiveIntensity={0.8} />
              </mesh>
            </>
          )}
        </group>
      ))}

      {/* Lush Rounded Trees along the Riverbank */}
      {trees.map((tr, i) => (
        <group key={`tree-${i}`} position={[tr.x, -2.15, tr.z]}>
          <mesh position={[0, 0.28, 0]}>
            <cylinderGeometry args={[0.06, 0.09, 0.55, 6]} />
            <meshStandardMaterial color="#5C4033" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.65, 0]}>
            <sphereGeometry args={[tr.s * 0.85, 10, 10]} />
            <meshStandardMaterial color="#15803D" roughness={0.85} />
          </mesh>
          <mesh position={[tr.s * 0.35, 0.55, 0.12]}>
            <sphereGeometry args={[tr.s * 0.6, 8, 8]} />
            <meshStandardMaterial color="#16A34A" roughness={0.85} />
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
      <color attach="background" args={["#342E66"]} />
      <fog attach="fog" args={["#433572", 26, 65]} />

      <hemisphereLight intensity={1.65} color="#FEF3C7" groundColor="#1E293B" />
      <directionalLight position={[10, 14, 10]} intensity={2.4} color="#FFFBEB" />
      <pointLight position={[2, 3.8, 5]} intensity={3.2} color="#FF65B4" distance={26} />
      <pointLight position={[-5, 4, 4]} intensity={2.0} color="#B99AFF" distance={22} />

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
