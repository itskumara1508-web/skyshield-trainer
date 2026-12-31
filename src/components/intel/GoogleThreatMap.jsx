/**
 * SkyShield Ops - Official Google Maps Platform Integration (@vis.gl/react-google-maps)
 * Strictly uses modern AdvancedMarker + imperative Circle/Polyline overlays stored in useRef.
 * Training/educational visualization only (non-operational).
 */

import React, { useEffect, useRef, useState } from 'react';
import {
  APIProvider,
  Map as GoogleMap,
  AdvancedMarker,
  useMap,
} from '@vis.gl/react-google-maps';
import { Plus, Minus, Crosshair, Globe, Map as MapIcon, Mountain, Layers } from 'lucide-react';

const BASE_COORDS = { lat: 32.7266, lng: 74.857 };

function GoogleMapOverlays({ profiles = [], selectedId }) {
  const map = useMap();
  const overlaysRef = useRef([]);

  useEffect(() => {
    if (!map || !window.google?.maps) return;

    // Clear previous imperative overlays
    overlaysRef.current.forEach((ov) => ov.setMap(null));
    overlaysRef.current = [];

    // Radar coverage rings around Command HQ
    const rings = [
      { radius: 45000, color: '#E5484D', fillOpacity: 0.06, strokeOpacity: 0.6 },
      { radius: 95000, color: '#F5A623', fillOpacity: 0.03, strokeOpacity: 0.5 },
      { radius: 160000, color: '#C6F135', fillOpacity: 0.015, strokeOpacity: 0.4 },
    ];

    rings.forEach((ring) => {
      const circle = new window.google.maps.Circle({
        map,
        center: BASE_COORDS,
        radius: ring.radius,
        strokeColor: ring.color,
        strokeOpacity: ring.strokeOpacity,
        strokeWeight: 1.5,
        fillColor: ring.color,
        fillOpacity: ring.fillOpacity,
        clickable: false,
      });
      overlaysRef.current.push(circle);
    });

    // Corridor lines & sighting zone circles for each profile
    profiles.forEach((p) => {
      if (!p.mapCoords) return;
      const pos = { lat: p.mapCoords[0], lng: p.mapCoords[1] };
      const isSelected = p.id === selectedId;
      const color =
        p.category === 'hostile'
          ? '#E5484D'
          : p.category === 'friendly'
          ? '#2ED47A'
          : '#56B4E9';

      const line = new window.google.maps.Polyline({
        map,
        path: [pos, BASE_COORDS],
        geodesic: true,
        strokeColor: isSelected ? '#C6F135' : color,
        strokeOpacity: isSelected ? 0.95 : 0.48,
        strokeWeight: isSelected ? 3 : 1.5,
        clickable: false,
      });
      overlaysRef.current.push(line);

      const zone = new window.google.maps.Circle({
        map,
        center: pos,
        radius: isSelected ? 22000 : 12000,
        strokeColor: isSelected ? '#C6F135' : color,
        strokeOpacity: isSelected ? 0.8 : 0.4,
        strokeWeight: 1.2,
        fillColor: isSelected ? '#C6F135' : color,
        fillOpacity: isSelected ? 0.16 : 0.08,
        clickable: false,
      });
      overlaysRef.current.push(zone);
    });

    return () => {
      overlaysRef.current.forEach((ov) => ov.setMap(null));
      overlaysRef.current = [];
    };
  }, [map, profiles, selectedId]);

  // Smooth pan to selected threat profile
  useEffect(() => {
    if (!map) return;
    const active = profiles.find((p) => p.id === selectedId);
    if (active?.mapCoords) {
      map.panTo({ lat: active.mapCoords[0], lng: active.mapCoords[1] });
    }
  }, [map, selectedId, profiles]);

  return null;
}

function GoogleMapControls() {
  const map = useMap();

  return (
    <div className="absolute bottom-4 left-3.5 z-20 flex flex-col gap-1.5">
      <button
        onClick={() => map && map.setZoom((map.getZoom() || 7) + 1)}
        title="Zoom in"
        className="w-8 h-8 rounded-xl ops-glass-strong flex items-center justify-center text-white hover:text-[#C6F135] cursor-pointer"
      >
        <Plus className="w-3.5 h-3.5" />
      </button>
      <button
        onClick={() => map && map.setZoom(Math.max(2, (map.getZoom() || 7) - 1))}
        title="Zoom out"
        className="w-8 h-8 rounded-xl ops-glass-strong flex items-center justify-center text-white hover:text-[#C6F135] cursor-pointer"
      >
        <Minus className="w-3.5 h-3.5" />
      </button>
      <button
        onClick={() => {
          if (!map) return;
          map.panTo(BASE_COORDS);
          map.setZoom(7);
        }}
        title="Center on Command HQ"
        className="w-8 h-8 rounded-xl ops-glass-strong flex items-center justify-center text-white hover:text-[#C6F135] cursor-pointer"
      >
        <Crosshair className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

export function GoogleThreatMap({
  apiKey,
  mapId = 'DEMO_MAP_ID',
  profiles = [],
  selectedId,
  onSelectProfile,
  onSwitchFallback,
  heightClass = 'h-[480px]',
}) {
  const [mapTypeId, setMapTypeId] = useState('hybrid');

  return (
    <div className={`relative w-full ${heightClass} rounded-[22px] overflow-hidden border border-white/[0.1] bg-[#0B0C0E] shadow-2xl`}>
      <APIProvider apiKey={apiKey} libraries={['marker']} language="en" region="IN">
        <div className="w-full h-full">
          <GoogleMap
            mapId={mapId}
            defaultCenter={BASE_COORDS}
            defaultZoom={7}
            mapTypeId={mapTypeId}
            gestureHandling="greedy"
            disableDefaultUI
            internalUsageAttributionIds={['gmp_git_agentskills_v1']}
            style={{ width: '100%', height: '100%' }}
          >
            {/* Command HQ AdvancedMarker */}
            <AdvancedMarker position={BASE_COORDS} title="Command HQ (Training Visualization)">
              <div className="flex items-center gap-1.5 whitespace-nowrap">
                <div className="w-3.5 h-3.5 rounded-full bg-[#C6F135] border-2 border-[#0B0C0E] shadow-lime-glow-sm" />
                <span className="px-2 py-0.5 rounded-full bg-[#0B0C0E]/90 border border-[#C6F135]/50 text-[#C6F135] font-mono text-[10px] font-semibold">
                  COMMAND HQ
                </span>
              </div>
            </AdvancedMarker>

            {/* Drone Threat Sighting Markers */}
            {profiles.map((p) => {
              if (!p.mapCoords) return null;
              const isSelected = p.id === selectedId;
              const color =
                p.category === 'hostile'
                  ? '#E5484D'
                  : p.category === 'friendly'
                  ? '#2ED47A'
                  : '#56B4E9';

              return (
                <AdvancedMarker
                  key={p.id}
                  position={{ lat: p.mapCoords[0], lng: p.mapCoords[1] }}
                  onClick={() => onSelectProfile?.(p.id)}
                  title={p.name}
                  zIndex={isSelected ? 20 : 5}
                >
                  <div className="flex items-center gap-1.5 whitespace-nowrap cursor-pointer">
                    <div
                      className={`rounded-full border-2 border-[#0B0C0E] transition-transform ${
                        isSelected ? 'w-4 h-4 scale-110 ring-2 ring-[#C6F135]/70' : 'w-3 h-3'
                      }`}
                      style={{
                        backgroundColor: isSelected ? '#C6F135' : color,
                        boxShadow: `0 0 12px ${isSelected ? '#C6F135' : color}`,
                      }}
                    />
                    <span
                      className="px-2 py-0.5 rounded-full font-mono text-[10px] border backdrop-blur-md"
                      style={{
                        backgroundColor: 'rgba(11,12,14,0.9)',
                        borderColor: isSelected ? 'rgba(198,241,53,0.7)' : 'rgba(255,255,255,0.18)',
                        color: isSelected ? '#C6F135' : '#F4F5F7',
                        fontWeight: isSelected ? 700 : 500,
                      }}
                    >
                      {p.shortName || p.name.split(' ')[0]}
                    </span>
                  </div>
                </AdvancedMarker>
              );
            })}

            <GoogleMapOverlays profiles={profiles} selectedId={selectedId} />
            <GoogleMapControls />
          </GoogleMap>
        </div>
      </APIProvider>

      {/* Top-Left Badge */}
      <div className="absolute top-3.5 left-3.5 z-20 flex items-center gap-2 pointer-events-none">
        <span className="px-2.5 py-1 rounded-full ops-glass-strong text-[10px] font-mono text-white flex items-center gap-1.5 border border-white/10">
          <span className="w-1.5 h-1.5 rounded-full bg-[#C6F135] animate-pulse" />
          GOOGLE MAPS · {mapTypeId.toUpperCase()}
        </span>
      </div>

      {/* Top-Right Google Map Type Switcher */}
      <div className="absolute top-3.5 right-3.5 z-20 ops-glass-strong rounded-full p-1 flex items-center gap-0.5 border border-white/10">
        {[
          { id: 'hybrid', label: 'Hybrid', icon: Layers },
          { id: 'satellite', label: 'Satellite', icon: Globe },
          { id: 'roadmap', label: 'Roadmap', icon: MapIcon },
          { id: 'terrain', label: 'Terrain', icon: Mountain },
        ].map((t) => {
          const Icon = t.icon;
          const active = mapTypeId === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setMapTypeId(t.id)}
              className={`h-7 px-2.5 rounded-full text-[11px] font-medium flex items-center gap-1.5 cursor-pointer transition-all ${
                active ? 'bg-[#C6F135] text-[#0B0C0E] font-semibold' : 'text-[#B6BCC6] hover:text-white'
              }`}
            >
              <Icon className="w-3 h-3" />
              <span className="hidden sm:inline">{t.label}</span>
            </button>
          );
        })}
        {onSwitchFallback && (
          <button
            onClick={onSwitchFallback}
            className="h-7 px-2.5 rounded-full text-[11px] font-medium text-[#9BA1AC] hover:text-white cursor-pointer"
          >
            Dark GIS
          </button>
        )}
      </div>
    </div>
  );
}
