import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';

/**
 * Realistic Forward Operating Air-Defense Base (FOB)
 * Adds human-scale buildings, white geodesic radome, parked tactical vehicles,
 * rotating radar dish, C-UAS laser turret, and perimeter beacons.
 */
export function DefendedBaseModel({
  targetPosition = null,
  isJamming = false,
  isEngaging = false,
  opticsMode = 'day',
}) {
  const radarDishRef = useRef();
  const turretRef = useRef();
  const pulseRingRef = useRef();

  const isDay = opticsMode === 'day';
  const isThermal = opticsMode === 'thermal';

  const concreteColor = isThermal ? '#2B323D' : isDay ? '#B4B7BC' : '#182923';
  const bunkerColor = isThermal ? '#39414F' : isDay ? '#787D84' : '#1C3028';
  const darkMetal = isThermal ? '#546075' : isDay ? '#2D323A' : '#13211C';
  const domeColor = isThermal ? '#DCE6F0' : isDay ? '#EAEFF4' : '#2E5947';
  const vehicleColor = isThermal ? '#FF9D3B' : isDay ? '#566248' : '#1F3A2F';

  useFrame((_, delta) => {
    if (radarDishRef.current) {
      radarDishRef.current.rotation.y += delta * 1.4;
    }

    if (turretRef.current && targetPosition) {
      const angle = Math.atan2(targetPosition[0], targetPosition[2]);
      turretRef.current.rotation.y += (angle - turretRef.current.rotation.y) * 0.12;
    }

    if (pulseRingRef.current && isJamming) {
      pulseRingRef.current.scale.x += delta * 4.5;
      pulseRingRef.current.scale.y += delta * 4.5;
      if (pulseRingRef.current.scale.x > 10) {
        pulseRingRef.current.scale.set(1, 1, 1);
      }
    }
  });

  const beacons = Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * Math.PI * 2;
    return [Math.cos(a) * 14.2, Math.sin(a) * 14.2];
  });

  return (
    <group position={[0, 0, 0]}>
      {/* Reinforced Concrete Base Pad */}
      <mesh position={[0, 0.2, 0]} receiveShadow>
        <cylinderGeometry args={[14.8, 15.6, 0.4, 32]} />
        <meshStandardMaterial color={concreteColor} roughness={0.92} metalness={0.05} />
      </mesh>

      {/* Painted Safety Apron Ring */}
      <mesh position={[0, 0.42, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[13.6, 14.1, 48]} />
        <meshBasicMaterial color="#C6F135" transparent opacity={0.85} side={2} />
      </mesh>

      {/* Perimeter Security Bollard Lights */}
      {beacons.map(([bx, bz], i) => (
        <group key={i} position={[bx, 0.4, bz]}>
          <mesh position={[0, 0.45, 0]}>
            <cylinderGeometry args={[0.1, 0.12, 0.9, 8]} />
            <meshStandardMaterial color={darkMetal} />
          </mesh>
          <mesh position={[0, 0.95, 0]}>
            <sphereGeometry args={[0.16, 10, 10]} />
            <meshBasicMaterial color={isDay ? '#C6F135' : '#46F5A2'} />
          </mesh>
        </group>
      ))}

      {/* Central Command Operations Building */}
      <group position={[0, 0.4, 0]}>
        <mesh position={[0, 1.5, 0]} castShadow receiveShadow>
          <boxGeometry args={[10.5, 3.0, 8.2]} />
          <meshStandardMaterial color={bunkerColor} roughness={0.78} metalness={0.18} />
        </mesh>
        {/* Observation Deck Overhang */}
        <mesh position={[0, 3.15, 0]} castShadow>
          <boxGeometry args={[11.4, 0.35, 9.0]} />
          <meshStandardMaterial color={darkMetal} roughness={0.65} metalness={0.4} />
        </mesh>
        {/* Tinted Command Windows */}
        <mesh position={[0, 1.85, 4.13]}>
          <planeGeometry args={[7.4, 1.1]} />
          <meshStandardMaterial
            color={isThermal ? '#F5A623' : isDay ? '#2A435C' : '#2ED47A'}
            emissive={isDay ? '#000000' : isThermal ? '#F5A623' : '#2ED47A'}
            emissiveIntensity={isDay ? 0 : 0.45}
            roughness={0.15}
            metalness={0.7}
          />
        </mesh>
      </group>

      {/* Iconic White Geodesic Radar Dome (Radome) */}
      <group position={[-3.2, 3.7, -1.8]}>
        <mesh position={[0, 0.5, 0]} castShadow>
          <cylinderGeometry args={[2.1, 2.3, 1.0, 16]} />
          <meshStandardMaterial color={bunkerColor} roughness={0.8} />
        </mesh>
        <mesh position={[0, 1.25, 0]} castShadow>
          <sphereGeometry args={[2.15, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.6]} />
          <meshStandardMaterial
            color={domeColor}
            emissive={isThermal ? '#F5A623' : '#000000'}
            emissiveIntensity={isThermal ? 0.3 : 0}
            roughness={0.42}
            metalness={0.08}
          />
        </mesh>
      </group>

      {/* Early-Warning Rotating Surveillance Radar Mast */}
      <group position={[3.3, 3.7, -2.0]}>
        <mesh position={[0, 1.9, 0]} castShadow>
          <cylinderGeometry args={[0.25, 0.45, 3.8, 8]} />
          <meshStandardMaterial color={darkMetal} metalness={0.75} roughness={0.4} />
        </mesh>
        <group ref={radarDishRef} position={[0, 4.05, 0]}>
          <mesh rotation={[0.18, 0, 0]} castShadow>
            <boxGeometry args={[3.4, 0.72, 0.22]} />
            <meshStandardMaterial color={isDay ? '#ECEFF1' : '#C6F135'} metalness={0.5} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0, 0.22]}>
            <boxGeometry args={[0.22, 0.22, 0.45]} />
            <meshStandardMaterial color="#C6F135" emissive="#C6F135" emissiveIntensity={0.6} />
          </mesh>
        </group>
      </group>

      {/* Directed-Energy Counter-UAS Turret */}
      <group ref={turretRef} position={[0, 3.75, 2.2]}>
        <mesh position={[0, 0.4, 0]} castShadow>
          <cylinderGeometry args={[0.9, 1.05, 0.8, 12]} />
          <meshStandardMaterial color={darkMetal} metalness={0.78} roughness={0.32} />
        </mesh>
        <mesh position={[0, 0.95, 0.15]} castShadow>
          <boxGeometry args={[1.15, 0.65, 1.35]} />
          <meshStandardMaterial color={isDay ? '#475569' : '#25392F'} metalness={0.7} roughness={0.35} />
        </mesh>
        {/* Optical Director Lens */}
        <mesh position={[0, 0.98, 0.85]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.22, 0.22, 0.22, 16]} />
          <meshStandardMaterial
            color={isEngaging ? '#C6F135' : '#56B4E9'}
            emissive={isEngaging ? '#C6F135' : '#56B4E9'}
            emissiveIntensity={isEngaging ? 2.4 : 0.6}
          />
        </mesh>
      </group>

      {/* Electronic Warfare (EW) Jammer Antenna Mast */}
      <group position={[-0.2, 3.7, -3.5]}>
        <mesh position={[0, 2.2, 0]} castShadow>
          <cylinderGeometry args={[0.09, 0.22, 4.4, 8]} />
          <meshStandardMaterial color={darkMetal} metalness={0.7} />
        </mesh>
        <mesh position={[0, 4.55, 0]}>
          <sphereGeometry args={[0.32, 14, 14]} />
          <meshStandardMaterial
            color={isJamming ? '#F5A623' : '#C6F135'}
            emissive={isJamming ? '#F5A623' : '#C6F135'}
            emissiveIntensity={isJamming ? 2.8 : 0.9}
          />
        </mesh>
        {isJamming && (
          <mesh ref={pulseRingRef} position={[0, 4.55, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[1.5, 2.1, 36]} />
            <meshBasicMaterial color="#F5A623" transparent opacity={0.75} side={2} />
          </mesh>
        )}
      </group>

      {/* Parked Tactical Armored Utility Vehicles (Gives Instant Real-World Scale) */}
      {[
        { pos: [-8.5, 0.4, 6.5], rot: 0.4 },
        { pos: [8.8, 0.4, -5.8], rot: -1.1 },
      ].map((v, i) => (
        <group key={i} position={v.pos} rotation={[0, v.rot, 0]}>
          <mesh position={[0, 0.72, 0]} castShadow>
            <boxGeometry args={[2.1, 0.95, 4.2]} />
            <meshStandardMaterial color={vehicleColor} roughness={0.75} metalness={0.2} />
          </mesh>
          <mesh position={[0, 1.38, -0.3]} castShadow>
            <boxGeometry args={[1.85, 0.65, 2.3]} />
            <meshStandardMaterial color={vehicleColor} roughness={0.75} />
          </mesh>
          {[
            [-1.05, 0.4, 1.3],
            [1.05, 0.4, 1.3],
            [-1.05, 0.4, -1.3],
            [1.05, 0.4, -1.3],
          ].map((w, wi) => (
            <mesh key={wi} position={w} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.42, 0.42, 0.32, 12]} />
              <meshStandardMaterial color="#181A1F" roughness={0.95} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}
