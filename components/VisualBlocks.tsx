
import React from 'react';
import { NoteBlockType, TableData, FlashcardData, MindMapData } from '../types';
import { ArrowRight, Circle, Square, Layers, Zap, Info } from 'lucide-react';

interface VisualBlockProps {
  type: NoteBlockType;
  content: any;
  fontFamily: string;
  color: string;
}

export const VisualBlock: React.FC<VisualBlockProps> = ({ type, content, fontFamily, color }) => {
  const style = { fontFamily, color };

  switch (type) {
    case NoteBlockType.IMAGE:
      return (
        <div className="relative p-4 max-w-lg mx-auto my-6 transform -rotate-1 group">
          {/* Hand-drawn "tape" */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-6 bg-yellow-200/50 rotate-3 z-10"></div>
          <div className="bg-white p-2 shadow-xl border border-slate-200">
             <img src={content} alt="Visual Note" className="w-full h-auto grayscale-[0.2] contrast-125" />
          </div>
        </div>
      );

    case NoteBlockType.FLASHCARD:
      const card = content as FlashcardData;
      return (
        <div className="my-6 max-w-md mx-auto bg-white border-2 border-slate-800 shadow-[8px_8px_0px_rgba(30,41,59,1)] p-6 transform hover:-translate-y-1 transition-transform cursor-pointer">
           <div className="text-[10px] uppercase tracking-widest font-bold text-blue-600 mb-2 flex items-center gap-1">
             <Zap size={10} /> Revision Card
           </div>
           <div className="text-xl font-bold mb-4 border-b-2 border-slate-100 pb-2">{card.term || "Term"}</div>
           <div className="text-sm italic opacity-80">{card.definition || "Definition..."}</div>
        </div>
      );

    case NoteBlockType.FLOWCHART:
      const steps = Array.isArray(content) ? content : (content.steps || []);
      return (
        <div className="flex flex-col items-center gap-4 my-8 ml-8">
           {steps.map((step: any, i: number) => (
             <React.Fragment key={i}>
                <div className="px-6 py-3 border-2 border-slate-800 rounded-lg shadow-md bg-white min-w-[150px] text-center relative">
                   <span className="absolute -top-3 -left-3 w-6 h-6 rounded-full bg-slate-800 text-white text-[10px] flex items-center justify-center">{i+1}</span>
                   {typeof step === 'string' ? step : (step.label || step.text)}
                </div>
                {i < steps.length - 1 && <ArrowRight className="rotate-90 text-slate-400" size={24} />}
             </React.Fragment>
           ))}
        </div>
      );

    case NoteBlockType.MIND_MAP:
      const map = content as MindMapData;
      return (
        <div className="my-10 flex flex-col items-center">
            <div className="px-8 py-4 border-2 border-blue-600 rounded-full bg-blue-50/50 shadow-lg text-xl font-bold mb-8">
               {map.center || "Concept"}
            </div>
            <div className="grid grid-cols-2 gap-8 w-full max-w-2xl">
                {(map.branches || []).map((branch, i) => (
                    <div key={i} className={`p-4 border-l-2 border-slate-300 relative ${i % 2 === 0 ? 'text-right' : 'text-left'}`}>
                        <div className="font-bold text-slate-800 mb-2">{branch.label}</div>
                        <ul className="text-sm space-y-1 opacity-70">
                            {branch.items.map((item, j) => <li key={j}>{item}</li>)}
                        </ul>
                    </div>
                ))}
            </div>
        </div>
      );

    case NoteBlockType.DRAWING:
      return (
        <div className="my-6 border border-slate-100 bg-slate-50/30 rounded p-4 flex justify-center">
             <div dangerouslySetInnerHTML={{ __html: content }} className="max-w-full overflow-hidden" />
        </div>
      );

    case NoteBlockType.DEFINITION:
      return (
        <div className="my-4 p-4 bg-blue-50/50 border-l-4 border-blue-500 rounded-r-lg flex gap-3">
            <Info className="text-blue-500 flex-shrink-0" size={18} />
            <div>
              <div className="text-[10px] font-bold text-blue-600 uppercase mb-1">Definition</div>
              <div className="text-sm leading-relaxed">{content}</div>
            </div>
        </div>
      );

    default:
      return (
        <div className="p-4 border border-dashed border-slate-300 rounded bg-slate-50 text-xs text-slate-400 font-mono text-center">
            [Visual] {type} Content Rendering...
        </div>
      );
  }
};
