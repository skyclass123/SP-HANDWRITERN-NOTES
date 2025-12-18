import React, { useState, useEffect, useRef } from 'react';
import { Mic, Type, Youtube, Send, Loader2, StopCircle } from 'lucide-react';
import { InputMode } from '../types';

interface InputSectionProps {
  onGenerate: (content: string, mode: InputMode) => void;
  isLoading: boolean;
}

const InputSection: React.FC<InputSectionProps> = ({ onGenerate, isLoading }) => {
  const [mode, setMode] = useState<InputMode>(InputMode.TEXT);
  const [inputText, setInputText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    // Initialize Speech Recognition
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      if (recognitionRef.current) {
        recognitionRef.current.continuous = true;
        recognitionRef.current.interimResults = true;

        recognitionRef.current.onresult = (event: any) => {
          let interimTranscript = '';
          let finalTranscript = '';

          for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
              finalTranscript += event.results[i][0].transcript;
            } else {
              interimTranscript += event.results[i][0].transcript;
            }
          }
          
          if (finalTranscript) {
             setInputText(prev => prev + (prev ? ' ' : '') + finalTranscript);
          }
        };

        recognitionRef.current.onerror = (event: any) => {
          console.error('Speech recognition error', event.error);
          setIsRecording(false);
        };
      }
    }
  }, []);

  const toggleRecording = () => {
    if (!recognitionRef.current) {
      alert("Speech recognition is not supported in this browser.");
      return;
    }

    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    } else {
      recognitionRef.current.start();
      setIsRecording(true);
      setMode(InputMode.SPEECH);
    }
  };

  const handleSubmit = () => {
    if (!inputText.trim()) return;
    onGenerate(inputText, mode);
    setInputText('');
    if (isRecording) toggleRecording();
  };

  return (
    <div className="w-full bg-white border-t border-slate-200 p-4 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] sticky bottom-0 z-20">
      <div className="max-w-6xl mx-auto flex flex-col gap-3">
        
        {/* Mode Selectors */}
        <div className="flex gap-2 justify-center sm:justify-start">
          <button
            onClick={() => setMode(InputMode.TEXT)}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-all ${
              mode === InputMode.TEXT ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <Type size={16} /> Type
          </button>
          <button
            onClick={() => setMode(InputMode.SPEECH)}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-all ${
              mode === InputMode.SPEECH ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <Mic size={16} /> Speech
          </button>
          <button
            onClick={() => setMode(InputMode.YOUTUBE)}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-all ${
              mode === InputMode.YOUTUBE ? 'bg-red-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <Youtube size={16} /> YouTube
          </button>
        </div>

        {/* Input Area */}
        <div className="flex gap-2">
          <div className="relative flex-1">
             <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={
                  mode === InputMode.YOUTUBE 
                    ? "Paste YouTube Link or Video Topic..." 
                    : mode === InputMode.SPEECH 
                      ? "Listening... (Speak now)" 
                      : "Type your notes or paste text here..."
                }
                className="w-full p-3 pr-12 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none h-20 bg-slate-50"
                disabled={isLoading}
             />
             {mode === InputMode.SPEECH && (
               <button 
                  onClick={toggleRecording}
                  className={`absolute right-3 top-3 p-2 rounded-full ${isRecording ? 'bg-red-100 text-red-600 animate-pulse' : 'bg-slate-200 text-slate-600'}`}
               >
                 {isRecording ? <StopCircle size={20} /> : <Mic size={20} />}
               </button>
             )}
          </div>

          <button
            onClick={handleSubmit}
            disabled={isLoading || !inputText.trim()}
            className="h-20 w-20 rounded-xl bg-blue-600 text-white flex flex-col items-center justify-center hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors shadow-md"
          >
            {isLoading ? <Loader2 className="animate-spin" size={24} /> : <Send size={24} />}
            <span className="text-xs font-bold mt-1">PROCESS</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default InputSection;