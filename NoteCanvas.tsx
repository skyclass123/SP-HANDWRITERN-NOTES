
import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { NoteSettings, NoteContent, NotebookTheme } from '../types';
import { PAPER_STYLES, PEN_COLOR_CLASSES, FONT_FAMILY_MAP } from '../constants';

interface NoteCanvasProps {
  content: NoteContent;
  settings: NoteSettings;
}

const NoteCanvas: React.FC<NoteCanvasProps> = ({ content, settings }) => {
  
  const containerStyle = {
    ...PAPER_STYLES[settings.paperStyle],
    fontFamily: FONT_FAMILY_MAP[settings.font],
  };

  const proseClass = `prose max-w-none ${PEN_COLOR_CLASSES[settings.penColor]} prose-headings:${PEN_COLOR_CLASSES[settings.penColor]} prose-strong:${PEN_COLOR_CLASSES[settings.penColor]}`;

  return (
    <div className="flex-1 min-h-[calc(100vh-160px)] p-4 sm:p-8 overflow-y-auto bg-slate-100 flex justify-center">
      <div 
        className={`w-full max-w-4xl min-h-[800px] shadow-2xl rounded-sm relative transition-all duration-300`}
        style={containerStyle}
      >
        {/* Margin Line for Ruled Paper */}
        {settings.paperStyle === NotebookTheme.RULED && (
          <div className="absolute top-0 bottom-0 left-12 w-px bg-red-300/50 z-0 pointer-events-none"></div>
        )}

        <div className={`relative z-10 p-8 pl-16 ${settings.isHighlighterMode ? 'selection:bg-yellow-200' : ''}`}>
           
           {/* Render Content */}
           <ReactMarkdown 
              remarkPlugins={[remarkGfm]}
              className={`${proseClass} prose-xl leading-relaxed`}
              components={{
                h1: ({node, ...props}) => <h1 className="text-4xl font-bold border-b-2 border-slate-300 pb-2 mb-6 mt-2" {...props} />,
                h2: ({node, ...props}) => <h2 className="text-2xl font-bold mt-8 mb-4 uppercase tracking-wider opacity-80" {...props} />,
                h3: ({node, ...props}) => <h3 className="text-xl font-bold mt-6 mb-3 underline decoration-wavy decoration-slate-300" {...props} />,
                ul: ({node, ...props}) => <ul className="list-disc pl-6 space-y-2 my-4" {...props} />,
                li: ({node, ...props}) => <li className="pl-2" {...props} />,
                strong: ({node, ...props}) => <strong className="font-black" {...props} />,
                blockquote: ({node, ...props}) => (
                    <blockquote className="border-l-4 border-blue-400 pl-4 my-4 italic bg-blue-50/30 py-2 rounded-r" {...props} />
                ),
                table: ({node, ...props}) => (
                  <div className="overflow-x-auto my-6">
                    <table className="min-w-full border border-slate-400" {...props} />
                  </div>
                ),
                th: ({node, ...props}) => <th className="border border-slate-400 px-4 py-2 bg-slate-200/50 font-bold text-left" {...props} />,
                td: ({node, ...props}) => <td className="border border-slate-400 px-4 py-2" {...props} />,
                code: ({node, className, children, ...props}) => {
                    return (
                        <code className="bg-slate-200/40 px-1 py-0.5 rounded text-sm font-mono not-italic" {...props}>
                            {children}
                        </code>
                    )
                }
              }}
           >
             {content.rawMarkdown}
           </ReactMarkdown>

        </div>
      </div>
    </div>
  );
};

export default NoteCanvas;
