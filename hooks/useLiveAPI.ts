
import { useEffect, useRef, useState, useCallback } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality, Type, FunctionDeclaration } from '@google/genai';
import { createBlob, decodeAudioData } from '../utils/audioUtils';
import { SYSTEM_INSTRUCTION } from '../constants';
import { NoteBlockType, FontStyle, PenColor, HighlighterColor } from '../types';

const addNoteBlockDecl: FunctionDeclaration = {
  name: 'addNoteBlock',
  description: 'Add a structured note block to the notebook. Use this for headings, paragraphs, tables, and visual elements.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      type: { 
        type: Type.STRING, 
        description: 'The type of visual block to create (HEADING, PARAGRAPH, BULLET, TABLE, etc).' 
      },
      content: { 
        type: Type.STRING, 
        description: 'The content. For TABLES: JSON {headers:[], rows:[][]}. For FLASHCARDS: JSON {term:"", definition:""}. For MIND_MAP: JSON. For DRAWING: SVG string. For TEXTBOX: text string. For RICH_TEXT: HTML string.'
      },
    },
    required: ['type', 'content'],
  },
};

const updateStyleDecl: FunctionDeclaration = {
  name: 'updateStyle',
  description: 'Update the current pen style or font.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      font: { type: Type.STRING, description: 'Font style name' },
      color: { type: Type.STRING, description: 'Pen color name' },
      highlight: { type: Type.STRING, description: 'Highlighter color name' },
    },
  },
};

const setMetadataDecl: FunctionDeclaration = {
  name: 'setMetadata',
  description: 'Set the subject and chapter of the current class.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      subject: { type: Type.STRING },
      chapter: { type: Type.STRING },
    },
    required: ['subject'],
  },
};

interface UseLiveAPIProps {
  onAddBlock: (type: NoteBlockType, content: any) => void;
  onUpdateStyle: (style: { font?: FontStyle; color?: PenColor; highlight?: HighlighterColor }) => void;
  onSetMetadata: (subject: string, chapter: string) => void;
}

export const useLiveAPI = ({ onAddBlock, onUpdateStyle, onSetMetadata }: UseLiveAPIProps) => {
  const [isConnected, setIsConnected] = useState(false);
  const [volume, setVolume] = useState(1);
  const [isMicOn, setIsMicOn] = useState(true);
  const [analyserNode, setAnalyserNode] = useState<AnalyserNode | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const sessionPromiseRef = useRef<Promise<any> | null>(null);
  const inputAudioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const videoIntervalRef = useRef<number | null>(null);
  const videoStreamRef = useRef<MediaStream | null>(null);
  const audioSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const nextStartTimeRef = useRef<number>(0);

  const connect = useCallback(async () => {
    if (sessionPromiseRef.current) return;
    setError(null);

    try {
        // Fix: Create GoogleGenAI instance right before the call to ensure fresh API key context
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        
        inputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
        outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        
        await inputAudioContextRef.current.resume();
        await outputAudioContextRef.current.resume();

        const gainNode = outputAudioContextRef.current.createGain();
        gainNode.gain.value = volume;
        gainNode.connect(outputAudioContextRef.current.destination);
        gainNodeRef.current = gainNode;

        sessionPromiseRef.current = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        config: {
            responseModalities: [Modality.AUDIO],
            // Fix: ensure systemInstruction is a valid configuration string
            systemInstruction: SYSTEM_INSTRUCTION,
            tools: [{ functionDeclarations: [addNoteBlockDecl, updateStyleDecl, setMetadataDecl] }],
            speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } },
            },
        },
        callbacks: {
            onopen: async () => {
            setIsConnected(true);
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                streamRef.current = stream;
                
                if (!inputAudioContextRef.current) return;
                
                const source = inputAudioContextRef.current.createMediaStreamSource(stream);
                const analyser = inputAudioContextRef.current.createAnalyser();
                analyser.fftSize = 256;
                setAnalyserNode(analyser);

                const processor = inputAudioContextRef.current.createScriptProcessor(4096, 1, 1);
                
                processor.onaudioprocess = (e) => {
                if (!isMicOn) return;
                const inputData = e.inputBuffer.getChannelData(0);
                const pcmBlob = createBlob(inputData);
                // Fix: Initiate sendRealtimeInput only after session promise resolves
                sessionPromiseRef.current?.then(session => {
                    session.sendRealtimeInput({ media: pcmBlob });
                });
                };

                source.connect(analyser);
                analyser.connect(processor);
                processor.connect(inputAudioContextRef.current.destination);
            } catch (err: any) {
                console.error("Mic error:", err);
                setError("Microphone access failed: " + err.message);
                disconnect();
            }
            },
            onmessage: async (msg: LiveServerMessage) => {
            if (msg.toolCall) {
                for (const fc of msg.toolCall.functionCalls) {
                  let result: any = "ok";
                  try {
                      if (fc.name === 'addNoteBlock') {
                        const args = fc.args as any;
                        let content = args.content;
                        if (typeof content === 'string' && (args.type === 'TABLE' || args.type === 'FLASHCARD' || args.type === 'MIND_MAP')) {
                            try { content = JSON.parse(content); } catch(e) {}
                        }
                        onAddBlock(args.type as NoteBlockType, content);
                      } else if (fc.name === 'updateStyle') {
                        onUpdateStyle(fc.args as any);
                      } else if (fc.name === 'setMetadata') {
                        const args = fc.args as any;
                        onSetMetadata(args.subject, args.chapter || '');
                      }
                  } catch(e) {
                      console.error("Tool execution failed", e);
                      result = { error: String(e) };
                  }
                  
                  // Fix: Call sendToolResponse individually within the loop using correct functionResponses object structure
                  sessionPromiseRef.current?.then(session => {
                    session.sendToolResponse({
                      functionResponses: {
                        id: fc.id,
                        name: fc.name,
                        response: { result: result },
                      }
                    });
                  });
                }
            }

            const audioData = msg.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
            if (audioData && outputAudioContextRef.current && gainNodeRef.current) {
                const ctx = outputAudioContextRef.current;
                const buffer = await decodeAudioData(audioData, ctx);
                
                const now = ctx.currentTime;
                const start = Math.max(now, nextStartTimeRef.current);
                
                const source = ctx.createBufferSource();
                source.buffer = buffer;
                source.connect(gainNodeRef.current);
                source.start(start);
                
                nextStartTimeRef.current = start + buffer.duration;
                
                audioSourcesRef.current.add(source);
                source.onended = () => audioSourcesRef.current.delete(source);
            }
            },
            onclose: () => {
            setIsConnected(false);
            },
            onerror: (err) => {
            console.error("Live API Error:", err);
            setError("Connection Error: " + (err.message || "Unknown error"));
            setIsConnected(false);
            disconnect();
            }
        }
        });
    } catch (err: any) {
        console.error("Connection failed", err);
        setError("Failed to connect: " + err.message);
        setIsConnected(false);
    }

  }, [onAddBlock, onUpdateStyle, onSetMetadata, volume, isMicOn]);

  const disconnect = useCallback(async () => {
    if (sessionPromiseRef.current) {
      try {
        const session = await sessionPromiseRef.current;
        (session as any).close();
      } catch(e) {
        console.warn("Error closing session", e);
      }
      sessionPromiseRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
    
    if (inputAudioContextRef.current) {
      inputAudioContextRef.current.close();
      inputAudioContextRef.current = null;
    }
    
    if (outputAudioContextRef.current) {
      outputAudioContextRef.current.close();
      outputAudioContextRef.current = null;
    }
    
    audioSourcesRef.current.forEach(s => s.stop());
    audioSourcesRef.current.clear();
    nextStartTimeRef.current = 0;
    
    setIsConnected(false);
    setAnalyserNode(null);
    stopVideo();
  }, []);

  useEffect(() => {
    if (gainNodeRef.current) {
      gainNodeRef.current.gain.value = volume;
    }
  }, [volume]);

  const toggleMic = useCallback(() => {
    setIsMicOn(prev => !prev);
  }, []);

  const sendText = useCallback((text: string) => {
    sessionPromiseRef.current?.then(session => {
       session.send([{ text }]);
    });
  }, []);

  const stopVideo = useCallback(() => {
    if (videoIntervalRef.current) {
      clearInterval(videoIntervalRef.current);
      videoIntervalRef.current = null;
    }
    if (videoStreamRef.current) {
      videoStreamRef.current.getTracks().forEach(t => t.stop());
      videoStreamRef.current = null;
    }
  }, []);

  const startVideo = useCallback(async (videoElement: HTMLVideoElement) => {
     if (!isConnected) return;
     try {
       const stream = await navigator.mediaDevices.getUserMedia({ video: true });
       videoStreamRef.current = stream;
       videoElement.srcObject = stream;
       await videoElement.play();
       
       const canvas = document.createElement('canvas');
       const ctx = canvas.getContext('2d');
       
       videoIntervalRef.current = window.setInterval(async () => {
         if (ctx && videoElement.readyState >= 2) {
           canvas.width = videoElement.videoWidth * 0.5;
           canvas.height = videoElement.videoHeight * 0.5;
           ctx.drawImage(videoElement, 0, 0, canvas.width, canvas.height);
           const base64 = canvas.toDataURL('image/jpeg', 0.5).split(',')[1];
           
           sessionPromiseRef.current?.then(session => {
              session.sendRealtimeInput({ media: { mimeType: 'image/jpeg', data: base64 } });
           });
         }
       }, 500);
     } catch (e) {
       console.error("Video start failed", e);
     }
  }, [isConnected]);

  return {
    connect,
    disconnect,
    isConnected,
    volume,
    setVolume,
    isMicOn,
    toggleMic,
    analyserNode,
    sendText,
    startVideo,
    stopVideo,
    error
  };
};
