
import React from 'react';
import { NoteSettings, NoteFont, PaperStyle, PenColor } from '../types';
import { Settings2, PenTool, Eraser, Highlighter } from 'lucide-react';

interface ToolbarProps {
  settings: NoteSettings;
  onUpdate: (settings: NoteSettings) => void;
}

const Toolbar: React.FC<ToolbarProps> = ({ settings, onUpdate }) => {
  
  const handleFontChange = (font: NoteFont) => onUpdate({ ...settings, font });
  const handlePaperChange = (paperStyle: PaperStyle) => onUpdate({ ...settings, paperStyle });
  const handleColorChange = (penColor: PenColor) => onUpdate({ ...settings, penColor, isHighlighterMode: false });
  
  return (
    <div className="fixed top-20 right-4 z-40 bg-white rounded-xl shadow-xl border border-slate-200 p-4 w-64 flex flex-col gap-4 animate-in slide-in-from-right-10">
      
      <div className="flex items-center gap-2 border-b pb-2">
        <Settings2 size={18} className="text-slate-500" />
        <h3 className="font-bold text-slate-700 text-sm">Handwriting Studio</h3>
      </div>

      {/* Pen Colors */}
      <div>
        <span className="text-xs font-semibold text-slate-500 mb-2 block">PEN COLOR</span>
        <div className="flex gap-3">
          {(Object.values(PenColor) as PenColor[]).map((color) => (
            <button
              key={color}
              onClick={() => handleColorChange(color)}
              className={`w-8 h-8 rounded-full border-2 transition-transform hover:scale-110 ${
                settings.penColor === color && !settings.isHighlighterMode ? 'border-slate-900 scale-110 ring-2 ring-slate-200' : 'border-transparent'
              }`}
              style={{ backgroundColor: color }}
              aria-label={color}
            />
          ))}
          <button 
            onClick={() => onUpdate({...settings, isHighlighterMode: !settings.isHighlighterMode})}
            className={`p-1 rounded-md border ${settings.isHighlighterMode ? 'bg-yellow-100 border-yellow-400 text-yellow-700' : 'border-transparent text-slate-400'}`}
            title="Highlighter Mode"
          >
            <Highlighter size={20} />
          </button>
        </div>
      </div>

      {/* Fonts */}
      <div>
        <span className="text-xs font-semibold text-slate-500 mb-2 block">FONT STYLE</span>
        <div className="grid grid-cols-1 gap-1 max-h-32 overflow-y-auto">
          {(Object.values(NoteFont) as NoteFont[]).map((font) => (
            <button
              key={font}
              onClick={() => handleFontChange(font)}
              className={`text-left px-2 py-1 rounded text-lg truncate transition-colors ${
                settings.font === font ? 'bg-blue-50 text-blue-700 font-bold' : 'text-slate-600 hover:bg-slate-50'
              }`}
              style={{ fontFamily: font }}
            >
              {font}
            </button>
          ))}
        </div>
      </div>

      {/* Paper Style */}
      <div>
        <span className="text-xs font-semibold text-slate-500 mb-2 block">NOTEBOOK STYLE</span>
        <div className="grid grid-cols-2 gap-2">
          {(Object.values(PaperStyle) as PaperStyle[]).map((style) => (
            <button
              key={style}
              onClick={() => handlePaperChange(style)}
              className={`px-2 py-1.5 rounded border text-xs capitalize transition-all ${
                settings.paperStyle === style ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
            >
              {style}
            </button>
          ))}
        </div>
      </div>

    </div>
  );
};

export default Toolbar;
