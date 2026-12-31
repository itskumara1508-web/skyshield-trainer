/**
 * SkyShield Ops - Unified Interactive Threat Map
 * Uses official Google Maps Platform (@vis.gl/react-google-maps) when
 * VITE_GOOGLE_MAPS_API_KEY is configured, and Leaflet (Dark Tactical / Satellite / Terrain)
 * as an always-available instant fallback or layer toggle.
 */

import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Globe, Map as MapIcon, Mountain, Plus, Minus, Crosshair, ExternalLink, KeyRound } from 'lucide-react';
import { GoogleThreatMap } from './GoogleThreatMap';

const GOOGLE_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';
const GOOGLE_MAP_ID = import.meta.env.VITE_GOOGLE_MAPS_MAP_ID || 'DEMO_MAP_ID';

const TILE_LAYERS = {
  dark: {
    label: 'Dark Tactical',
    url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
    attribution: '&copy; CARTO &copy; OpenStreetMap',
  },
  satellite: {
    label: 'Satellite',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: '&copy; Esri World Imagery',
  },
  terrain: {
    label: 'Terrain',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',
    attribution: '&copy; Esri World Topo',
  },
};

const BASE_COORDS = [32.7266, 74.857];

function LeafletThreatMap({ profiles = [], selectedId, onSelectProfile, heightClass, onRequestGoogle }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const tileRef = useRef(null);
  const layerGroupRef = useRef(null);
  const [mapStyle, setMapStyle] = useState('dark');
  const [showKeyGuide, setShowKeyGuide] = useState(false);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: BASE_COORDS,
      zoom: 7,
      zoomControl: false,
      attributionControl: true,
    });

    tileRef.current = L.tileLayer(TILE_LAYERS.dark.url, {
      attribution: TILE_LAYERS.dark.attribution,
      maxZoom: 18,
    }).addTo(map);

    layerGroupRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (tileRef.current) map.removeLayer(tileRef.current);
    const cfg = TILE_LAYERS[mapStyle] || TILE_LAYERS.dark;
    tileRef.current = L.tileLayer(cfg.url, {
      attribution: cfg.attribution,
      maxZoom: 18,
    }).addTo(map);
  }, [mapStyle]);

  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    [
      { r: 45000, color: '#E5484D', dash: null, fill: 0.05 },
      { r: 95000, color: '#F5A623', dash: '6 6', fill: 0.025 },
      { r: 160000, color: '#C6F135', dash: '4 8', fill: 0.015 },
    ].forEach((ring) => {
      L.circle(BASE_COORDS, {
        radius: ring.r,
        color: ring.color,
        weight: 1.2,
        opacity: 0.55,
        dashArray: ring.dash,
        fillColor: ring.color,
        fillOpacity: ring.fill,
      }).addTo(group);
    });

    L.marker(BASE_COORDS, {
      icon: L.divIcon({
        className: 'skyshield-base-marker',
        html: `<div style="display:flex;align-items:center;gap:6px;white-space:nowrap;">
          <div style="width:14px;height:14px;border-radius:9999px;background:#C6F135;border:2px solid #0B0C0E;box-shadow:0 0 14px rgba(198,241,53,0.9);"></div>
          <span style="padding:2px 7px;border-radius:9999px;background:rgba(11,12,14,0.88);border:1px solid rgba(198,241,53,0.5);color:#C6F135;font-family:JetBrains Mono,monospace;font-size:10px;font-weight:600;">COMMAND HQ</span>
        </div>`,
        iconAnchor: [7, 7],
      }),
    }).addTo(group);

    profiles.forEach((p) => {
      const coords = p.mapCoords;
      if (!coords) return;
      const isSelected = p.id === selectedId;
      const color =
        p.category === 'hostile'
          ? '#E5484D'
          : p.category === 'friendly'
          ? '#2ED47A'
          : '#56B4E9';

      L.polyline([coords, BASE_COORDS], {
        color: isSelected ? '#C6F135' : color,
        weight: isSelected ? 3 : 1.5,
        opacity: isSelected ? 0.92 : 0.42,
        dashArray: isSelected ? '8 6' : '3 6',
      }).addTo(group);

      L.circle(coords, {
        radius: isSelected ? 22000 : 12000,
        color: isSelected ? '#C6F135' : color,
        weight: 1,
        opacity: isSelected ? 0.7 : 0.35,
        fillColor: isSelected ? '#C6F135' : color,
        fillOpacity: isSelected ? 0.16 : 0.08,
      }).addTo(group);

      const marker = L.marker(coords, {
        icon: L.divIcon({
          className: 'skyshield-threat-marker',
          html: `<div style="display:flex;align-items:center;gap:6px;white-space:nowrap;cursor:pointer;">
            <div style="position:relative;width:${isSelected ? 16 : 12}px;height:${isSelected ? 16 : 12}px;">
              ${isSelected ? `<div style="position:absolute;inset:-6px;border-radius:9999px;border:2px solid #C6F135;opacity:0.75;"></div>` : ''}
              <div style="width:100%;height:100%;border-radius:9999px;background:${isSelected ? '#C6F135' : color};border:2px solid #0B0C0E;box-shadow:0 0 12px ${isSelected ? 'rgba(198,241,53,0.9)' : color};"></div>
            </div>
            <span style="padding:2px 7px;border-radius:9999px;background:rgba(14,16,20,0.9);border:1px solid ${isSelected ? 'rgba(198,241,53,0.7)' : 'rgba(255,255,255,0.16)'};color:${isSelected ? '#C6F135' : '#F4F5F7'};font-family:JetBrains Mono,monospace;font-size:10px;font-weight:${isSelected ? '700' : '500'};">
              ${p.shortName || p.sector || p.name.split(' ')[0]}
            </span>
          </div>`,
          iconAnchor: [isSelected ? 8 : 6, isSelected ? 8 : 6],
        }),
      }).addTo(group);

      marker.on('click', () => onSelectProfile?.(p.id));
    });

    const active = profiles.find((p) => p.id === selectedId);
    if (active?.mapCoords) {
      map.flyTo(active.mapCoords, Math.max(map.getZoom(), 7), { duration: 0.7 });
    }
  }, [profiles, selectedId, onSelectProfile]);

  const handleClickGoogle = () => {
    if (GOOGLE_API_KEY) {
      onRequestGoogle?.();
    } else {
      setShowKeyGuide((v) => !v);
    }
  };

  return (
    <div className={`relative w-full ${heightClass} rounded-[22px] overflow-hidden border border-white/[0.1] bg-[#0B0C0E] shadow-2xl`}>
      <div ref={containerRef} className="w-full h-full z-0" />

      <div className="absolute top-3.5 left-3.5 z-[400] flex items-center gap-2 pointer-events-none">
        <span className="px-2.5 py-1 rounded-full ops-glass-strong text-[10px] font-mono text-white flex items-center gap-1.5 border border-white/10">
          <span className="w-1.5 h-1.5 rounded-full bg-[#C6F135] animate-pulse" />
          REAL-WORLD GIS · {TILE_LAYERS[mapStyle].label.toUpperCase()}
        </span>
      </div>

      <div className="absolute top-3.5 right-3.5 z-[400] ops-glass-strong rounded-full p-1 flex items-center gap-0.5 border border-white/10">
        {[
          { id: 'dark', label: 'Dark', icon: MapIcon },
          { id: 'satellite', label: 'Satellite', icon: Globe },
          { id: 'terrain', label: 'Terrain', icon: Mountain },
        ].map((s) => {
          const Icon = s.icon;
          const active = mapStyle === s.id;
          return (
            <button
              key={s.id}
              onClick={() => {
                setMapStyle(s.id);
                setShowKeyGuide(false);
              }}
              className={`h-7 px-2.5 rounded-full text-[11px] font-medium flex items-center gap-1.5 cursor-pointer transition-all ${
                active ? 'bg-[#C6F135] text-[#0B0C0E] font-semibold' : 'text-[#B6BCC6] hover:text-white'
              }`}
            >
              <Icon className="w-3 h-3" />
              <span className="hidden sm:inline">{s.label}</span>
            </button>
          );
        })}

        <span className="w-px h-4 bg-white/15 mx-0.5" />

        <button
          onClick={handleClickGoogle}
          className="h-7 px-2.5 rounded-full text-[11px] font-medium flex items-center gap-1.5 cursor-pointer transition-all bg-white/[0.06] hover:bg-[#4285F4]/25 text-[#8AB4F8] border border-[#4285F4]/35"
        >
          <KeyRound className="w-3 h-3" />
          <span>Google Maps</span>
        </button>
      </div>

      {showKeyGuide && !GOOGLE_API_KEY && (
        <div className="absolute top-16 left-4 z-[420] w-full max-w-[360px] rounded-2xl ops-glass-strong p-4 border border-[#4285F4]/40 space-y-2.5 shadow-2xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-heading font-semibold text-white">
              Connect Google Maps API Key
            </span>
            <button
              onClick={() => setShowKeyGuide(false)}
              className="text-[11px] text-[#8C919B] hover:text-white cursor-pointer"
            >
              Close
            </button>
          </div>
          <p className="text-[11px] text-[#B6BCC6] leading-relaxed">
            Google Maps is installed using <code className="text-[#C6F135]">@vis.gl/react-google-maps</code>. Add your key to <code className="text-white">.env</code> and restart Vite:
          </p>
          <pre className="p-2.5 rounded-xl bg-[#0B0C0E] border border-white/[0.08] text-[10px] font-mono text-[#C6F135] overflow-x-auto">
            VITE_GOOGLE_MAPS_API_KEY=your_key_here
          </pre>
          <a
            href="https://mapsplatform.google.com/maps-demo-key?utm_campaign=gmp_git_agentskills_v1"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#8AB4F8] hover:underline"
          >
            <span>Get a free Maps Demo Key</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      )}

      <div className="absolute bottom-4 left-3.5 z-[400] flex flex-col gap-1.5">
        <button
          onClick={() => mapRef.current?.zoomIn()}
          title="Zoom in"
          className="w-8 h-8 rounded-xl ops-glass-strong flex items-center justify-center text-white hover:text-[#C6F135] cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={() => mapRef.current?.zoomOut()}
          title="Zoom out"
          className="w-8 h-8 rounded-xl ops-glass-strong flex items-center justify-center text-white hover:text-[#C6F135] cursor-pointer"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={() => mapRef.current?.flyTo(BASE_COORDS, 7, { duration: 0.6 })}
          title="Center on Command HQ"
          className="w-8 h-8 rounded-xl ops-glass-strong flex items-center justify-center text-white hover:text-[#C6F135] cursor-pointer"
        >
          <Crosshair className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

export function RealThreatMap({
  profiles = [],
  selectedId,
  onSelectProfile,
  heightClass = 'h-[480px]',
}) {
  const [engine, setEngine] = useState(GOOGLE_API_KEY ? 'google' : 'leaflet');

  if (engine === 'google' && GOOGLE_API_KEY) {
    return (
      <GoogleThreatMap
        apiKey={GOOGLE_API_KEY}
        mapId={GOOGLE_MAP_ID}
        profiles={profiles}
        selectedId={selectedId}
        onSelectProfile={onSelectProfile}
        onSwitchFallback={() => setEngine('leaflet')}
        heightClass={heightClass}
      />
    );
  }

  return (
    <LeafletThreatMap
      profiles={profiles}
      selectedId={selectedId}
      onSelectProfile={onSelectProfile}
      heightClass={heightClass}
      onRequestGoogle={() => setEngine('google')}
    />
  );
}
