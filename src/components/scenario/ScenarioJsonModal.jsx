import React, { useState } from 'react';
import { X, Copy, Check, Download, Upload, AlertCircle, FileCode } from 'lucide-react';

export function ScenarioJsonModal({ scenario, onImportScenario, onClose }) {
  const [activeTab, setActiveTab] = useState('export');
  const [jsonInput, setJsonInput] = useState('');
  const [importError, setImportError] = useState(null);
  const [copied, setCopied] = useState(false);

  const scenarioJsonString = JSON.stringify(scenario, null, 2);

  const handleCopy = () => {
    navigator.clipboard.writeText(scenarioJsonString);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([scenarioJsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `skyshield-scenario-${scenario.seed || 'custom'}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportSubmit = (e) => {
    e.preventDefault();
    setImportError(null);
    try {
      const parsed = JSON.parse(jsonInput);
      if (!parsed.name && !parsed.id) throw new Error('Missing scenario name or id.');
      if (!parsed.contacts && !parsed.threats) throw new Error('Scenario must contain contacts or threats array.');
      onImportScenario({
        ...parsed,
        id: parsed.id || `scn-imported-${Date.now()}`,
        seed: parsed.seed || `IMPORT-${Math.floor(1000 + Math.random() * 9000)}`,
        environment: parsed.environment || { timeOfDay: 'day', weather: 'clear', terrain: 'urban' },
        sensorState: parsed.sensorState || { mode: 'full', radarHealth: 1.0, eoirHealth: 1.0, jammerActive: false },
        contacts: parsed.contacts || parsed.threats || [],
      });
      onClose();
    } catch (err) {
      setImportError(err.message);
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => setJsonInput(event.target?.result || '');
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="ops-glass-strong rounded-[24px] w-full max-w-2xl max-h-[88vh] flex flex-col overflow-hidden border border-white/15">
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.08]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-[#C6F135]/15 border border-[#C6F135]/35 flex items-center justify-center text-[#C6F135]">
              <FileCode className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] font-mono text-[#8C919B] uppercase block">Interoperability</span>
              <h3 className="font-heading text-sm font-semibold text-white">Scenario JSON Exchange</h3>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center bg-white/[0.04] border border-white/[0.08] rounded-xl p-0.5 text-xs">
              {['export', 'import'].map((t) => (
                <button
                  key={t}
                  onClick={() => setActiveTab(t)}
                  className={`px-3 py-1 rounded-lg capitalize cursor-pointer ${
                    activeTab === t ? 'bg-[#F4F5F7] text-[#0B0C0E] font-semibold' : 'text-[#8C919B] hover:text-white'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
            <button onClick={onClose} className="w-8 h-8 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-[#D8DCE3] flex items-center justify-center cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-6 overflow-y-auto flex-1 font-mono text-xs">
          {activeTab === 'export' ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[#8C919B]">JSON Payload</span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCopy}
                    className="h-8 px-3 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.1] text-white flex items-center gap-1.5 cursor-pointer"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-[#2ED47A]" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                  </button>
                  <button
                    onClick={handleDownload}
                    className="h-8 px-3 rounded-xl ops-lime-btn flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </button>
                </div>
              </div>
              <textarea
                readOnly
                value={scenarioJsonString}
                className="w-full h-72 bg-[#0B0C0E] border border-white/[0.08] rounded-xl p-3 text-[11px] text-[#D8DCE3] resize-none outline-none"
              />
            </div>
          ) : (
            <form onSubmit={handleImportSubmit} className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[#8C919B]">Paste JSON or upload file</span>
                <label className="h-8 px-3 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.1] text-white flex items-center gap-1.5 cursor-pointer">
                  <Upload className="w-3.5 h-3.5 text-[#C6F135]" />
                  <span>Upload .json</span>
                  <input type="file" accept=".json" onChange={handleFileUpload} className="hidden" />
                </label>
              </div>
              {importError && (
                <div className="p-3 rounded-xl bg-[#E5484D]/15 border border-[#E5484D]/35 text-[#FF6B70] flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{importError}</span>
                </div>
              )}
              <textarea
                placeholder='{ "name": "...", "contacts": [...] }'
                value={jsonInput}
                onChange={(e) => setJsonInput(e.target.value)}
                className="w-full h-64 bg-[#0B0C0E] border border-white/[0.08] focus:border-[#C6F135]/50 rounded-xl p-3 text-[11px] text-white resize-none outline-none"
                required
              />
              <button type="submit" className="w-full h-10 rounded-xl ops-lime-btn text-xs cursor-pointer">
                Validate &amp; Load Scenario
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
