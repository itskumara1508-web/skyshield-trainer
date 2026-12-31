import React from 'react';
import { Plus, Trash2, Copy, Crosshair } from 'lucide-react';

/**
 * SkyShield Ops - Clean Fleet Composition Editor
 */
export function CustomFleetEditor({ contacts = [], onChangeContacts = () => {} }) {
  const handleUpdateContact = (index, field, value) => {
    const updated = [...contacts];
    updated[index] = {
      ...updated[index],
      [field]: value,
    };

    if (field === 'headingDeg' || field === 'distance' || field === 'speed') {
      const heading = field === 'headingDeg' ? parseFloat(value) : updated[index].headingDeg || 0;
      const dist = field === 'distance' ? parseFloat(value) : updated[index].distance || 200;
      const spd = field === 'speed' ? parseFloat(value) : updated[index].speed || 18;
      const rad = (heading * Math.PI) / 180;
      const x = Math.sin(rad) * dist;
      const z = Math.cos(rad) * dist;
      const alt = updated[index].altitude || 40;
      const toCenterDist = Math.sqrt(x * x + z * z) || 1;
      updated[index].position = [Number(x.toFixed(1)), alt, Number(z.toFixed(1))];
      updated[index].velocity = [
        Number(((-x / toCenterDist) * spd).toFixed(2)),
        0,
        Number(((-z / toCenterDist) * spd).toFixed(2)),
      ];
    }

    onChangeContacts(updated);
  };

  const handleAddContact = (type = 'hostile', model = 'delta_wing') => {
    const count = contacts.length + 1;
    const heading = Math.round(Math.random() * 360);
    const dist = 220;
    const rad = (heading * Math.PI) / 180;
    const x = Math.sin(rad) * dist;
    const z = Math.cos(rad) * dist;
    const spd = 18;
    const alt = 45;
    const toCenterDist = Math.sqrt(x * x + z * z) || 1;

    onChangeContacts([
      ...contacts,
      {
        id: `trk-custom-${Date.now()}-${count}`,
        callsign: `UAV-${count.toString().padStart(2, '0')}`,
        type,
        role: type === 'hostile' ? 'attacker' : 'transit',
        behavior: type === 'hostile' ? 'attack' : 'recon',
        modelType: model,
        spawnTime: count * 2,
        position: [Number(x.toFixed(1)), alt, Number(z.toFixed(1))],
        velocity: [
          Number(((-x / toCenterDist) * spd).toFixed(2)),
          0,
          Number(((-z / toCenterDist) * spd).toFixed(2)),
        ],
        speed: spd,
        altitude: alt,
        distance: dist,
        headingDeg: heading,
        radarCrossSection: model === 'delta_wing' ? 0.024 : 0.032,
        thermalSignature: 0.8,
        rfFrequency: '2.44 GHz',
      },
    ]);
  };

  const handleRemoveContact = (index) => {
    onChangeContacts(contacts.filter((_, i) => i !== index));
  };

  const handleDuplicate = (index) => {
    const target = contacts[index];
    onChangeContacts([
      ...contacts,
      {
        ...target,
        id: `trk-copy-${Date.now()}`,
        callsign: `${target.callsign}-B`,
        spawnTime: (target.spawnTime || 0) + 2.5,
        position: [(target.position?.[0] || 100) + 20, target.altitude || 40, (target.position?.[2] || 100) + 20],
      },
    ]);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2">
          <Crosshair className="w-4 h-4 text-[#C6F135]" />
          <h4 className="font-heading text-xs font-semibold text-white">
            Fleet Manifest ({contacts.length})
          </h4>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleAddContact('hostile', 'delta_wing')}
            className="h-7 px-2.5 rounded-lg bg-[#E5484D]/15 hover:bg-[#E5484D]/25 border border-[#E5484D]/35 text-[#FF6B70] text-[11px] font-medium flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3 h-3" /> Hostile
          </button>
          <button
            type="button"
            onClick={() => handleAddContact('benign', 'civilian_cargo')}
            className="h-7 px-2.5 rounded-lg bg-[#56B4E9]/15 hover:bg-[#56B4E9]/25 border border-[#56B4E9]/35 text-[#6EC2F2] text-[11px] font-medium flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3 h-3" /> Civilian
          </button>
          <button
            type="button"
            onClick={() => handleAddContact('friendly', 'tactical_male')}
            className="h-7 px-2.5 rounded-lg bg-[#2ED47A]/15 hover:bg-[#2ED47A]/25 border border-[#2ED47A]/35 text-[#2ED47A] text-[11px] font-medium flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3 h-3" /> Friendly
          </button>
        </div>
      </div>

      <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
        {contacts.map((contact, index) => {
          const type = (contact.type || contact.threatCategory || 'hostile').toLowerCase();
          const dotColor = type === 'hostile' ? '#E5484D' : type === 'friendly' ? '#2ED47A' : '#56B4E9';

          return (
            <div
              key={contact.id || index}
              className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/[0.08] hover:border-white/[0.16] transition-colors space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-white/[0.06]">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: dotColor }} />
                  <input
                    type="text"
                    value={contact.callsign}
                    onChange={(e) => handleUpdateContact(index, 'callsign', e.target.value.toUpperCase())}
                    className="font-mono text-xs font-semibold text-white bg-transparent border-b border-white/15 focus:border-[#C6F135] focus:outline-none px-1 py-0.5 w-28 uppercase"
                  />
                </div>

                <div className="flex items-center gap-1.5">
                  <select
                    value={type}
                    onChange={(e) => handleUpdateContact(index, 'type', e.target.value)}
                    className="bg-[#0E1014] border border-white/[0.1] rounded-lg px-2 py-1 text-[11px] font-medium outline-none"
                    style={{ color: dotColor }}
                  >
                    <option value="hostile">Hostile</option>
                    <option value="benign">Civilian</option>
                    <option value="friendly">Friendly</option>
                  </select>

                  <select
                    value={contact.modelType || 'delta_wing'}
                    onChange={(e) => handleUpdateContact(index, 'modelType', e.target.value)}
                    className="bg-[#0E1014] border border-white/[0.1] rounded-lg px-2 py-1 text-[11px] text-[#D8DCE3] outline-none"
                  >
                    <option value="delta_wing">Delta-Wing</option>
                    <option value="fpv_kamikaze">FPV Racer</option>
                    <option value="heavy_hexacopter">Hexacopter</option>
                    <option value="recon_quad">Quadcopter</option>
                    <option value="tactical_male">MALE Recon</option>
                    <option value="tethered_sentry">Sentry Mast</option>
                    <option value="civilian_cargo">Cargo UAV</option>
                    <option value="swarm_decoy">Decoy</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => handleDuplicate(index)}
                    className="w-7 h-7 rounded-lg bg-white/[0.04] hover:bg-white/[0.1] border border-white/[0.08] text-[#8C919B] hover:text-white flex items-center justify-center cursor-pointer"
                    title="Duplicate"
                  >
                    <Copy className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemoveContact(index)}
                    className="w-7 h-7 rounded-lg bg-[#E5484D]/10 hover:bg-[#E5484D]/25 border border-[#E5484D]/25 text-[#FF6B70] flex items-center justify-center cursor-pointer"
                    title="Remove"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-[10px] font-mono">
                {[
                  { label: 'Bearing (°)', field: 'headingDeg', val: contact.headingDeg ?? 45, min: 0, max: 359 },
                  { label: 'Range (m)', field: 'distance', val: contact.distance ?? Math.round(Math.hypot(contact.position?.[0] || 150, contact.position?.[2] || 150)), min: 100, max: 350 },
                  { label: 'Altitude (m)', field: 'altitude', val: contact.altitude ?? 45, min: 15, max: 150 },
                  { label: 'Speed (m/s)', field: 'speed', val: contact.speed ?? 18, min: 8, max: 30 },
                ].map((f) => (
                  <div key={f.field}>
                    <label className="text-[#6D727D] block mb-1">{f.label}</label>
                    <input
                      type="number"
                      min={f.min}
                      max={f.max}
                      value={f.val}
                      onChange={(e) => handleUpdateContact(index, f.field, f.field === 'altitude' || f.field === 'speed' ? parseFloat(e.target.value) : e.target.value)}
                      className="w-full bg-[#0E1014] border border-white/[0.08] focus:border-[#C6F135]/50 rounded-lg px-2 py-1 text-white outline-none tabular-nums"
                    />
                  </div>
                ))}
              </div>
            </div>
          );
        })}

        {contacts.length === 0 && (
          <div className="p-8 text-center border border-dashed border-white/[0.1] rounded-2xl text-[#6D727D] text-xs">
            No drones added yet. Use the + Hostile / + Civilian / + Friendly buttons above.
          </div>
        )}
      </div>
    </div>
  );
}
