
import React, { useEffect, useRef, useState } from 'react';
import { X, Check, Trash2, Eraser, PenTool, Square, Circle, Minus, ArrowRight, Type, Image as ImageIcon, Plus, Minus as MinusIcon, Palette, Undo2, MousePointer2 } from 'lucide-react';
import { PenColor, PenSize } from '../types';
import { PEN_COLOR_MAP } from '../constants';

interface DrawingCanvasProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (svg: string) => void;
  initialColor: PenColor;
  initialSize: PenSize;
  onStyleChange: (color: PenColor, size: PenSize) => void;
}

enum DrawingTool {
  PENCIL = 'pencil',
  ERASER = 'eraser',
  RECT = 'rect',
  CIRCLE = 'circle',
  LINE = 'line',
  ARROW = 'arrow',
  TEXT = 'text',
  SELECT = 'select'
}

const DrawingCanvas: React.FC<DrawingCanvasProps> = ({ isOpen, onClose, onSave, initialColor, initialSize, onStyleChange }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fabricCanvas = useRef<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [activeTool, setActiveTool] = useState<DrawingTool>(DrawingTool.PENCIL);
  const [color, setColor] = useState<PenColor>(initialColor);
  const [size, setSize] = useState<PenSize>(initialSize);

  useEffect(() => {
    if (isOpen && canvasRef.current && !fabricCanvas.current) {
      fabricCanvas.current = new window.fabric.Canvas(canvasRef.current, {
        isDrawingMode: true,
        width: 1000,
        height: 700,
        backgroundColor: '#ffffff'
      });

      // Handle object selection and scaling
      fabricCanvas.current.on('selection:created', () => setActiveTool(DrawingTool.SELECT));
    }

    return () => {
      if (fabricCanvas.current) {
        fabricCanvas.current.dispose();
        fabricCanvas.current = null;
      }
    };
  }, [isOpen]);

  useEffect(() => {
    updateBrush();
  }, [color, size, activeTool]);

  const updateBrush = () => {
    if (!fabricCanvas.current) return;
    
    const canvas = fabricCanvas.current;
    const isDrawing = activeTool === DrawingTool.PENCIL || activeTool === DrawingTool.ERASER;
    
    canvas.isDrawingMode = isDrawing;

    if (isDrawing) {
      const brush = new window.fabric.PencilBrush(canvas);
      brush.color = activeTool === DrawingTool.ERASER ? '#ffffff' : PEN_COLOR_MAP[color];
      
      const widths = { [PenSize.SMALL]: 2, [PenSize.MEDIUM]: 5, [PenSize.LARGE]: 12 };
      brush.width = widths[size] || 5;
      
      canvas.freeDrawingBrush = brush;
    } else {
      canvas.defaultCursor = activeTool === DrawingTool.SELECT ? 'default' : 'crosshair';
    }
    
    // Notify parent of style change to persist
    onStyleChange(color, size);
  };

  const addShape = (type: DrawingTool) => {
    if (!fabricCanvas.current) return;
    const canvas = fabricCanvas.current;
    const strokeColor = PEN_COLOR_MAP[color];
    const strokeWidth = size === PenSize.SMALL ? 2 : size === PenSize.MEDIUM ? 4 : 8;

    let shape;
    switch (type) {
      case DrawingTool.RECT:
        shape = new window.fabric.Rect({
          left: 100, top: 100, fill: 'transparent', stroke: strokeColor, strokeWidth, width: 100, height: 100, rx: 5, ry: 5
        });
        break;
      case DrawingTool.CIRCLE:
        shape = new window.fabric.Circle({
          left: 100, top: 100, fill: 'transparent', stroke: strokeColor, strokeWidth, radius: 50
        });
        break;
      case DrawingTool.LINE:
        shape = new window.fabric.Line([50, 50, 200, 50], {
          stroke: strokeColor, strokeWidth
        });
        break;
      case DrawingTool.TEXT:
        shape = new window.fabric.IText('Type here...', {
          left: 100, top: 100, fontFamily: 'Patrick Hand', fontSize: 24, fill: strokeColor
        });
        break;
    }

    if (shape) {
      canvas.add(shape);
      canvas.setActiveObject(shape);
      setActiveTool(DrawingTool.SELECT);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !fabricCanvas.current) return;

    const reader = new FileReader();
    reader.onload = (f) => {
      const data = f.target?.result;
      window.fabric.Image.fromURL(data, (img: any) => {
        img.scaleToWidth(300);
        fabricCanvas.current.add(img);
        fabricCanvas.current.centerObject(img);
        fabricCanvas.current.setActiveObject(img);
        setActiveTool(DrawingTool.SELECT);
      });
    };
    reader.readAsDataURL(file);
  };

  const handleExport = () => {
    if (!fabricCanvas.current) return;
    const svg = fabricCanvas.current.toSVG();
    onSave(svg);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/90 backdrop-blur-md p-4 animate-in fade-in duration-300">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-6xl flex flex-col h-[90vh] overflow-hidden border border-slate-200">
        
        {/* Designer Header */}
        <div className="bg-slate-50 px-8 py-4 border-b flex justify-between items-center shadow-sm">
          <div className="flex items-center gap-4">
             <div className="p-3 bg-blue-600 text-white rounded-2xl shadow-lg shadow-blue-200 rotate-3">
               <PenTool size={24} />
             </div>
             <div>
               <h2 className="font-black text-slate-800 text-xl tracking-tight">Hand-Drawn Studio</h2>
               <p className="text-[10px] text-blue-600 uppercase tracking-[0.2em] font-bold">Diagram & Graph Workspace</p>
             </div>
          </div>
          <div className="flex items-center gap-3">
             <button onClick={() => fabricCanvas.current?.undo()} className="p-2 text-slate-400 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-all" title="Undo">
                <Undo2 size={20} />
             </button>
             <button onClick={onClose} className="p-2 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-full transition-colors">
               <X size={24} />
             </button>
          </div>
        </div>

        <div className="flex-1 flex overflow-hidden">
          {/* Left Sidebar Tools */}
          <div className="w-20 bg-slate-50 border-r flex flex-col items-center py-6 gap-4 overflow-y-auto">
             <ToolButton active={activeTool === DrawingTool.SELECT} icon={<MousePointer2 size={20} />} onClick={() => setActiveTool(DrawingTool.SELECT)} label="Select" />
             <ToolButton active={activeTool === DrawingTool.PENCIL} icon={<PenTool size={20} />} onClick={() => setActiveTool(DrawingTool.PENCIL)} label="Draw" />
             <ToolButton active={activeTool === DrawingTool.ERASER} icon={<Eraser size={20} />} onClick={() => setActiveTool(DrawingTool.ERASER)} label="Eraser" />
             <div className="w-8 h-px bg-slate-200 my-2" />
             <ToolButton active={activeTool === DrawingTool.RECT} icon={<Square size={20} />} onClick={() => addShape(DrawingTool.RECT)} label="Box" />
             <ToolButton active={activeTool === DrawingTool.CIRCLE} icon={<Circle size={20} />} onClick={() => addShape(DrawingTool.CIRCLE)} label="Circle" />
             <ToolButton active={activeTool === DrawingTool.LINE} icon={<Minus size={20} />} onClick={() => addShape(DrawingTool.LINE)} label="Line" />
             <ToolButton active={activeTool === DrawingTool.TEXT} icon={<Type size={20} />} onClick={() => addShape(DrawingTool.TEXT)} label="Text" />
             <div className="w-8 h-px bg-slate-200 my-2" />
             <ToolButton active={false} icon={<ImageIcon size={20} />} onClick={() => fileInputRef.current?.click()} label="Image" />
             <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageUpload} />
          </div>

          {/* Main Canvas Area */}
          <div className="flex-1 bg-slate-200 p-8 flex justify-center items-center overflow-auto scrollbar-hide">
            <div className="bg-white shadow-[0_20px_50px_rgba(0,0,0,0.1)] rounded-sm border border-slate-300">
              <canvas ref={canvasRef} />
            </div>
          </div>

          {/* Right Sidebar Styles */}
          <div className="w-64 bg-slate-50 border-l p-6 flex flex-col gap-8 shadow-inner">
             {/* Color Palette */}
             <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4 block">Pen Color</label>
                <div className="grid grid-cols-2 gap-3">
                  {Object.entries(PEN_COLOR_MAP).map(([name, hex]) => (
                    <button 
                      key={name}
                      onClick={() => setColor(name as PenColor)}
                      className={`h-10 rounded-xl border-2 transition-all flex items-center justify-center ${color === name ? 'border-blue-600 scale-105 shadow-md' : 'border-transparent'}`}
                      style={{ backgroundColor: hex }}
                    >
                      {color === name && <Check size={16} className="text-white" />}
                    </button>
                  ))}
                </div>
             </div>

             {/* Stroke Weight */}
             <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4 block">Stroke Weight</label>
                <div className="space-y-2">
                   {[PenSize.SMALL, PenSize.MEDIUM, PenSize.LARGE].map((s) => (
                      <button 
                        key={s}
                        onClick={() => setSize(s)}
                        className={`w-full py-2 px-4 rounded-xl border flex items-center justify-between transition-all ${size === s ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-600 border-slate-200 hover:border-blue-400'}`}
                      >
                        <span className="capitalize text-xs font-bold">{s}</span>
                        <div className="h-1 bg-current opacity-50" style={{ width: s === PenSize.SMALL ? '10px' : s === PenSize.MEDIUM ? '20px' : '40px' }} />
                      </button>
                   ))}
                </div>
             </div>

             {/* Canvas Actions */}
             <div className="mt-auto space-y-3">
                <button 
                  onClick={() => fabricCanvas.current?.clear()}
                  className="w-full flex items-center justify-center gap-2 py-3 bg-red-50 text-red-600 rounded-xl text-xs font-bold hover:bg-red-100 transition-all"
                >
                  <Trash2 size={14} /> Reset Canvas
                </button>
                <button 
                  onClick={handleExport}
                  className="w-full flex items-center justify-center gap-2 py-4 bg-blue-600 text-white rounded-2xl text-sm font-black shadow-xl shadow-blue-200 hover:bg-blue-700 hover:-translate-y-1 transition-all active:scale-95"
                >
                  <Check size={18} /> Embed to Note
                </button>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const ToolButton = ({ active, icon, onClick, label }: any) => (
  <button 
    onClick={onClick}
    className={`w-12 h-12 flex flex-col items-center justify-center rounded-xl transition-all group relative ${active ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : 'text-slate-400 hover:bg-blue-50 hover:text-blue-600'}`}
    title={label}
  >
    {icon}
    <span className="absolute left-14 bg-slate-800 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
      {label}
    </span>
  </button>
);

export default DrawingCanvas;
