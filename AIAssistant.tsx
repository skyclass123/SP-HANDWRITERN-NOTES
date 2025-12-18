
import React, { useState, useEffect, useRef } from 'react';
import { ChatMessage } from '../types';
import { Bot, X, Send, User, Sparkles } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';

interface AIAssistantProps {
  currentNotes: string;
  isOpen: boolean;
  onClose: () => void;
}

const AIAssistant: React.FC<AIAssistantProps> = ({ currentNotes, isOpen, onClose }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'model', text: "Hi! I'm your study buddy. Ask me to explain concepts, create MCQs, or summarize your notes.", timestamp: Date.now() }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg: ChatMessage = { role: 'user', text: input, timestamp: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
        // Fix: Use correct model gemini-3-flash-preview for text tasks
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: `Context from student notes:\n${currentNotes}\n\nStudent Question: ${userMsg.text}`,
            config: {
                systemInstruction: "You are a helpful AI study assistant. Use the provided notes context to answer questions.",
            }
        });
        // Fix: Use response.text property directly
        const aiResponseText = response.text || "I'm sorry, I couldn't generate a response.";
        
        const aiMsg: ChatMessage = { role: 'model', text: aiResponseText, timestamp: Date.now() };
        setMessages(prev => [...prev, aiMsg]);
    } catch (error) {
        console.error("AI Error:", error);
        setMessages(prev => [...prev, { role: 'model', text: "Sorry, I encountered an error connecting to the AI.", timestamp: Date.now() }]);
    } finally {
        setIsTyping(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed top-0 right-0 h-full w-80 bg-white shadow-2xl z-50 border-l border-slate-200 flex flex-col animate-in slide-in-from-right">
      {/* Header */}
      <div className="p-4 bg-blue-600 text-white flex justify-between items-center shadow-md">
        <div className="flex items-center gap-2">
          <Bot className="w-6 h-6" />
          <h2 className="font-bold">AI Tutor</h2>
        </div>
        <button onClick={onClose} className="hover:bg-blue-700 p-1 rounded text-white/80 hover:text-white">
          <X size={20} />
        </button>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-4 bg-slate-50 space-y-4">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex gap-2 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${msg.role === 'user' ? 'bg-slate-700 text-white' : 'bg-blue-100 text-blue-600'}`}>
              {msg.role === 'user' ? <User size={16} /> : <Sparkles size={16} />}
            </div>
            <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm shadow-sm ${msg.role === 'user' ? 'bg-white border border-slate-200' : 'bg-blue-50 border border-blue-100 text-slate-800'}`}>
              {msg.text}
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex gap-2 items-center text-slate-400 text-xs ml-10">
             <div className="w-2 h-2 bg-slate-300 rounded-full animate-bounce" style={{animationDelay: '0ms'}}></div>
             <div className="w-2 h-2 bg-slate-300 rounded-full animate-bounce" style={{animationDelay: '150ms'}}></div>
             <div className="w-2 h-2 bg-slate-300 rounded-full animate-bounce" style={{animationDelay: '300ms'}}></div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t bg-white">
         <div className="flex gap-2">
           <input
             type="text"
             value={input}
             onChange={(e) => setInput(e.target.value)}
             onKeyDown={(e) => e.key === 'Enter' && handleSend()}
             placeholder="Ask about your notes..."
             className="flex-1 border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
           />
           <button onClick={handleSend} className="bg-blue-600 text-white p-2 rounded-lg hover:bg-blue-700 transition-colors">
             <Send size={18} />
           </button>
         </div>
         {/* Quick Actions */}
         <div className="flex gap-2 mt-3 overflow-x-auto pb-1 scrollbar-hide">
            {["Explain this", "Make 3 MCQs", "Summarize"].map((action) => (
              <button 
                key={action} 
                onClick={() => { setInput(action); setTimeout(handleSend, 0); }} 
                className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-600 px-3 py-1 rounded-full whitespace-nowrap"
              >
                {action}
              </button>
            ))}
         </div>
      </div>
    </div>
  );
};

export default AIAssistant;