import React, { useRef, useEffect, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Html } from '@react-three/drei';
import * as THREE from 'three';
import { DroneModel } from './DroneModel';
import { DefendedBaseModel } from './DefendedBaseModel';
import { TacticalTerrain } from './TacticalTerrain';

/**
 * Dual-layer Electric Lime Laser Intercept Beam
 */
function LaserBeam({ start = [0, 4.7, 2.2], end }) {
  if (!end) return null;
  const dx = end[0] - start[0];
  const dy = end[1] - start[1];
  const dz = end[2] - start[2];
  const len = Math.hypot(dx, dy, dz);
  const mid = [start[0] + dx / 2, start[1] + dy / 2, start[2] + dz / 2];

  return (
    <group position={mid}>
      <mesh
        rotation={[
          Math.atan2(Math.hypot(dx, dz), dy) - Math.PI / 2,
          Math.atan2(dx, dz),
          0,
        ]}
      >
        <cylinderGeometry args={[0.08, 0.14, len, 10]} />
        <meshBasicMaterial color="#C6F135" transparent opacity={0.95} />
      </mesh>
      <mesh
        rotation={[
          Math.atan2(Math.hypot(dx, dz), dy) - Math.PI / 2,
          Math.atan2(dx, dz),
          0,
        ]}
      >
        <cylinderGeometry args={[0.26, 0.36, len, 10]} />
        <meshBasicMaterial color="#C6F135" transparent opacity={0.22} />
      </mesh>
    </group>
  );
}

/**
 * Expanding Neutralization Shockwave
 */
function ExplosionEffect({ position }) {
  const meshRef = useRef();

  useFrame((_, delta) => {
    if (meshRef.current) {
      meshRef.current.scale.x += delta * 14;
      meshRef.current.scale.y += delta * 14;
      meshRef.current.scale.z += delta * 14;
      meshRef.current.material.opacity = Math.max(
        0,
        meshRef.current.material.opacity - delta * 1.4
      );
    }
  });

  return (
    <mesh ref={meshRef} position={position}>
      <sphereGeometry args={[1, 18, 18]} />
      <meshBasicMaterial color="#F5A623" transparent opacity={0.85} wireframe />
    </mesh>
  );
}

/**
 * Electronic Warfare (EW) RF Jamming Pulse Dome
 */
function RFJammingShockwave({ isJamming }) {
  const meshRef = useRef();

  useFrame(({ clock }) => {
    if (meshRef.current && isJamming) {
      const t = clock.getElapsedTime() * 3.0;
      const phase = (t % 2) / 2;
      const scale = 2 + phase * 52;
      meshRef.current.scale.set(scale, scale * 0.38, scale);
      meshRef.current.material.opacity = Math.max(0, 0.55 * (1 - phase));
    }
  });

  if (!isJamming) return null;

  return (
    <mesh ref={meshRef} position={[0, 4.2, 0]}>
      <sphereGeometry args={[1, 32, 16]} />
      <meshBasicMaterial color="#F5A623" transparent opacity={0.55} wireframe />
    </mesh>
  );
}

/**
 * Animated 3D Target Lock Reticle hovering around the selected drone
 */
function TargetLockBeacon({ color = '#C6F135' }) {
  const ringRef = useRef();

  useFrame(({ clock }) => {
    if (ringRef.current) {
      const t = clock.getElapsedTime();
      ringRef.current.rotation.z = t * 1.4;
      const pulse = 1 + Math.sin(t * 5) * 0.08;
      ringRef.current.scale.set(pulse, pulse, 1);
    }
  });

  return (
    <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
      <ringGeometry args={[2.15, 2.42, 4]} />
      <meshBasicMaterial color={color} transparent opacity={0.9} side={THREE.DoubleSide} />
    </mesh>
  );
}

/**
 * Drone Wrapper that maintains a smooth fading 3D trajectory trail
 */
function DroneWithTrail({
  drone,
  isSelected,
  onSelectContact,
  isThermal,
  vrMode,
}) {
  const trailRef = useRef([]);
  const lineGeoRef = useRef();
  const pos = drone.apparentPosition || drone.position || [0, 8, 0];

  const maxPoints = 22;

  useEffect(() => {
    const pts = trailRef.current;
    const last = pts[pts.length - 1];
    if (!last || Math.hypot(last[0] - pos[0], last[1] - pos[1], last[2] - pos[2]) > 0.6) {
      pts.push([pos[0], pos[1], pos[2]]);
      if (pts.length > maxPoints) pts.shift();
      if (lineGeoRef.current && pts.length >= 2) {
        const flat = new Float32Array(pts.flat());
        lineGeoRef.current.setAttribute('position', new THREE.BufferAttribute(flat, 3));
        lineGeoRef.current.computeBoundingSphere();
      }
    }
  }, [pos[0], pos[1], pos[2]]);

  const catColor =
    drone.userCategory === 'hostile'
      ? '#E5484D'
      : drone.userCategory === 'friendly'
      ? '#2ED47A'
      : drone.userCategory === 'benign'
      ? '#56B4E9'
      : '#F5A623';

  return (
    <group>
      {/* Flight Path History Trail */}
      {!drone.neutralized && (
        <line>
          <bufferGeometry ref={lineGeoRef} />
          <lineBasicMaterial color={isSelected ? '#C6F135' : catColor} transparent opacity={isSelected ? 0.85 : 0.42} />
        </line>
      )}

      {/* Drone Assembly */}
      <group
        position={[pos[0], pos[1], pos[2]]}
        onClick={(e) => {
          e.stopPropagation();
          onSelectContact(drone.id);
        }}
      >
        <DroneModel
          modelType={drone.modelType || 'recon_quad'}
          threatCategory={drone.userCategory || 'unknown'}
          role={drone.role}
          isSelected={isSelected}
          isNeutralized={drone.neutralized}
          isThermal={isThermal}
          jammedLevel={drone.jammedLevel || 0}
          scale={1.35}
        />

        {isSelected && !drone.neutralized && <TargetLockBeacon color="#C6F135" />}

        {/* Vertical Altitude Guide Drop-Line */}
        <line>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              count={2}
              array={new Float32Array([0, 0, 0, 0, -pos[1], 0])}
              itemSize={3}
            />
          </bufferGeometry>
          <lineBasicMaterial
            color={isSelected ? '#C6F135' : catColor}
            transparent
            opacity={isSelected ? 0.72 : 0.25}
          />
        </line>

        {/* Ground Shadow / Target Ring */}
        <mesh position={[0, -pos[1] + 0.14, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[isSelected ? 2.0 : 1.0, isSelected ? 2.35 : 1.3, 28]} />
          <meshBasicMaterial
            color={isSelected ? '#C6F135' : catColor}
            transparent
            opacity={isSelected ? 0.85 : 0.45}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Easy-to-Read Floating Callsign Badge (Hidden in Stereo VR mode) */}
        {!vrMode && !drone.neutralized && (
          <Html position={[0, 2.3, 0]} center distanceFactor={55} style={{ pointerEvents: 'none' }}>
            <div
              className={`px-2 py-0.5 rounded-full text-[10px] font-mono whitespace-nowrap backdrop-blur-md border shadow-lg flex items-center gap-1.5 ${
                isSelected
                  ? 'bg-[#0B0C0E]/92 border-[#C6F135] text-[#C6F135] font-semibold'
                  : 'bg-[#0B0C0E]/80 border-white/15 text-white'
              }`}
            >
              <span
                className="w-1.5 h-1.5 rounded-full shrink-0"
                style={{ backgroundColor: catColor }}
              />
              <span>{drone.callsign}</span>
              <span className="text-white/60">
                {drone.distance ? `${Math.round(drone.distance)}m` : ''}
              </span>
            </div>
          </Html>
        )}
      </group>
    </group>
  );
}

/**
 * Camera Controller supporting Command Orbit, Sentry First-Person, Follow Chase, and Top-Down Map
 */
function CameraRig({ cameraMode, selectedDrone, vrMode, gyroEnabled }) {
  const { camera } = useThree();
  const controlsRef = useRef();
  const gyroRef = useRef({ alpha: 0, beta: 75, gamma: 0, hasData: false });

  // Snap camera cleanly whenever cameraMode changes
  useEffect(() => {
    if (cameraMode === 'orbit') {
      camera.position.set(-46, 26, 48);
      if (controlsRef.current) {
        controlsRef.current.target.set(0, 4, 0);
        controlsRef.current.update();
      }
    } else if (cameraMode === 'topdown') {
      camera.position.set(0, 92, 0.5);
      if (controlsRef.current) {
        controlsRef.current.target.set(0, 0, 0);
        controlsRef.current.update();
      }
    } else if (cameraMode === 'sentry') {
      camera.position.set(0, 6.2, 6.8);
      if (controlsRef.current) {
        controlsRef.current.target.set(0, 12, -25);
        controlsRef.current.update();
      }
    }
  }, [cameraMode, camera]);

  // Mobile Gyroscope Head-Tracking Listener
  useEffect(() => {
    if (!gyroEnabled) return;
    const onOrientation = (e) => {
      if (e.alpha === null || e.beta === null) return;
      gyroRef.current = {
        alpha: e.alpha,
        beta: e.beta,
        gamma: e.gamma || 0,
        hasData: true,
      };
    };
    window.addEventListener('deviceorientation', onOrientation);
    return () => window.removeEventListener('deviceorientation', onOrientation);
  }, [gyroEnabled]);

  useFrame(() => {
    if (cameraMode === 'chase' && selectedDrone) {
      const p = selectedDrone.apparentPosition || selectedDrone.position || [0, 10, 0];
      const dist = Math.hypot(p[0], p[2]) || 1;
      const nx = p[0] / dist;
      const nz = p[2] / dist;
      const desired = new THREE.Vector3(p[0] + nx * 13, Math.max(4, p[1] + 4.5), p[2] + nz * 13);
      camera.position.lerp(desired, 0.08);
      if (controlsRef.current) {
        controlsRef.current.target.lerp(new THREE.Vector3(p[0], p[1], p[2]), 0.12);
        controlsRef.current.update();
      }
    } else if (gyroEnabled && gyroRef.current.hasData && (cameraMode === 'sentry' || vrMode)) {
      const yaw = THREE.MathUtils.degToRad(gyroRef.current.alpha);
      const pitch = THREE.MathUtils.degToRad(gyroRef.current.beta - 90);
      const target = new THREE.Vector3(
        camera.position.x - Math.sin(yaw) * Math.cos(pitch) * 40,
        camera.position.y + Math.sin(pitch) * 40,
        camera.position.z - Math.cos(yaw) * Math.cos(pitch) * 40
      );
      camera.lookAt(target);
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enabled={!(gyroEnabled && (cameraMode === 'sentry' || vrMode))}
      maxPolarAngle={cameraMode === 'sentry' ? Math.PI * 0.92 : Math.PI / 2.02}
      minDistance={cameraMode === 'sentry' ? 0.5 : 8}
      maxDistance={170}
      dampingFactor={0.07}
      enableDamping
    />
  );
}

/**
 * True Side-by-Side Stereoscopic VR Renderer using THREE.StereoCamera
 */
function StereoVRRenderer({ vrMode, ipd = 0.064 }) {
  const { gl, scene, camera, size } = useThree();
  const stereo = useMemo(() => new THREE.StereoCamera(), []);

  // Restore full viewport whenever exiting VR
  useEffect(() => {
    if (!vrMode) {
      gl.setScissorTest(false);
      gl.setViewport(0, 0, size.width, size.height);
    }
    return () => {
      gl.setScissorTest(false);
      gl.setViewport(0, 0, size.width, size.height);
    };
  }, [vrMode, gl, size.width, size.height]);

  useFrame(() => {
    if (!vrMode) return;
    stereo.eyeSep = ipd;
    stereo.aspect = 0.5;
    camera.updateMatrixWorld();
    stereo.update(camera);

    const halfW = Math.floor(size.width / 2);
    const h = size.height;

    gl.setScissorTest(true);

    // Left Eye
    gl.setScissor(0, 0, halfW, h);
    gl.setViewport(0, 0, halfW, h);
    gl.render(scene, stereo.cameraL);

    // Right Eye
    gl.setScissor(halfW, 0, size.width - halfW, h);
    gl.setViewport(halfW, 0, size.width - halfW, h);
    gl.render(scene, stereo.cameraR);

    gl.setScissorTest(false);
  }, 1);

  return null;
}

function TacticalScene({
  drones = [],
  selectedContactId = null,
  onSelectContact = () => {},
  opticsMode = 'day',
  terrain = 'urban',
  weather = 'clear',
  isJamming = false,
  isEngaging = false,
  activeTargetPos = null,
  neutralizedDrones = [],
  cameraMode = 'orbit',
  vrMode = false,
  ipd = 0.064,
  gyroEnabled = false,
}) {
  const isDay = opticsMode === 'day';
  const isNight = opticsMode === 'night';
  const isThermal = opticsMode === 'thermal';

  const selectedDrone = drones.find((d) => d.id === selectedContactId) || null;

  const fogColor = isDay
    ? terrain === 'desert'
      ? '#D8C9B4'
      : '#C8D8E6'
    : isNight
    ? '#0A1E17'
    : '#181E26';

  return (
    <>
      <CameraRig
        cameraMode={cameraMode}
        selectedDrone={selectedDrone}
        vrMode={vrMode}
        gyroEnabled={gyroEnabled}
      />

      <fog
        attach="fog"
        args={[
          fogColor,
          weather === 'fog' ? 32 : weather === 'sandstorm' ? 42 : 95,
          weather === 'fog' ? 140 : weather === 'sandstorm' ? 165 : 265,
        ]}
      />

      {/* Realistic Lighting Rig */}
      <hemisphereLight
        args={[
          isDay ? '#BFE0FF' : isNight ? '#1E4D3B' : '#404A58',
          isDay ? '#5A614A' : '#0B1612',
          isDay ? 0.95 : 0.65,
        ]}
      />
      <directionalLight
        position={[65, 85, 45]}
        intensity={isDay ? 1.85 : isNight ? 0.55 : 0.6}
        color={isDay ? '#FFF6E3' : isNight ? '#8AE6BA' : '#E2E8F0'}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-70}
        shadow-camera-right={70}
        shadow-camera-top={70}
        shadow-camera-bottom={-70}
      />
      <pointLight
        position={[0, 12, 0]}
        intensity={isDay ? 0.3 : 1.4}
        color={isThermal ? '#F5A623' : '#C6F135'}
      />

      {/* Realistic Terrain, Sky Dome, Clouds, Trees, Helipad & Defense Rings */}
      <TacticalTerrain terrain={terrain} opticsMode={opticsMode} />

      {/* Realistic Forward Operating Base */}
      <DefendedBaseModel
        targetPosition={activeTargetPos || (selectedDrone?.position ?? null)}
        isJamming={isJamming}
        isEngaging={isEngaging}
        opticsMode={opticsMode}
      />

      <RFJammingShockwave isJamming={isJamming} />

      {isEngaging && activeTargetPos && (
        <LaserBeam start={[0, 4.7, 2.2]} end={activeTargetPos} />
      )}

      {neutralizedDrones.map((d) => (
        <ExplosionEffect key={d.id} position={d.position} />
      ))}

      {drones.map((drone) => {
        if (drone.isDropout) return null;
        return (
          <DroneWithTrail
            key={drone.id}
            drone={drone}
            isSelected={drone.id === selectedContactId}
            onSelectContact={onSelectContact}
            isThermal={isThermal}
            vrMode={vrMode}
          />
        );
      })}

      {/* True Side-by-Side Stereo VR Renderer */}
      <StereoVRRenderer vrMode={vrMode} ipd={ipd} />
    </>
  );
}

export function TacticalSimulatorCanvas({
  drones = [],
  selectedContactId = null,
  onSelectContact = () => {},
  isNight = false,
  opticsMode,
  terrain = 'urban',
  weather = 'clear',
  isJamming = false,
  isEngaging = false,
  activeTargetPos = null,
  neutralizedDrones = [],
  cameraMode = 'orbit',
  vrMode = false,
  ipd = 0.064,
  gyroEnabled = false,
  lowGraphics = false,
  onCanvasReady,
}) {
  const effectiveOptics = opticsMode || (isNight ? 'night' : 'day');

  if (lowGraphics) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-[#0B0C0E] p-6 text-center">
        <div className="text-[#C6F135] font-mono text-sm font-semibold mb-2">
          2D TACTICAL RADAR FALLBACK ACTIVE
        </div>
        <p className="text-[#8C919B] text-xs max-w-md">
          Low graphics mode enabled. Contacts are tracked on the circular radar scope and Track List.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full h-full relative cursor-crosshair bg-[#0C0D10]">
      <Canvas
        shadows
        camera={{ position: [-46, 26, 48], fov: vrMode ? 72 : 46, near: 0.4, far: 420 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        onPointerMissed={() => onSelectContact(null)}
        onCreated={(state) => {
          onCanvasReady?.(state.gl);
        }}
      >
        <TacticalScene
          drones={drones}
          selectedContactId={selectedContactId}
          onSelectContact={onSelectContact}
          opticsMode={effectiveOptics}
          terrain={terrain}
          weather={weather}
          isJamming={isJamming}
          isEngaging={isEngaging}
          activeTargetPos={activeTargetPos}
          neutralizedDrones={neutralizedDrones}
          cameraMode={cameraMode}
          vrMode={vrMode}
          ipd={ipd}
          gyroEnabled={gyroEnabled}
        />
      </Canvas>
    </div>
  );
}
