"use client";

import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useInView } from "./useInView";
import { Bounds, Float, OrbitControls } from "@react-three/drei";
import { DoubleSide, type Mesh } from "three";

export type MiniObjectVariant =
  | "terminal"
  | "keyboard"
  | "server"
  | "floppy"
  | "desk"
  | "rocket";

interface ModelProps {
  accent: string;
}

function Terminal({ accent }: ModelProps) {
  return (
    <group rotation={[0, -0.45, 0]}>
      <mesh position={[0, 0.45, 0]}>
        <boxGeometry args={[2.4, 1.7, 1.5]} />
        <meshStandardMaterial color="#b9b2a0" metalness={0.25} roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.62, 0.76]}>
        <boxGeometry args={[2.0, 1.25, 0.08]} />
        <meshStandardMaterial color="#111111" metalness={0.4} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.62, 0.81]}>
        <planeGeometry args={[1.75, 1.0]} />
        <meshStandardMaterial
          color="#03170a"
          emissive={accent}
          emissiveIntensity={0.7}
          roughness={0.2}
        />
      </mesh>
      {Array.from({ length: 5 }).map((_, i) => (
        <mesh key={i} position={[0, 0.32 + i * 0.15, 0.815]}>
          <planeGeometry args={[1.7, 0.02]} />
          <meshBasicMaterial color="#000000" transparent opacity={0.35} />
        </mesh>
      ))}
      <mesh position={[0, -0.5, 0]}>
        <boxGeometry args={[0.7, 0.25, 0.6]} />
        <meshStandardMaterial color="#8f887a" metalness={0.3} roughness={0.6} />
      </mesh>
      <mesh position={[0, -0.68, 0.15]}>
        <boxGeometry args={[2.2, 0.12, 1.35]} />
        <meshStandardMaterial color="#a49c8b" metalness={0.25} roughness={0.65} />
      </mesh>
      {Array.from({ length: 10 }).map((_, i) => (
        <mesh key={i} position={[-0.99 + i * 0.22, -0.6, 0.35]}>
          <boxGeometry args={[0.18, 0.05, 0.18]} />
          <meshStandardMaterial color="#3a352d" roughness={0.7} />
        </mesh>
      ))}
    </group>
  );
}

function Keyboard({ accent }: ModelProps) {
  const keys = useRef<(Mesh | null)[]>([]);
  const rows = 4;
  const cols = 12;

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    keys.current.forEach((key, i) => {
      if (key) key.position.y = 0.16 + Math.sin(t * 3 + i * 0.35) * 0.012;
    });
  });

  return (
    <group rotation={[0.45, -0.35, 0]}>
      <mesh>
        <boxGeometry args={[3, 0.22, 1.25]} />
        <meshStandardMaterial color="#262626" metalness={0.45} roughness={0.45} />
      </mesh>
      {Array.from({ length: rows }).map((_, r) =>
        Array.from({ length: cols }).map((_, c) => {
          const i = r * cols + c;
          const isAccent =
            (r === 3 && (c === 0 || c === cols - 1)) ||
            (r === 0 && c === cols - 1);
          return (
            <mesh
              key={i}
              ref={(el) => {
                keys.current[i] = el;
              }}
              position={[-1.28 + c * 0.232, 0.16, -0.45 + r * 0.24]}
            >
              <boxGeometry args={[0.2, 0.09, 0.2]} />
              <meshStandardMaterial
                color={isAccent ? accent : "#3b3b3b"}
                emissive={isAccent ? accent : "#000000"}
                emissiveIntensity={isAccent ? 0.6 : 0}
                roughness={0.55}
              />
            </mesh>
          );
        })
      )}
      <mesh position={[0, 0.16, 0.6]}>
        <boxGeometry args={[1.0, 0.09, 0.2]} />
        <meshStandardMaterial color="#4a4a4a" roughness={0.55} />
      </mesh>
    </group>
  );
}

function Server({ accent }: ModelProps) {
  const leds = useRef<(Mesh | null)[]>([]);
  const packet = useRef<Mesh>(null);
  const dbPulse = useRef<Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    leds.current.forEach((led, i) => {
      if (led) {
        const scale = 0.7 + Math.sin(t * 4 + i * 1.7) * 0.3;
        led.scale.setScalar(Math.max(0.35, scale));
      }
    });
    if (packet.current) {
      const p = (t * 0.35) % 1;
      // move packet along a simple path: rack -> db
      packet.current.position.x = -0.15 + p * 0.95;
      packet.current.position.y = -0.48 + Math.sin(p * Math.PI) * 0.18;
      packet.current.position.z = 0.22 + p * 0.28;
      const mat = packet.current.material as { opacity?: number };
      if (typeof mat.opacity === "number") mat.opacity = 0.35 + Math.sin(p * Math.PI) * 0.65;
    }
    if (dbPulse.current) {
      const s = 1 + Math.sin(t * 2.2) * 0.06;
      dbPulse.current.scale.set(s, 1, s);
      const mat = dbPulse.current.material as { opacity?: number };
      if (typeof mat.opacity === "number") mat.opacity = 0.35 + (Math.sin(t * 2.2) + 1) * 0.2;
    }
  });

  return (
    <group rotation={[0.08, -0.55, 0]} position={[0, -0.15, 0]}>
      {/* Server rack */}
      <group position={[-0.85, 0.05, -0.1]}>
        <mesh>
          <boxGeometry args={[1.35, 2.5, 1.0]} />
          <meshStandardMaterial color="#242424" metalness={0.25} roughness={0.6} />
        </mesh>
        {/* rack frame */}
        <mesh position={[0, 0, 0.51]}>
          <boxGeometry args={[1.42, 2.58, 0.04]} />
          <meshStandardMaterial color="#1a1a1a" metalness={0.35} roughness={0.5} />
        </mesh>

        {Array.from({ length: 5 }).map((_, i) => (
          <group key={i} position={[0, 0.9 - i * 0.42, 0.53]}>
            <mesh>
              <boxGeometry args={[1.18, 0.3, 0.06]} />
              <meshStandardMaterial color="#3a3a3a" metalness={0.25} roughness={0.55} />
            </mesh>
            {/* vents */}
            {Array.from({ length: 6 }).map((__, s) => (
              <mesh key={s} position={[-0.4 + s * 0.1, 0, 0.035]}>
                <boxGeometry args={[0.035, 0.18, 0.015]} />
                <meshBasicMaterial color="#141414" />
              </mesh>
            ))}
            {/* status LEDs */}
            <mesh
              ref={(el) => {
                leds.current[i] = el;
              }}
              position={[0.45, 0.06, 0.04]}
            >
              <sphereGeometry args={[0.03, 8, 8]} />
              <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={2.2} />
            </mesh>
            <mesh position={[0.37, 0.06, 0.04]}>
              <sphereGeometry args={[0.022, 8, 8]} />
              <meshStandardMaterial color="#ffb000" emissive="#ffb000" emissiveIntensity={1.4} />
            </mesh>
          </group>
        ))}

        {/* small terminal/status screen on rack */}
        <group position={[0, -0.95, 0.53]}>
          <mesh>
            <boxGeometry args={[0.9, 0.32, 0.05]} />
            <meshStandardMaterial color="#111111" metalness={0.3} roughness={0.5} />
          </mesh>
          <mesh position={[0, 0, 0.03]}>
            <planeGeometry args={[0.78, 0.22]} />
            <meshStandardMaterial color="#041008" emissive={accent} emissiveIntensity={0.25} />
          </mesh>
          {[0.06, 0.0, -0.06].map((y, i) => (
            <mesh key={i} position={[-0.12 + i * 0.03, y, 0.035]}>
              <planeGeometry args={[0.45 - i * 0.08, 0.018]} />
              <meshBasicMaterial color={accent} transparent opacity={0.55 - i * 0.12} />
            </mesh>
          ))}
        </group>

        {/* rack side glow */}
        <mesh position={[0.69, 0, 0]}>
          <boxGeometry args={[0.01, 2.3, 0.8]} />
          <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.6} transparent opacity={0.7} />
        </mesh>
      </group>

      {/* Database cylinder */}
      <group position={[0.95, -0.72, 0.55]}>
        <mesh position={[0, 0.3, 0]}>
          <cylinderGeometry args={[0.52, 0.52, 0.18, 28]} />
          <meshStandardMaterial color="#2f2f2f" metalness={0.45} roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.0, 0]}>
          <cylinderGeometry args={[0.5, 0.5, 0.45, 28]} />
          <meshStandardMaterial color="#262626" metalness={0.35} roughness={0.5} />
        </mesh>
        <mesh position={[0, -0.3, 0]}>
          <cylinderGeometry args={[0.52, 0.52, 0.18, 28]} />
          <meshStandardMaterial color="#2f2f2f" metalness={0.45} roughness={0.4} />
        </mesh>
        {/* DB rings */}
        <mesh ref={dbPulse} position={[0, 0.16, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.53, 0.025, 10, 40]} />
          <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.4} transparent opacity={0.7} />
        </mesh>
        <mesh position={[0, -0.12, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.53, 0.018, 10, 40]} />
          <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.6} transparent opacity={0.45} />
        </mesh>
        {/* DB label plate */}
        <mesh position={[0, 0.0, 0.51]}>
          <boxGeometry args={[0.42, 0.16, 0.02]} />
          <meshStandardMaterial color="#111111" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.0, 0.525]}>
          <planeGeometry args={[0.32, 0.03]} />
          <meshBasicMaterial color={accent} transparent opacity={0.7} />
        </mesh>
      </group>

      {/* Container stack */}
      <group position={[0.85, -0.88, -0.55]}>
        {[
          { pos: [0, 0, 0] as [number, number, number], scale: [0.72, 0.28, 0.72] as [number, number, number] },
          { pos: [0.06, 0.32, 0.02] as [number, number, number], scale: [0.66, 0.28, 0.66] as [number, number, number] },
          { pos: [-0.02, 0.64, -0.03] as [number, number, number], scale: [0.58, 0.28, 0.58] as [number, number, number] },
        ].map((c, i) => (
          <group key={i} position={c.pos}>
            <mesh>
              <boxGeometry args={c.scale} />
              <meshStandardMaterial color={i === 1 ? "#2a2a2a" : "#202020"} metalness={0.25} roughness={0.6} />
            </mesh>
            {/* container edge */}
            <mesh position={[0, 0, c.scale[2] / 2 + 0.005]}>
              <boxGeometry args={[c.scale[0] * 0.9, 0.03, 0.01]} />
              <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.7 + i * 0.2} />
            </mesh>
            <mesh position={[0, 0, -(c.scale[2] / 2 + 0.005)]}>
              <boxGeometry args={[c.scale[0] * 0.9, 0.03, 0.01]} />
              <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.35} transparent opacity={0.6} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Network link / cable */}
      <mesh position={[0.05, -0.55, 0.25]} rotation={[0, 0.35, 0.15]}>
        <boxGeometry args={[1.2, 0.03, 0.03]} />
        <meshStandardMaterial color="#555555" metalness={0.5} roughness={0.4} />
      </mesh>
      <mesh position={[0.05, -0.68, -0.2]} rotation={[0, -0.35, -0.1]}>
        <boxGeometry args={[1.1, 0.03, 0.03]} />
        <meshStandardMaterial color="#555555" metalness={0.5} roughness={0.4} />
      </mesh>
      {/* moving data packet */}
      <mesh ref={packet} position={[-0.15, -0.48, 0.22]}>
        <sphereGeometry args={[0.055, 12, 12]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={2.5} transparent opacity={0.9} />
      </mesh>

      {/* floor glow */}
      <mesh position={[0.1, -1.25, 0.05]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.2, 1.55, 56]} />
        <meshBasicMaterial color={accent} transparent opacity={0.1} />
      </mesh>
    </group>
  );
}

function Floppy({ accent }: ModelProps) {
  return (
    <group rotation={[0.4, -0.5, 0]}>
      {Array.from({ length: 4 }).map((_, i) => (
        <group
          key={i}
          position={[i % 2 ? 0.12 : -0.1, -0.5 + i * 0.12, i % 2 ? -0.08 : 0.08]}
          rotation={[0, (i - 1.5) * 0.08, i % 2 ? 0.05 : -0.05]}
        >
          <mesh>
            <boxGeometry args={[1.7, 0.08, 1.7]} />
            <meshStandardMaterial
              color={i % 2 ? "#1f3b6e" : "#202020"}
              metalness={0.2}
              roughness={0.65}
            />
          </mesh>
          <mesh position={[0, 0.05, -0.15]}>
            <boxGeometry args={[1.0, 0.01, 0.8]} />
            <meshStandardMaterial color="#e8e4d8" roughness={0.8} />
          </mesh>
          <mesh position={[-0.2, 0.06, -0.55]}>
            <boxGeometry args={[0.5, 0.01, 0.12]} />
            <meshStandardMaterial
              color={accent}
              emissive={accent}
              emissiveIntensity={0.4}
            />
          </mesh>
          <mesh position={[0.55, 0.05, 0.45]}>
            <boxGeometry args={[0.45, 0.02, 0.5]} />
            <meshStandardMaterial
              color="#9aa0a6"
              metalness={0.9}
              roughness={0.25}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Desk({ accent }: ModelProps) {
  return (
    <group rotation={[0.12, -0.55, 0]} position={[0, -0.35, 0]}>
      {/* Desk / table */}
      <mesh position={[0.35, -0.55, -0.1]}>
        <boxGeometry args={[2.8, 0.1, 1.5]} />
        <meshStandardMaterial color="#2a211c" roughness={0.72} metalness={0.12} />
      </mesh>
      {/* desk legs */}
      {[[-0.9, -1.05, -0.72], [1.6, -1.05, -0.72], [-0.9, -1.05, 0.52], [1.6, -1.05, 0.52]].map((p, i) => (
        <mesh key={i} position={p as [number, number, number]}>
          <boxGeometry args={[0.1, 0.95, 0.1]} />
          <meshStandardMaterial color="#1a1411" metalness={0.35} roughness={0.5} />
        </mesh>
      ))}
      {/* desk front accent strip */}
      <mesh position={[0.35, -0.62, 0.62]}>
        <boxGeometry args={[2.7, 0.04, 0.04]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.2} />
      </mesh>

      {/* Monitor */}
      <group position={[0.35, -0.05, -0.45]}>
        <mesh position={[0, 0.42, 0]}>
          <boxGeometry args={[1.35, 0.82, 0.08]} />
          <meshStandardMaterial color="#171717" metalness={0.35} roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.42, 0.045]}>
          <planeGeometry args={[1.2, 0.67]} />
          <meshStandardMaterial color="#071018" emissive={accent} emissiveIntensity={0.35} roughness={0.2} />
        </mesh>
        {/* screen content lines */}
        {[0.58, 0.5, 0.42, 0.34, 0.26].map((y, i) => (
          <mesh key={i} position={[-0.15 + (i % 2) * 0.05, y, 0.05]}>
            <planeGeometry args={[0.75 - i * 0.08, 0.025]} />
            <meshBasicMaterial color={accent} transparent opacity={0.35 - i * 0.04} />
          </mesh>
        ))}
        <mesh position={[0, -0.08, 0]}>
          <boxGeometry args={[0.12, 0.28, 0.08]} />
          <meshStandardMaterial color="#1d1d1d" metalness={0.5} roughness={0.35} />
        </mesh>
        <mesh position={[0, -0.22, 0.02]}>
          <boxGeometry args={[0.55, 0.04, 0.28]} />
          <meshStandardMaterial color="#1d1d1d" metalness={0.5} roughness={0.35} />
        </mesh>
      </group>

      {/* PC tower */}
      <group position={[1.35, -0.05, -0.15]}>
        <mesh position={[0, 0.05, 0]}>
          <boxGeometry args={[0.55, 1.0, 0.95]} />
          <meshStandardMaterial color="#141414" metalness={0.35} roughness={0.45} />
        </mesh>
        {/* front glass panel */}
        <mesh position={[0, 0.05, 0.48]}>
          <boxGeometry args={[0.48, 0.92, 0.02]} />
          <meshStandardMaterial color="#1f2933" metalness={0.2} roughness={0.15} transparent opacity={0.55} />
        </mesh>
        {/* RGB fans */}
        {[0.28, -0.05, -0.38].map((y, i) => (
          <group key={i} position={[0, y, 0.5]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.12, 0.025, 10, 24]} />
              <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.8} />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.095, 20]} />
              <meshStandardMaterial color="#0b0b0b" emissive={accent} emissiveIntensity={0.15} />
            </mesh>
          </group>
        ))}
        {/* power button */}
        <mesh position={[0.18, 0.48, 0.49]}>
          <cylinderGeometry args={[0.025, 0.025, 0.02, 16]} />
          <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={2} />
        </mesh>
        {/* side RGB strip */}
        <mesh position={[-0.28, 0.05, 0]}>
          <boxGeometry args={[0.01, 0.9, 0.8]} />
          <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.9} transparent opacity={0.8} />
        </mesh>
      </group>

      {/* Keyboard */}
      <mesh position={[0.25, -0.47, 0.2]}>
        <boxGeometry args={[0.85, 0.05, 0.32]} />
        <meshStandardMaterial color="#1b1b1b" metalness={0.4} roughness={0.5} />
      </mesh>
      {Array.from({ length: 4 }).map((_, row) =>
        Array.from({ length: 10 }).map((__, col) => (
          <mesh key={`${row}-${col}`} position={[-0.1 + col * 0.075, -0.43, 0.1 + row * 0.065]}>
            <boxGeometry args={[0.055, 0.02, 0.045]} />
            <meshStandardMaterial
              color={row === 1 && col >= 1 && col <= 3 ? accent : "#3a3a3a"}
              emissive={row === 1 && col >= 1 && col <= 3 ? accent : "#000000"}
              emissiveIntensity={row === 1 && col >= 1 && col <= 3 ? 0.8 : 0}
              roughness={0.6}
            />
          </mesh>
        ))
      )}

      {/* Mouse */}
      <mesh position={[0.95, -0.46, 0.25]}>
        <boxGeometry args={[0.12, 0.05, 0.2]} />
        <meshStandardMaterial color="#1b1b1b" metalness={0.4} roughness={0.45} />
      </mesh>
      <mesh position={[0.95, -0.43, 0.2]}>
        <boxGeometry args={[0.015, 0.015, 0.04]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.2} />
      </mesh>
      {/* Mouse pad */}
      <mesh position={[0.65, -0.495, 0.22]}>
        <boxGeometry args={[0.95, 0.01, 0.55]} />
        <meshStandardMaterial color="#111111" roughness={0.9} />
      </mesh>
      <mesh position={[0.65, -0.489, 0.22]}>
        <boxGeometry args={[0.93, 0.002, 0.53]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.25} transparent opacity={0.35} />
      </mesh>

      {/* Gaming chair */}
      <group position={[-0.95, -0.62, 0.95]} rotation={[0, 0.55, 0]}>
        {/* seat */}
        <mesh position={[0, 0.38, 0]}>
          <boxGeometry args={[0.85, 0.14, 0.82]} />
          <meshStandardMaterial color="#1a1a1a" roughness={0.7} />
        </mesh>
        {/* seat side bolsters */}
        <mesh position={[-0.4, 0.45, 0]}>
          <boxGeometry args={[0.1, 0.12, 0.78]} />
          <meshStandardMaterial color="#222222" roughness={0.7} />
        </mesh>
        <mesh position={[0.4, 0.45, 0]}>
          <boxGeometry args={[0.1, 0.12, 0.78]} />
          <meshStandardMaterial color="#222222" roughness={0.7} />
        </mesh>
        {/* seat accent */}
        <mesh position={[0, 0.46, 0.38]}>
          <boxGeometry args={[0.7, 0.02, 0.04]} />
          <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.0} />
        </mesh>

        {/* backrest */}
        <mesh position={[0, 1.0, -0.35]} rotation={[-0.12, 0, 0]}>
          <boxGeometry args={[0.78, 1.2, 0.14]} />
          <meshStandardMaterial color="#1a1a1a" roughness={0.7} />
        </mesh>
        {/* backrest bolsters */}
        <mesh position={[-0.36, 1.0, -0.33]} rotation={[-0.12, 0, 0]}>
          <boxGeometry args={[0.1, 1.15, 0.12]} />
          <meshStandardMaterial color="#222222" roughness={0.7} />
        </mesh>
        <mesh position={[0.36, 1.0, -0.33]} rotation={[-0.12, 0, 0]}>
          <boxGeometry args={[0.1, 1.15, 0.12]} />
          <meshStandardMaterial color="#222222" roughness={0.7} />
        </mesh>
        {/* headrest */}
        <mesh position={[0, 1.62, -0.42]} rotation={[-0.12, 0, 0]}>
          <boxGeometry args={[0.55, 0.28, 0.12]} />
          <meshStandardMaterial color="#1f1f1f" roughness={0.7} />
        </mesh>
        {/* back accent stripes */}
        <mesh position={[-0.12, 1.0, -0.27]} rotation={[-0.12, 0, 0]}>
          <boxGeometry args={[0.05, 1.0, 0.01]} />
          <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.1} />
        </mesh>
        <mesh position={[0.12, 1.0, -0.27]} rotation={[-0.12, 0, 0]}>
          <boxGeometry args={[0.05, 1.0, 0.01]} />
          <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.1} />
        </mesh>
        {/* lumbar pillow */}
        <mesh position={[0, 0.78, -0.26]} rotation={[-0.12, 0, 0]}>
          <boxGeometry args={[0.4, 0.18, 0.1]} />
          <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.25} roughness={0.8} />
        </mesh>

        {/* armrests */}
        {[-0.5, 0.5].map((x, i) => (
          <group key={i} position={[x, 0, 0]}>
            <mesh position={[0, 0.58, -0.05]}>
              <boxGeometry args={[0.08, 0.34, 0.08]} />
              <meshStandardMaterial color="#2a2a2a" metalness={0.5} roughness={0.35} />
            </mesh>
            <mesh position={[0, 0.76, 0]}>
              <boxGeometry args={[0.14, 0.05, 0.42]} />
              <meshStandardMaterial color="#1f1f1f" roughness={0.7} />
            </mesh>
          </group>
        ))}

        {/* pedestal */}
        <mesh position={[0, 0.18, 0]}>
          <cylinderGeometry args={[0.07, 0.09, 0.38, 16]} />
          <meshStandardMaterial color="#8a8a8a" metalness={0.8} roughness={0.2} />
        </mesh>
        {/* base hub */}
        <mesh position={[0, -0.02, 0]}>
          <cylinderGeometry args={[0.16, 0.16, 0.08, 20]} />
          <meshStandardMaterial color="#2a2a2a" metalness={0.6} roughness={0.35} />
        </mesh>
        {/* star base legs + wheels */}
        {Array.from({ length: 5 }).map((_, i) => {
          const angle = (i / 5) * Math.PI * 2;
          const x = Math.sin(angle) * 0.34;
          const z = Math.cos(angle) * 0.34;
          return (
            <group key={i}>
              <mesh position={[x / 2, -0.04, z / 2]} rotation={[0, -angle, Math.PI / 2]}>
                <cylinderGeometry args={[0.035, 0.04, 0.38, 10]} />
                <meshStandardMaterial color="#8a8a8a" metalness={0.8} roughness={0.25} />
              </mesh>
              <mesh position={[x, -0.1, z]} rotation={[Math.PI / 2, 0, angle]}>
                <cylinderGeometry args={[0.07, 0.07, 0.06, 16]} />
                <meshStandardMaterial color="#1a1a1a" roughness={0.6} />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* floor glow under setup */}
      <mesh position={[0.2, -1.52, 0.35]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.1, 1.35, 48]} />
        <meshBasicMaterial color={accent} transparent opacity={0.12} />
      </mesh>
    </group>
  );
}

function Rocket({ accent }: ModelProps) {
  const flame = useRef<Mesh>(null);

  useFrame(({ clock }) => {
    if (!flame.current) return;
    const scale = 0.8 + Math.sin(clock.getElapsedTime() * 18) * 0.25;
    flame.current.scale.set(1, scale, 1);
  });

  return (
    <group rotation={[0.1, 0, 0.18]}>
      <mesh position={[0, 0.3, 0]}>
        <cylinderGeometry args={[0.32, 0.38, 1.5, 24]} />
        <meshStandardMaterial color="#e6e6e6" metalness={0.5} roughness={0.35} />
      </mesh>
      <mesh position={[0, 1.2, 0]}>
        <coneGeometry args={[0.32, 0.55, 24]} />
        <meshStandardMaterial
          color={accent}
          emissive={accent}
          emissiveIntensity={0.35}
          metalness={0.4}
          roughness={0.4}
        />
      </mesh>
      <mesh position={[0, 0.75, 0.31]}>
        <sphereGeometry args={[0.14, 16, 16]} />
        <meshStandardMaterial
          color="#0b1a24"
          emissive="#59c7ff"
          emissiveIntensity={1.4}
          roughness={0.2}
        />
      </mesh>
      {Array.from({ length: 3 }).map((_, i) => (
        <mesh
          key={i}
          position={[
            Math.sin(i * 2.094) * 0.42,
            -0.35,
            Math.cos(i * 2.094) * 0.42,
          ]}
          rotation={[0, i * 2.094, 0.3]}
        >
          <boxGeometry args={[0.08, 0.55, 0.4]} />
          <meshStandardMaterial
            color={accent}
            emissive={accent}
            emissiveIntensity={0.25}
          />
        </mesh>
      ))}
      <mesh position={[0, -0.55, 0]}>
        <cylinderGeometry args={[0.2, 0.28, 0.22, 20, 1, true]} />
        <meshStandardMaterial
          color="#2a2a2a"
          metalness={0.8}
          roughness={0.3}
          side={DoubleSide}
        />
      </mesh>
      <mesh ref={flame} position={[0, -0.95, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.18, 0.5, 16]} />
        <meshStandardMaterial
          color="#ff9d2e"
          emissive="#ff6a00"
          emissiveIntensity={2.5}
        />
      </mesh>
      <mesh position={[0, 0.1, 0]}>
        <torusGeometry args={[0.345, 0.03, 8, 24]} />
        <meshStandardMaterial
          color={accent}
          emissive={accent}
          emissiveIntensity={0.8}
        />
      </mesh>
      <mesh position={[0, -1.35, 0]}>
        <cylinderGeometry args={[0.7, 0.8, 0.12, 24]} />
        <meshStandardMaterial color="#1b1b1b" metalness={0.5} roughness={0.6} />
      </mesh>
    </group>
  );
}

function Model({
  variant,
  accent,
}: {
  variant: MiniObjectVariant;
  accent: string;
}) {
  switch (variant) {
    case "terminal":
      return <Terminal accent={accent} />;
    case "keyboard":
      return <Keyboard accent={accent} />;
    case "server":
      return <Server accent={accent} />;
    case "floppy":
      return <Floppy accent={accent} />;
    case "desk":
      return <Desk accent={accent} />;
    case "rocket":
      return <Rocket accent={accent} />;
  }
}

export default function MiniObjectScene({
  variant,
  accent = "#00ff41",
}: {
  variant: MiniObjectVariant;
  accent?: string;
}) {
  const { ref, inView } = useInView<HTMLDivElement>();

  return (
    <div ref={ref} className="h-full w-full">
    <Canvas
      frameloop={inView ? "always" : "never"}
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 6], fov: 40 }}
      gl={{ antialias: true, powerPreference: "low-power", alpha: true }}
    >
      <ambientLight intensity={1.35} />
      <directionalLight position={[4, 6, 4]} intensity={2.6} />
      <directionalLight position={[-5, 2, -3]} intensity={0.9} color="#9fc3ff" />
      <pointLight
        position={[-4, 2, 3]}
        intensity={14}
        color={accent}
        distance={12}
      />
      <OrbitControls
        makeDefault
        enablePan={false}
        enableZoom={false}
        autoRotate
        autoRotateSpeed={0.7}
        minPolarAngle={Math.PI / 3.4}
        maxPolarAngle={Math.PI / 1.8}
      />
      <Bounds fit clip observe margin={1.02}>
        <Float speed={1.4} rotationIntensity={0.25} floatIntensity={0.45}>
          <Model variant={variant} accent={accent} />
        </Float>
      </Bounds>
    </Canvas>
    </div>
  );
}
