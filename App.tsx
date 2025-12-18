
import React, { useState, useRef, useEffect } from 'react';
import { useLiveAPI } from './hooks/useLiveAPI';
import { NoteBlock, NoteBlockType, FontStyle, PenColor, HighlighterColor, NotebookState, Page, NotebookTheme, PenSize } from './types';
import { FONT_FAMILY_MAP, PEN_COLOR_MAP, HIGHLIGHTER_COLOR_MAP, PAPER_STYLES, PEN_SIZE_MAP } from './constants';
import Sidebar from './components/Sidebar';
import { VisualBlock } from './components/VisualBlocks';
import DrawingCanvas from './components/DrawingCanvas';
import { Mic, MicOff, Eraser, PenTool, X, Pencil, Loader2, StickyNote, Save, Download, GripVertical, Type, FilePlus, Sparkles, Layout, Lock, ShieldCheck, Menu, Eye, EyeOff, Clock, Flame, Circle, AlertCircle } from 'lucide-react';

declare global {
  interface Window {
    fabric: any;
    html2pdf: any;
    html2canvas: any;
  }
}

const DraggableBlockWrapper = ({ id, onClick, isEraserMode, isLocked, children }: any) => {
    return (
        <div 
            onClick={onClick}
            className={`relative group transition-opacity mb-4 ${isEraserMode ? 'cursor-pointer hover:opacity-25 hover:bg-red-100/30 rounded' : ''}`} 
        >
          {!isLocked && (
              <div className="absolute -left-8 top-1 opacity-0 group-hover:opacity-30 p-1 z-20 print:hidden cursor-grab">
                  <GripVertical size={16} />
              </div>
          )}
          {children}
        </div>
    );
};

const Editable = React.memo(({ tagName: Tag = 'div', content, onSave, className, disabled, placeholder }: any) => {
    const handleBlur = (e: React.FocusEvent<HTMLElement>) => {
        const newText = e.currentTarget.innerText;
        if (newText !== content) onSave(newText);
    };
    return (
        <Tag
            className={`${className || ''} ${!disabled ? 'focus:outline-none focus:ring-1 focus:ring-blue-300/50 rounded empty:before:content-[attr(data-placeholder)] empty:before:text-slate-400' : ''}`}
            contentEditable={!disabled}
            suppressContentEditableWarning
            onBlur={handleBlur}
            data-placeholder={placeholder}
        >
          {content}
        </Tag>
    );
});

const DigitalRecorder = ({ isConnected, isMicOn, onToggleMic, analyser }: any) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    useEffect(() => {
        if (!analyser || !canvasRef.current || !isConnected) return;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d')!;
        let animationId: number;
        const draw = () => {
            animationId = requestAnimationFrame(draw);
            const dataArray = new Uint8Array(analyser.frequencyBinCount);
            analyser.getByteFrequencyData(dataArray);
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            const bars = 16; const barWidth = canvas.width / bars;
            for (let i = 0; i < bars; i++) {
                const height = (dataArray[i * 8] / 255) * canvas.height;
                ctx.fillStyle = '#3b82f6';
                ctx.fillRect(i * barWidth, canvas.height - height, barWidth - 1, height);
            }
        };
        draw();
        return () => cancelAnimationFrame(animationId);
    }, [analyser, isConnected]);
    return (
        <div className="flex items-center gap-2 bg-slate-800/50 p-1 rounded-lg border border-slate-700">
            <canvas ref={canvasRef} width={64} height={24} className="rounded" />
            <button onClick={onToggleMic} className={`p-1.5 rounded ${!isMicOn ? 'text-red-400' : 'text-green-400'}`}>{isMicOn ? <Mic size={14} /> : <MicOff size={14}/>}</button>
        </div>
    );
};

const App = () => {
  const [notebook, setNotebook] = useState<NotebookState>(() => {
    try {
      const saved = localStorage.getItem('handnote_data_v2');
      return saved ? JSON.parse(saved) : {
        pages: [{ id: 'page-1', subject: 'General', chapter: 'Notes', title: 'Welcome Note', blocks: [], theme: NotebookTheme.RULED, isLocked: false, isBookmarked: false, createdAt: Date.now(), timeSpent: 0, masteryScore: 0 }],
        activePageId: 'page-1', lastEdited: Date.now(), focusMode: false, totalStudyTime: 0
      };
    } catch { return { pages: [], activePageId: '', lastEdited: Date.now(), focusMode: false, totalStudyTime: 0 }; }
  });

  const [currentStyle, setCurrentStyle] = useState({ 
      font: FontStyle.TOPPERS, color: PenColor.BLUE, highlight: HighlighterColor.NONE, size: PenSize.MEDIUM 
  });
  
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isEraserMode, setIsEraserMode] = useState(false);
  const [isCommandOpen, setIsCommandOpen] = useState(false);
  const [isDrawingOpen, setIsDrawingOpen] = useState(false);
  const [commandInput, setCommandInput] = useState('');
  const [isConnecting, setIsConnecting] = useState(false);
  const [isAppLocked, setIsAppLocked] = useState(!!notebook.securityPin);
  const [pinInput, setPinInput] = useState('');

  const activePage = notebook.pages.find(p => p.id === notebook.activePageId) || notebook.pages[0];
  const isPageLocked = activePage?.isLocked;

  useEffect(() => {
      localStorage.setItem('handnote_data_v2', JSON.stringify(notebook));
  }, [notebook]);

  const handleAddPage = (subject: string = 'General', chapter: string = 'Notes') => {
      const newPage: Page = {
          id: Math.random().toString(36).substring(7),
          subject, chapter, title: `New Concept`, blocks: [], theme: activePage?.theme || NotebookTheme.RULED,
          isLocked: false, isBookmarked: false, createdAt: Date.now(), timeSpent: 0, masteryScore: 0, revisionCount: 0, lastRevision: Date.now()
      };
      setNotebook(prev => ({ ...prev, pages: [...prev.pages, newPage], activePageId: newPage.id }));
  };

  const handleAddBlock = (type: NoteBlockType, content: any) => {
    if (isPageLocked) return;
    setNotebook(prev => {
        const newBlock = {
            id: Math.random().toString(36).substring(7),
            type, content, font: currentStyle.font, color: currentStyle.color, highlight: currentStyle.highlight, size: currentStyle.size, timestamp: Date.now()
        };
        return { ...prev, pages: prev.pages.map(p => p.id === prev.activePageId ? { ...p, blocks: [...p.blocks, newBlock] } : p) };
    });
  };

  const { connect, disconnect, isConnected, sendText, volume, isMicOn, toggleMic, analyserNode, error } = useLiveAPI({
    onAddBlock: handleAddBlock,
    onUpdateStyle: (style) => setCurrentStyle(prev => ({ ...prev, ...style })),
    onSetMetadata: (subject, chapter) => {
        setNotebook(prev => ({ ...prev, pages: prev.pages.map(p => p.id === prev.activePageId ? { ...p, subject, chapter } : p) }));
    }
  });

  if (isAppLocked && notebook.securityPin) {
      return (
          <div className="h-screen w-screen bg-slate-950 flex items-center justify-center text-white">
              <div className="bg-slate-900 p-8 rounded-2xl border border-slate-800 text-center">
                  <ShieldCheck size={48} className="mx-auto text-blue-500 mb-4" />
                  <h2 className="text-2xl font-bold mb-6">Security Required</h2>
                  <input 
                    type="password" value={pinInput} onChange={(e) => setPinInput(e.target.value)}
                    className="w-full bg-black border border-slate-700 rounded-lg px-4 py-3 text-center text-2xl tracking-[1em] mb-4"
                    maxLength={4}
                  />
                  <button onClick={() => pinInput === notebook.securityPin ? setIsAppLocked(false) : alert("Wrong PIN")} className="w-full bg-blue-600 py-3 rounded-lg font-bold">Unlock</button>
              </div>
          </div>
      );
  }

  return (
    <div className={`h-screen flex flex-col bg-slate-100 font-sans ${isEraserMode ? 'cursor-crosshair' : ''} overflow-hidden`}>
      {!notebook.focusMode && (
          <header className="h-14 bg-slate-900 text-white flex items-center justify-between px-4 shadow-lg flex-shrink-0 border-b border-slate-800">
            <div className="flex items-center gap-4">
               <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 hover:bg-slate-800 rounded-lg text-slate-400">
                  <Menu size={20} />
               </button>
               <div className="flex items-center gap-3">
                 <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center font-bold text-sm">SP</div>
                 <span className="text-sm font-bold tracking-wide">HandNote Elite</span>
               </div>
            </div>

            <div className="flex items-center gap-4">
                {isConnected && <DigitalRecorder isConnected={isConnected} isMicOn={isMicOn} onToggleMic={toggleMic} analyser={analyserNode} />}
                <div className="hidden md:flex items-center bg-slate-800 p-1 rounded-full gap-1 border border-slate-700">
                   {Object.values(PenColor).map(c => (
                       <button key={c} onClick={() => setCurrentStyle(p => ({ ...p, color: c }))} className={`w-4 h-4 rounded-full border ${currentStyle.color === c ? 'scale-125 border-white' : 'border-transparent opacity-40'}`} style={{ backgroundColor: PEN_COLOR_MAP[c] }} />
                   ))}
                   <div className="w-px h-3 bg-slate-600 mx-1"></div>
                   <button onClick={() => setIsEraserMode(!isEraserMode)} className={`p-1.5 rounded-full ${isEraserMode ? 'bg-red-500' : 'text-slate-400'}`}><Eraser size={14} /></button>
                </div>
                <button onClick={isConnected ? disconnect : connect} className={`px-4 py-1.5 rounded-full text-xs font-bold ${isConnected ? 'bg-red-500/10 text-red-400 border border-red-500/50' : 'bg-blue-600 text-white'}`}>
                 {isConnected ? 'DISCONNECT' : 'START AI'}
               </button>
               <button onClick={() => localStorage.setItem('handnote_data_v2', JSON.stringify(notebook))} className="p-2 text-slate-400 hover:text-white"><Save size={18} /></button>
            </div>
          </header>
      )}
      
      <div className="flex-1 flex overflow-hidden">
        {!notebook.focusMode && (
            <Sidebar 
              isOpen={isSidebarOpen} notebook={notebook} onPageSelect={(id) => setNotebook(prev => ({ ...prev, activePageId: id }))}
              onAddPage={handleAddPage} onDeletePage={(id) => setNotebook(prev => ({ ...prev, pages: prev.pages.filter(p => p.id !== id) }))}
              onToggleLock={(id) => setNotebook(p => ({ ...p, pages: p.pages.map(pg => pg.id === id ? { ...pg, isLocked: !pg.isLocked } : pg) }))}
              onToggleBookmark={(id) => setNotebook(p => ({ ...p, pages: p.pages.map(pg => pg.id === id ? { ...pg, isBookmarked: !pg.isBookmarked } : pg) }))}
              onUpdatePageTitle={(id, title) => setNotebook(p => ({ ...p, pages: p.pages.map(pg => pg.id === id ? { ...pg, title } : pg) }))}
            />
        )}

        <main className="flex-1 relative flex flex-col bg-slate-200/80 overflow-hidden">
             <DrawingCanvas 
                isOpen={isDrawingOpen} onClose={() => setIsDrawingOpen(false)}
                onSave={(svg) => handleAddBlock(NoteBlockType.DRAWING, svg)}
                initialColor={currentStyle.color} initialSize={currentStyle.size}
                onStyleChange={(color, size) => setCurrentStyle(prev => ({ ...prev, color, size }))}
             />

             <div className="h-12 bg-white border-b border-slate-200 flex items-center justify-between px-4 z-20">
                 <div className="flex items-center gap-3">
                     <h3 className="font-bold text-slate-800 text-sm">{activePage?.title}</h3>
                     <div className="h-6 w-px bg-slate-300"></div>
                     <select value={currentStyle.font} onChange={(e) => setCurrentStyle(p => ({ ...p, font: e.target.value as FontStyle }))} className="text-xs bg-slate-50 border rounded px-2 py-1">
                         {Object.values(FontStyle).map(f => <option key={f} value={f}>{f.replace('SP-', '')}</option>)}
                     </select>
                     <div className="flex items-center gap-1 bg-slate-100 rounded p-1">
                         {[PenSize.SMALL, PenSize.MEDIUM, PenSize.LARGE].map(s => (
                             <button key={s} onClick={() => setCurrentStyle(p => ({...p, size: s}))} className={`p-1 rounded ${currentStyle.size === s ? 'bg-white shadow text-slate-800' : 'text-slate-400'}`}><Circle size={s === PenSize.SMALL ? 8 : s === PenSize.MEDIUM ? 12 : 16} fill="currentColor" /></button>
                         ))}
                     </div>
                 </div>
                 
                 <div className="flex items-center gap-2">
                     <button onClick={() => setIsDrawingOpen(true)} className="flex items-center gap-2 bg-slate-900 text-white px-4 py-1.5 rounded-lg text-xs font-bold hover:bg-slate-800 transition-all shadow-md">
                         <PenTool size={14} /> Sketch & Diagram
                     </button>
                     <button onClick={() => setIsCommandOpen(!isCommandOpen)} className="p-1.5 hover:bg-slate-100 rounded text-blue-600"><Sparkles size={18} /></button>
                     <button onClick={() => setNotebook(p => ({ ...p, focusMode: !p.focusMode }))} className="p-1.5 rounded hover:bg-slate-100 text-slate-500">{notebook.focusMode ? <EyeOff size={18} /> : <Eye size={18} />}</button>
                 </div>
             </div>

             {isCommandOpen && (
                <div className="absolute top-14 left-1/2 -translate-x-1/2 z-50 w-full max-w-2xl px-4 animate-in slide-in-from-top-4">
                    <div className="bg-white p-2 rounded-xl shadow-2xl border flex gap-2">
                        <input value={commandInput} onChange={e => setCommandInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && (sendText(commandInput), setCommandInput(''), setIsCommandOpen(false))} placeholder="Ask AI to summarize, explain, or create a quiz..." className="flex-1 bg-slate-50 px-4 py-2 rounded-lg outline-none" autoFocus />
                        <button onClick={() => (sendText(commandInput), setCommandInput(''), setIsCommandOpen(false))} className="bg-blue-600 text-white px-6 rounded-lg font-bold">Go</button>
                    </div>
                </div>
             )}

             <div className="flex-1 overflow-y-auto p-4 md:p-8 flex justify-center">
                 <div 
                   id="note-canvas" className="w-full max-w-4xl min-h-[900px] shadow-2xl rounded px-12 py-16 relative"
                   style={{ ...PAPER_STYLES[activePage?.theme || NotebookTheme.RULED] }}
                 >
                     <div className="absolute top-0 bottom-0 left-16 w-0.5 bg-red-400/20 pointer-events-none"></div>
                     <div className="space-y-6 relative z-10">
                        <div className="mb-12 border-b-2 border-slate-100 pb-4">
                             <h1 className="text-4xl font-bold text-slate-800" style={{ fontFamily: FONT_FAMILY_MAP[FontStyle.EXAM] }}>{activePage?.title}</h1>
                             <div className="flex gap-4 mt-2 text-xs text-slate-400 font-mono">
                                 <span>{new Date(activePage?.createdAt || Date.now()).toDateString()}</span>
                                 <span>Topic: {activePage?.subject}</span>
                             </div>
                        </div>

                        {activePage?.blocks.map(block => (
                             <DraggableBlockWrapper key={block.id} isEraserMode={isEraserMode} onClick={() => isEraserMode && !activePage.isLocked && setNotebook(p => ({...p, pages: p.pages.map(pg => pg.id === activePage.id ? {...pg, blocks: pg.blocks.filter(b => b.id !== block.id)} : pg)}))}>
                                 <div 
                                    style={{ 
                                        fontFamily: FONT_FAMILY_MAP[block.font], color: PEN_COLOR_MAP[block.color], backgroundColor: HIGHLIGHTER_COLOR_MAP[block.highlight],
                                        fontSize: block.type === NoteBlockType.HEADING ? '2.5rem' : PEN_SIZE_MAP[block.size || PenSize.MEDIUM],
                                        padding: block.highlight !== HighlighterColor.NONE ? '0.2em 0.4em' : '0'
                                    }}
                                    className={`${block.type === NoteBlockType.HEADING ? "font-bold border-b border-current mb-4" : ""} ${block.type === NoteBlockType.PARAGRAPH ? "whitespace-pre-wrap ml-8" : ""} ${block.type === NoteBlockType.BULLET ? "list-item list-disc ml-16" : ""}`}
                                 >
                                     {['HEADING', 'PARAGRAPH', 'BULLET', 'SUBHEADING'].includes(block.type) ? (
                                         <Editable content={block.content} onSave={(val: string) => setNotebook(p => ({...p, pages: p.pages.map(pg => pg.id === activePage.id ? {...pg, blocks: pg.blocks.map(b => b.id === block.id ? {...b, content: val} : b)} : pg)}))} disabled={activePage.isLocked || isEraserMode} />
                                     ) : block.type === NoteBlockType.TEXTBOX ? (
                                         <div className="bg-yellow-50 p-6 shadow-md border-l-4 border-yellow-400 rotate-1 max-w-sm mx-auto"><Editable content={block.content} onSave={(v: string) => {}} /></div>
                                     ) : (
                                         <VisualBlock type={block.type} content={block.content} fontFamily={FONT_FAMILY_MAP[block.font]} color={PEN_COLOR_MAP[block.color]} />
                                     )}
                                 </div>
                             </DraggableBlockWrapper>
                        ))}
                     </div>
                 </div>
             </div>
        </main>
      </div>
    </div>
  );
};

export default App;
