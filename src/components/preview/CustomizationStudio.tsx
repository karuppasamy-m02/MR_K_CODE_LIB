// =========================================================================
// Customization Studio Interface
// Modify primary/secondary colors, background, fonts, radii, button styles,
// and export customized project ZIP archives with real-time preview sync
// =========================================================================

import React, { useState } from 'react';
import {
  Palette,
  Type,
  Layout,
  Sliders,
  RotateCcw,
  Download,
  Check,
  Sparkles,
} from 'lucide-react';
import { downloadProjectAsZip } from '../../utils/zipExporter';

interface CustomizationStudioProps {
  project: any;
  onValuesChange: (values: Record<string, string>) => void;
}

export const CustomizationStudio: React.FC<CustomizationStudioProps> = ({
  project,
  onValuesChange,
}) => {
  const schema = project.customizationSchema || {
    supportedModifications: [
      { key: 'primaryColor', label: 'Primary Accent Color', type: 'color', defaultValue: '#6366F1' },
      { key: 'secondaryColor', label: 'Secondary Color', type: 'color', defaultValue: '#8B5CF6' },
      { key: 'backgroundColor', label: 'Background Color', type: 'color', defaultValue: '#0A0D14' },
      { key: 'textColor', label: 'Main Text Color', type: 'color', defaultValue: '#F8FAFC' },
      { key: 'fontFamily', label: 'Font Family', type: 'select', options: ['Inter', 'Roboto', 'System UI', 'Poppins'], defaultValue: 'System UI' },
      { key: 'borderRadius', label: 'Border Radius (px)', type: 'range', min: 0, max: 24, defaultValue: 12 },
    ],
  };

  const initialValues: Record<string, any> = {};
  schema.supportedModifications.forEach((mod: any) => {
    initialValues[mod.key] = mod.defaultValue;
  });

  const [values, setValues] = useState<Record<string, any>>(initialValues);
  const [isExporting, setIsExporting] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleFieldChange = (key: string, val: any) => {
    const updated = { ...values, [key]: val };
    setValues(updated);
    onValuesChange(updated);
  };

  const handleReset = () => {
    setValues(initialValues);
    onValuesChange(initialValues);
  };

  const handleExportZip = async () => {
    setIsExporting(true);
    // Export with customized CSS variables applied
    const customizedFiles = project.files.map((f: any) => {
      if (f.path === 'styles.css' || f.name === 'styles.css') {
        const overrides = Object.entries(values)
          .map(([k, v]) => `  --${k.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase())}: ${v};`)
          .join('\n');
        return {
          ...f,
          content: `/* Customized via MR K Customization Studio */\n:root {\n${overrides}\n}\n\n` + f.content,
        };
      }
      return f;
    });

    await downloadProjectAsZip(project.title + ' Customized', customizedFiles);
    setIsExporting(false);
  };

  return (
    <div className="bg-[#111520] border border-[#232936] rounded-xl p-5 space-y-6">
      <div className="flex items-center justify-between pb-3 border-b border-[#232936]">
        <div>
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <Sliders className="w-4 h-4 text-indigo-400" />
            <span>Customization Studio</span>
          </h3>
          <p className="text-[11px] text-slate-400">Modify properties in real-time and export your customized project.</p>
        </div>

        <button
          onClick={handleReset}
          className="text-xs text-slate-400 hover:text-white flex items-center gap-1 font-mono cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reset
        </button>
      </div>

      {/* Control Fields */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {schema.supportedModifications.map((mod: any) => (
          <div key={mod.key} className="space-y-1.5">
            <label className="block text-[11px] font-mono text-slate-300">
              {mod.label}
            </label>

            {mod.type === 'color' && (
              <div className="flex items-center gap-2 bg-[#0A0D14] p-1.5 rounded-lg border border-[#232936]">
                <input
                  type="color"
                  value={values[mod.key] || mod.defaultValue}
                  onChange={(e) => handleFieldChange(mod.key, e.target.value)}
                  className="w-7 h-7 rounded border-none bg-transparent cursor-pointer"
                />
                <span className="text-xs font-mono text-slate-200 uppercase">
                  {values[mod.key] || mod.defaultValue}
                </span>
              </div>
            )}

            {mod.type === 'select' && (
              <select
                value={values[mod.key] || mod.defaultValue}
                onChange={(e) => handleFieldChange(mod.key, e.target.value)}
                className="w-full bg-[#0A0D14] border border-[#232936] text-xs text-slate-200 rounded-lg px-3 py-2 outline-none font-mono"
              >
                {mod.options.map((opt: string) => (
                  <option key={opt} value={opt} className="bg-[#111520]">
                    {opt}
                  </option>
                ))}
              </select>
            )}

            {mod.type === 'range' && (
              <div className="flex items-center gap-3 bg-[#0A0D14] px-3 py-1.5 rounded-lg border border-[#232936]">
                <input
                  type="range"
                  min={mod.min || 0}
                  max={mod.max || 30}
                  value={parseInt(values[mod.key]) || mod.defaultValue}
                  onChange={(e) => handleFieldChange(mod.key, `${e.target.value}px`)}
                  className="flex-1 accent-indigo-500 cursor-pointer"
                />
                <span className="text-xs font-mono text-slate-300 w-10 text-right">
                  {values[mod.key] || `${mod.defaultValue}px`}
                </span>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Export Action */}
      <div className="pt-3 border-t border-[#232936] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <span className="text-[11px] font-mono text-emerald-400 flex items-center gap-1">
          <Sparkles className="w-3.5 h-3.5" /> Real-time preview synchronized
        </span>

        <button
          onClick={handleExportZip}
          disabled={isExporting}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-lg text-xs font-medium flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg shadow-indigo-600/30"
        >
          <Download className="w-3.5 h-3.5" />
          {isExporting ? 'Packaging ZIP...' : 'Export Customized Project (ZIP)'}
        </button>
      </div>
    </div>
  );
};
