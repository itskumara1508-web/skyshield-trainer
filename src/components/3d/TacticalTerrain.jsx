import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Realistic Sky Dome with smooth Day / Night NVG / LWIR Thermal gradients
 */
function SkyDome({ opticsMode = 'day' }) {
  const uniforms = useMemo(
    () => ({
      topColor: { value: new THREE.Color('#2E6EB0') },
      midColor: { value: new THREE.Color('#7FAFD6') },
      horizonColor: { value: new THREE.Color('#DCE8F0') },
      bottomColor: { value: new THREE.Color('#8E9B93') },
    }),
    []
  );

  // Sync colors smoothly on opticsMode change
  if (opticsMode === 'day') {
    uniforms.topColor.value.set('#2862A4');
    uniforms.midColor.value.set('#7EB2DE');
    uniforms.horizonColor.value.set('#DCE8F0');
    uniforms.bottomColor.value.set('#7D8A82');
  } else if (opticsMode === 'night') {
    uniforms.topColor.value.set('#050E0B');
    uniforms.midColor.value.set('#0A1F18');
    uniforms.horizonColor.value.set('#143528');
    uniforms.bottomColor.value.set('#08130F');
  } else {
    // LWIR Thermal
    uniforms.topColor.value.set('#101318');
    uniforms.midColor.value.set('#1A2029');
    uniforms.horizonColor.value.set('#2B3340');
    uniforms.bottomColor.value.set('#141820');
  }

  return (
    <mesh scale={[280, 280, 280]}>
      <sphereGeometry args={[1, 32, 20]} />
      <shaderMaterial
        side={THREE.BackSide}
        depthWrite={false}
        uniforms={uniforms}
        vertexShader={`
          varying vec3 vWorldPosition;
          void main() {
            vec4 worldPosition = modelMatrix * vec4(position, 1.0);
            vWorldPosition = worldPosition.xyz;
            gl_Position = projectionMatrix * viewMatrix * worldPosition;
          }
        `}
        fragmentShader={`
          uniform vec3 topColor;
          uniform vec3 midColor;
          uniform vec3 horizonColor;
          uniform vec3 bottomColor;
          varying vec3 vWorldPosition;
          void main() {
            float h = normalize(vWorldPosition).y;
            vec3 col;
            if (h > 0.0) {
              col = mix(horizonColor, midColor, smoothstep(0.0, 0.35, h));
              col = mix(col, topColor, smoothstep(0.3, 0.9, h));
            } else {
              col = mix(horizonColor, bottomColor, smoothstep(0.0, -0.35, h));
            }
            gl_FragColor = vec4(col, 1.0);
          }
        `}
      />
    </mesh>
  );
}

/**
 * Soft drifting low-poly atmospheric clouds for daylight realism
 */
function AtmosphericClouds({ opticsMode = 'day' }) {
  const groupRef = useRef();
  const clouds = useMemo(
    () => [
      { pos: [-75, 58, -90], s: 1.4 },
      { pos: [60, 66, -110], s: 1.7 },
      { pos: [110, 54, 40], s: 1.2 },
      { pos: [-95, 62, 55], s: 1.5 },
      { pos: [10, 72, -135], s: 1.9 },
      { pos: [-25, 60, 120], s: 1.3 },
    ],
    []
  );

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.008;
    }
  });

  if (opticsMode === 'thermal') return null;
  const color = opticsMode === 'night' ? '#1A3B2D' : '#F4F7FA';
  const opacity = opticsMode === 'night' ? 0.25 : 0.72;

  return (
    <group ref={groupRef}>
      {clouds.map((c, idx) => (
        <group key={idx} position={c.pos} scale={[c.s, c.s * 0.45, c.s]}>
          <mesh position={[0, 0, 0]}>
            <sphereGeometry args={[8, 12, 10]} />
            <meshBasicMaterial color={color} transparent opacity={opacity} />
          </mesh>
          <mesh position={[7, -1, 2]}>
            <sphereGeometry args={[6.5, 12, 10]} />
            <meshBasicMaterial color={color} transparent opacity={opacity} />
          </mesh>
          <mesh position={[-7, -1.2, -1]}>
            <sphereGeometry args={[6, 12, 10]} />
            <meshBasicMaterial color={color} transparent opacity={opacity} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function TacticalTerrain({ terrain = 'urban', opticsMode = 'day' }) {
  const isDay = opticsMode === 'day';
  const isNight = opticsMode === 'night';
  const isThermal = opticsMode === 'thermal';

  // Build vertex-displaced realistic terrain mesh with elevation vertex colors
  const terrainGeometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(340, 340, 76, 76);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    const colors = [];
    const c = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const dist = Math.hypot(x, z);

      // Keep flat tactical apron inside radius 34m, gently rising hills outside
      let y = 0;
      if (dist > 34) {
        const blend = Math.min(1, (dist - 34) / 48);
        const smooth = blend * blend * (3 - 2 * blend);
        const ridge =
          Math.sin(x * 0.038 + 0.4) * Math.cos(z * 0.034 - 0.2) * 10 +
          Math.sin(x * 0.082 - z * 0.065) * 4.5 +
          Math.cos(dist * 0.045) * 3.2;
        const mountainMult = terrain === 'mountain' ? 2.1 : terrain === 'coastal' ? 0.5 : 1.05;
        y = Math.max(0, (ridge + 5.2) * smooth * mountainMult);
      }

      if (terrain === 'coastal' && x > 56) {
        y = -1.2;
      }

      pos.setY(i, y);

      // Realistic vertex color palette per optics mode & biome
      if (isThermal) {
        const shade = Math.min(0.45, 0.14 + y * 0.008);
        c.setRGB(shade, shade * 1.06, shade * 1.18);
      } else if (isNight) {
        const g = Math.min(0.32, 0.09 + y * 0.007);
        c.setRGB(g * 0.42, g, g * 0.65);
      } else {
        if (terrain === 'desert') {
          c.set(y > 10 ? '#9D7B57' : y > 4 ? '#BA976E' : '#C9AA7E');
        } else if (terrain === 'mountain') {
          c.set(y > 22 ? '#DDE3EA' : y > 12 ? '#6E747A' : y > 3 ? '#5E7250' : '#4E6B42');
        } else if (terrain === 'coastal') {
          c.set(y < 0 ? '#1C4E6F' : y < 2 ? '#C5B893' : '#5E7A4C');
        } else {
          // Urban / Base outskirts: natural meadow + dry grass + ridges
          c.set(y > 11 ? '#5E6852' : y > 4 ? '#556B45' : '#4A633E');
        }
        // Subtle natural variation
        const n = (Math.sin(x * 0.19 + z * 0.23) * 0.035);
        c.offsetHSL(0, 0, n);
      }

      colors.push(c.r, c.g, c.b);
    }

    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    return geo;
  }, [terrain, isDay, isNight, isThermal]);

  // Real-world perimeter trees & rocks outside the tactical apron
  const props = useMemo(() => {
    const trees = [];
    const rocks = [];
    for (let i = 0; i < 65; i++) {
      const angle = (i / 65) * Math.PI * 2 + Math.sin(i * 4.7) * 0.25;
      const dist = 36 + Math.abs(Math.sin(i * 7.31)) * 75;
      const x = Math.cos(angle) * dist;
      const z = Math.sin(angle) * dist;
      if (terrain === 'coastal' && x > 52) continue;
      if (Math.abs(z) < 6 && x < 0) continue; // Keep road clear
      const h = 3.2 + Math.abs(Math.cos(i * 3.1)) * 3.8;
      if (terrain === 'desert') {
        rocks.push({ x, z, s: 1.0 + Math.abs(Math.sin(i * 2.1)) * 1.8 });
      } else {
        trees.push({ x, z, h });
      }
    }
    return { trees, rocks };
  }, [terrain]);

  // Optional crisp low-poly urban buildings in background
  const urbanBuildings = useMemo(() => {
    if (terrain !== 'urban') return [];
    const arr = [];
    for (let i = 0; i < 18; i++) {
      const angle = (i / 18) * Math.PI * 2 + 0.15;
      const dist = 48 + (i % 3) * 16;
      const x = Math.cos(angle) * dist;
      const z = Math.sin(angle) * dist;
      if (Math.abs(z) < 8 && x < 0) continue;
      const h = 6 + Math.abs(Math.sin(i * 5.2)) * 14;
      const w = 6 + (i % 2) * 3;
      const d = 6 + ((i + 1) % 2) * 3;
      arr.push({ x, z, h, w, d });
    }
    return arr;
  }, [terrain]);

  const roadColor = isThermal ? '#2D3440' : isNight ? '#11221A' : '#3A3E44';
  const lineColor = isThermal ? '#8FA0B5' : isNight ? '#46D98F' : '#E5E7EB';
  const buildingColor = isThermal ? '#313946' : isNight ? '#13261E' : '#8C929A';

  return (
    <group position={[0, 0, 0]}>
      {/* Realistic Sky Dome & Drifting Clouds */}
      <SkyDome opticsMode={opticsMode} />
      <AtmosphericClouds opticsMode={opticsMode} />

      {/* Natural Sun / Moon Disc in Sky */}
      {!isThermal && (
        <mesh position={[95, 72, -130]}>
          <sphereGeometry args={[isDay ? 7 : 4.2, 20, 20]} />
          <meshBasicMaterial color={isDay ? '#FFF4D6' : '#C9F5DD'} />
        </mesh>
      )}

      {/* Vertex-Colored Procedural Terrain Relief */}
      <mesh geometry={terrainGeometry} receiveShadow>
        <meshStandardMaterial
          vertexColors
          roughness={isDay ? 0.92 : 0.88}
          metalness={0.04}
        />
      </mesh>

      {/* Main Asphalt Access Road leading into base */}
      <mesh position={[-52, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[86, 8.5]} />
        <meshStandardMaterial color={roadColor} roughness={0.9} />
      </mesh>
      {/* Dashed Road Centerline */}
      {[-84, -74, -64, -54, -44, -34, -24].map((x) => (
        <mesh key={x} position={[x, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[4.5, 0.3]} />
          <meshBasicMaterial color={isDay ? '#EAB308' : lineColor} transparent opacity={0.85} />
        </mesh>
      ))}

      {/* Helipad Apron (East Side) */}
      <group position={[22, 0.06, 14]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[7.2, 32]} />
          <meshStandardMaterial color={roadColor} roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[5.5, 5.95, 32]} />
          <meshBasicMaterial color={isDay ? '#FACC15' : '#C6F135'} />
        </mesh>
        {/* Painted 'H' */}
        <mesh position={[-1.4, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.7, 4.4]} />
          <meshBasicMaterial color={isDay ? '#FFFFFF' : '#C6F135'} />
        </mesh>
        <mesh position={[1.4, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.7, 4.4]} />
          <meshBasicMaterial color={isDay ? '#FFFFFF' : '#C6F135'} />
        </mesh>
        <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[3.2, 0.7]} />
          <meshBasicMaterial color={isDay ? '#FFFFFF' : '#C6F135'} />
        </mesh>
      </group>

      {/* Easy-to-Understand Defense Perimeter Zone Rings (30m Critical / 60m Engage / 90m Detect) */}
      {[
        { r: 30, color: '#E5484D', op: 0.65 },
        { r: 60, color: '#F5A623', op: 0.45 },
        { r: 90, color: '#C6F135', op: 0.35 },
      ].map(({ r, color, op }) => (
        <mesh key={r} position={[0, 0.12, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[r - 0.25, r + 0.25, 96]} />
          <meshBasicMaterial color={color} transparent opacity={op} side={THREE.DoubleSide} />
        </mesh>
      ))}

      {/* Coastal Water Surface */}
      {terrain === 'coastal' && (
        <mesh position={[105, -0.35, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[120, 320]} />
          <meshStandardMaterial
            color={isThermal ? '#182028' : isNight ? '#0A211C' : '#1E6B99'}
            roughness={0.18}
            metalness={0.55}
            transparent
            opacity={0.86}
          />
        </mesh>
      )}

      {/* Urban Outskirt Buildings */}
      {urbanBuildings.map((b, i) => (
        <group key={i} position={[b.x, b.h / 2, b.z]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[b.w, b.h, b.d]} />
            <meshStandardMaterial color={buildingColor} roughness={0.78} metalness={0.15} />
          </mesh>
          {/* Roof HVAC detail */}
          <mesh position={[0, b.h / 2 + 0.4, 0]}>
            <boxGeometry args={[b.w * 0.42, 0.8, b.d * 0.42]} />
            <meshStandardMaterial color={isDay ? '#6B7280' : '#1F3A2F'} roughness={0.8} />
          </mesh>
          {/* Subtle lit roof beacons at night */}
          {isNight && (
            <mesh position={[b.w / 2 - 0.4, b.h / 2 + 0.6, b.d / 2 - 0.4]}>
              <sphereGeometry args={[0.25, 8, 8]} />
              <meshBasicMaterial color="#F5A623" />
            </mesh>
          )}
        </group>
      ))}

      {/* Natural Perimeter Pine Trees */}
      {props.trees.map((t, i) => (
        <group key={`tree-${i}`} position={[t.x, 0, t.z]}>
          <mesh position={[0, 0.9, 0]} castShadow>
            <cylinderGeometry args={[0.22, 0.34, 1.8, 6]} />
            <meshStandardMaterial color={isDay ? '#5C4033' : '#1A241E'} roughness={0.95} />
          </mesh>
          <mesh position={[0, 1.6 + t.h * 0.42, 0]} castShadow>
            <coneGeometry args={[1.6 + (i % 2) * 0.35, t.h, 7]} />
            <meshStandardMaterial
              color={isThermal ? '#242B34' : isNight ? '#143828' : i % 2 === 0 ? '#2E5431' : '#3B643A'}
              roughness={0.9}
            />
          </mesh>
        </group>
      ))}

      {/* Desert Boulders */}
      {props.rocks.map((r, i) => (
        <mesh key={`rock-${i}`} position={[r.x, r.s * 0.45, r.z]} scale={[r.s, r.s * 0.7, r.s * 0.85]} castShadow>
          <dodecahedronGeometry args={[1.2, 0]} />
          <meshStandardMaterial
            color={isThermal ? '#2D3440' : isNight ? '#182A22' : '#967652'}
            roughness={0.92}
          />
        </mesh>
      ))}
    </group>
  );
}
