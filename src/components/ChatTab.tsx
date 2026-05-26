import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Send, User as UserIcon, Loader2, Trash2, Sparkles, MessageSquarePlus, Mic, X, MessageSquare, ChevronRight, ChevronLeft } from 'lucide-react';
import { PaubellGuide } from './PaubellGuide';
import { clearChatHistory, getMessages, addMessage, getChatSessions, addChatSession, deleteChatSession, updateChatSessionTitle } from '../lib/firebase';
import { getPauvelChatResponse, generateChatTitle } from '../lib/gemini';
import Markdown from 'react-markdown';
import { AnimatePresence, motion } from 'motion/react';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';

export const ChatTab: React.FC<{ outfit?: string }> = ({ outfit = 'default' }) => {
  const [sessions, setSessions] = useState<{id: string, title?: string, createdAt: any}[]>([]);
  const [currentChatId, setCurrentChatId] = useState<string | null>(null);
  
  const [messages, setMessages] = useState<{role: 'user'|'guide', text: string, mood?: 'happy'|'calm'|'focus', isSuggestion?: boolean}[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [showConfirm, setShowConfirm] = useState<string | null>(null);
  const [dismissedSuggestions, setDismissedSuggestions] = useState<string[]>([]);
  
  const chatMessages = messages.filter(m => !(m.role === 'guide' && m.isSuggestion));
  const activeSuggestion = [...messages].reverse().find(m => m.role === 'guide' && m.isSuggestion && !dismissedSuggestions.includes(m.text));

  const fetchSessions = async () => {
    try {
      const list = await getChatSessions();
      setSessions(list as any);
      if (!currentChatId && list.length > 0) {
         setCurrentChatId(list[0].id);
      } else if (list.length === 0) {
         await handleNewChat();
      }
    } catch (e) {
      console.error(e);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSessions();
  }, []);

  const handleDismissSuggestion = (text: string) => {
    setDismissedSuggestions(prev => [...prev, text]);
  };

  const handleSpeechResult = useCallback((text: string) => {
    setInput(prev => {
      const space = prev && !prev.endsWith(' ') ? ' ' : '';
      return prev + space + text;
    });
  }, []);

  const { isRecording, interimTranscript, toggleRecording, clearInterim, showPermissionPrompt, acceptPermission, declinePermission, errorPermission } = useSpeechRecognition(handleSpeechResult);

  const loadChat = async (chatId: string) => {
    // Removido setLoading para que no parpadee demasiado
    setCurrentChatId(chatId);
    setMessages([]);
    setDismissedSuggestions([]);
    try {
      const data = await getMessages(chatId);
      if (data.length === 0) {
        const welcome = { role: 'guide' as const, text: '¡Hola! ¿En qué puedo ayudarte hoy? Estoy aquí si necesitas un consejo, ayuda con un trabajo, o simplemente alguien con quien hablar.', mood: 'happy' as 'happy'|'calm'|'focus' };
        setMessages([welcome]);
        try {
          await addMessage(chatId, welcome);
        } catch(e) { console.error("Error init message", e); }
      } else {
        setMessages(data as any[]);
      }
    } catch (e) {
      console.error("Error loading messages", e);
    } finally {
      setLoading(false); // aseguro que ya no esté en loading al terminar si lo estuvo
    }
  };

  useEffect(() => {
    if (currentChatId) {
      loadChat(currentChatId);
    }
  }, [currentChatId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleNewChat = async () => {
    try {
      const defaultTitle = `Conversación ${new Date().toLocaleDateString()}`;
      const id = await addChatSession(defaultTitle);
      if (id) {
         await fetchSessions();
         setCurrentChatId(id);
      } else {
         setLoading(false);
      }
    } catch (e) {
      console.error(e);
      setLoading(false);
    }
  };

  const handleDeleteChat = async (id: string) => {
    await deleteChatSession(id);
    setShowConfirm(null);
    if (currentChatId === id) {
       setCurrentChatId(null);
    }
    await fetchSessions();
  };

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!currentChatId) return;
    
    let finalInput = input;
    if (isRecording) {
      if (interimTranscript) {
         finalInput += (finalInput && !finalInput.endsWith(' ') ? ' ' : '') + interimTranscript;
         clearInterim();
      }
      toggleRecording();
    }
    
    if (!finalInput.trim() || isTyping) return;
    const userMessage = finalInput.trim();
    
    // Check if we need to generate a title for a new conversation
    const currentSession = sessions.find(s => s.id === currentChatId);
    const needsTitle = messages.length <= 1 || (currentSession && (currentSession.title === 'Nueva conversación' || currentSession.title?.startsWith('Conversación ')));
    
    if (needsTitle) {
      generateChatTitle(userMessage).then(async (newTitle) => {
        if (newTitle && newTitle !== 'Nueva conversación') {
           await updateChatSessionTitle(currentChatId, newTitle);
           fetchSessions(); // Refresh the sidebar
        }
      });
    }

    const newMsg = { role: 'user' as const, text: userMessage };
    setMessages(prev => [...prev, newMsg]);
    setInput('');
    setIsTyping(true);
    
    try {
      await addMessage(currentChatId, newMsg);
      const allMsgs = [...messages, newMsg];
      const aiResponse = await getPauvelChatResponse(allMsgs);
      
      const newAiMessages: {role: 'user'|'guide', text: string, mood?: 'happy'|'calm'|'focus', isSuggestion?: boolean}[] = [
        { role: 'guide', text: aiResponse.text, mood: aiResponse.mood }
      ];
      
      if (aiResponse.suggestionExtra) {
        newAiMessages.push({ role: 'guide', text: aiResponse.suggestionExtra, mood: 'focus', isSuggestion: true });
      }
      
      setMessages(prev => [...prev, ...newAiMessages]);
      
      for (const msg of newAiMessages) {
        await addMessage(currentChatId, msg);
      }
    } catch (error) {
      console.error(error);
      const errorMsg = { role: 'guide' as const, text: 'Tuve un problemita técnico conectando con mi cerebro. ¡Vuelve a intentarlo!', mood: 'calm' as const };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="flex h-full w-full mx-auto bg-app-card border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-xl relative gap-[1px]">
      
        {/* Main chat area */}
      <div className="flex-1 flex flex-col relative w-full border-r border-slate-200 dark:border-slate-800 min-h-0 bg-app-bg">
        <div className="p-4 bg-app-bg border-b border-slate-200 dark:border-slate-800 flex justify-between items-center z-10 sticky top-0 shrink-0">
          <h3 className="text-app-text font-black tracking-tight flex items-center gap-2 uppercase"><Sparkles className="w-5 h-5 text-indigo-500" /> CHAT CON PAUBÉLL</h3>
          <div className="md:hidden flex gap-2">
            <button onClick={handleNewChat} title="Nuevo Chat" className="bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-500/20 px-3 py-1.5 rounded-lg text-sm font-semibold flex items-center gap-2 transition-colors">
              <MessageSquarePlus className="w-4 h-4" /> Nuevo
            </button>
          </div>
        </div>
        
        {loading && messages.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-app-muted min-h-0">
            <Loader2 className="w-8 h-8 animate-spin" />
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto w-full p-6 space-y-6 scrollbar-thin scrollbar-thumb-indigo-500/20 scrollbar-track-transparent">
            {chatMessages.length === 0 && !loading && currentChatId && (
              <div className="flex-1 flex items-center justify-center h-full text-app-muted flex-col gap-4 opacity-50 min-h-0">
                 <Sparkles className="w-8 h-8" />
                 <p className="text-sm font-medium">Envía un mensaje para comenzar</p>
              </div>
            )}
            {chatMessages.length === 0 && !loading && !currentChatId && (
              <div className="flex-1 flex items-center justify-center h-full text-app-muted flex-col gap-4 opacity-50 min-h-0">
                 <MessageSquarePlus className="w-8 h-8" />
                 <p className="text-sm font-medium">Inicia un nuevo chat para conversar</p>
              </div>
            )}
            {chatMessages.map((m, i) => {
              return (
                <div key={i} className={`flex gap-4 ${m.role === 'user' ? 'flex-row-reverse' : 'flex-row'} animate-in fade-in slide-in-from-bottom-2`}>
                  <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0">
                    {m.role === 'guide' ? <img src="/assets/mascota/asistente.svg" alt="Asistente" className="w-10 h-10 object-contain drop-shadow" /> : <div className="w-10 h-10 bg-indigo-500 rounded-full flex items-center justify-center shadow-lg shadow-indigo-500/20"><UserIcon className="w-5 h-5 text-white" /></div>}
                  </div>
                  <div className={`p-4 rounded-2xl max-w-[80%] shadow-sm ${m.role === 'user' ? 'bg-indigo-500 text-white rounded-tr-none' : 'bg-app-card border border-slate-200 dark:border-slate-800 text-app-text rounded-tl-none'}`}>
                    {m.role === 'guide' ? (
                      <div className="prose prose-sm dark:prose-invert max-w-none break-words">
                        <Markdown>{m.text}</Markdown>
                      </div>
                    ) : (
                      <p className="leading-relaxed text-sm whitespace-pre-line break-words">{m.text}</p>
                    )}
                  </div>
                </div>
              );
            })}
            {isTyping && (
              <div className="flex gap-4 flex-row animate-pulse">
                <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0">
                  <img src="/assets/mascota/asistente.svg" alt="Asistente pensando" className="w-10 h-10 object-contain drop-shadow" />
                </div>
                <div className="p-4 rounded-2xl max-w-[80%] bg-app-card border border-slate-200 dark:border-slate-800 text-app-muted rounded-tl-none flex items-center gap-2">
                   <Loader2 className="w-4 h-4 animate-spin" />
                   <span className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-500">PAUBÉLL está escribiendo...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
        
        <div className="bg-app-bg border-t border-slate-200 dark:border-slate-800 relative z-20 shrink-0 flex flex-col">
          <AnimatePresence>
            {activeSuggestion && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div className="p-4 flex justify-start">
                  <div className="flex gap-4 relative group items-end max-w-lg">
                    <div className="w-20 h-20 sm:w-24 sm:h-24 flex-shrink-0 z-10 -mr-4 filter drop-shadow-xl relative top-2">
                      <img src="/assets/mascota/pose%20de%20idea.svg" alt="Idea" className="w-full h-full object-contain transform scale-x-[-1]" />
                    </div>
                    <div className="p-5 rounded-3xl rounded-tl-xl shadow-lg bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800/60 relative z-0">
                      <button 
                        onClick={() => handleDismissSuggestion(activeSuggestion.text)}
                        className="absolute -top-3 -right-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 rounded-full p-1.5 hover:text-indigo-500 transition-colors z-20 shadow-md transform hover:scale-110"
                      >
                        <X className="w-4 h-4" />
                      </button>
                      <div className="prose prose-sm dark:prose-invert max-w-none break-words text-indigo-950 dark:text-indigo-100 leading-relaxed font-medium">
                        <Markdown>{activeSuggestion.text}</Markdown>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="p-4 pt-2">
            <form onSubmit={handleSend} className="relative flex items-center">
              <textarea
                value={input + (isRecording && interimTranscript ? (input && !input.endsWith(' ') ? ' ' : '') + interimTranscript : '')}
                onChange={e => setInput(e.target.value)}
                disabled={isTyping}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend(e as any);
                  }
                }}
                placeholder={isTyping ? "Espera un momento..." : (isRecording ? "PAUBÉLL te escucha..." : "Pide un consejo o ayuda...")}
                className={`w-full bg-app-card border rounded-2xl py-4 pl-6 pr-24 text-app-text placeholder-app-muted/50 outline-none transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-inner min-h-[64px] max-h-[250px] resize-y custom-scrollbar ${isRecording ? 'border-indigo-500 shadow-indigo-500/20' : 'border-slate-200 dark:border-slate-700 focus:border-indigo-500'}`}
              />
              <div className="absolute right-3 bottom-0 top-0 m-auto h-10 flex items-center gap-2">
                <button type="button" onClick={toggleRecording} className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${isRecording ? 'bg-indigo-500/20 text-indigo-500' : 'bg-transparent hover:bg-slate-100 dark:hover:bg-slate-800 text-app-muted hover:text-indigo-500'}`}>
                  <Mic className={`w-4 h-4 ${isRecording ? 'animate-pulse text-indigo-500' : ''}`} />
                </button>
                <button type="submit" disabled={!input.trim() || isTyping || !currentChatId} className="w-10 h-10 bg-indigo-500 hover:bg-indigo-400 disabled:opacity-50 text-white rounded-xl flex items-center justify-center transition-all shadow-lg shadow-indigo-500/20 active:scale-95">
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </form>
          </div>
          
          <AnimatePresence>
            {showPermissionPrompt && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className="absolute bottom-[80px] right-4 bg-app-card border border-slate-200 dark:border-slate-800 rounded-3xl p-4 shadow-2xl w-72 flex flex-col gap-3 backdrop-blur-xl z-50">
                <p className="text-sm font-medium text-app-text leading-relaxed">PAUBÉLL quiere escucharte. ¿Permites el uso del micrófono?</p>
                <div className="flex gap-2 justify-end">
                  <button type="button" onClick={declinePermission} className="px-4 py-2 text-xs font-bold text-app-muted hover:text-app-text transition-colors">Ahora no</button>
                  <button type="button" onClick={acceptPermission} className="px-4 py-2 text-xs font-bold bg-indigo-500 text-white rounded-xl shadow-md hover:bg-indigo-400 transition-colors">Aceptar</button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          
          {errorPermission && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-2 mb-2 px-4 text-xs font-medium text-slate-400">Por favor, activa el micrófono en los ajustes de tu navegador para usar el dictado.</motion.p>}
        </div>
      </div>

      {/* Sidebar for chat sessions (Now on the right) */}
      <div className={`bg-slate-50 dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 flex flex-col z-20 hidden md:flex shrink-0 transition-all duration-300 ease-in-out ${isSidebarOpen ? 'w-72' : 'w-16 items-center'} pb-4`}>
        {isSidebarOpen && (
          <div className="flex-1 overflow-y-auto w-full custom-scrollbar pt-4 relative">
             <div className="px-4 pb-2">
               <h3 className="text-app-text font-black tracking-tight text-[10px] uppercase text-slate-400">Historial</h3>
             </div>
             {sessions.map(s => (
               <div key={s.id} className={`group flex flex-col p-4 border-b border-slate-200/50 dark:border-slate-800/50 cursor-pointer transition-colors w-full ${currentChatId === s.id ? 'bg-indigo-50 dark:bg-indigo-900/10 hover:bg-indigo-100 dark:hover:bg-indigo-900/20' : 'hover:bg-slate-100 dark:hover:bg-slate-800'}`} onClick={() => setCurrentChatId(s.id)}>
                  <div className="flex justify-between items-start gap-2">
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <span className="font-semibold text-app-text truncate text-sm">{s.title || 'Nueva conversación'}</span>
                    </div>
                    <button onClick={(e) => { e.stopPropagation(); setShowConfirm(s.id); }} className="text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity p-1">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  {showConfirm === s.id && (
                    <div className="flex gap-2 mt-2" onClick={e => e.stopPropagation()}>
                      <button onClick={() => handleDeleteChat(s.id)} className="bg-red-500 text-white text-[10px] font-bold px-2 py-1 rounded">Borrar</button>
                      <button onClick={() => setShowConfirm(null)} className="bg-slate-200 dark:bg-slate-700 text-app-text text-[10px] font-bold px-2 py-1 rounded">Cancelar</button>
                    </div>
                  )}
               </div>
             ))}
          </div>
        )}

        {isSidebarOpen && (
          <div className="p-4 mt-auto border-t border-slate-200/50 dark:border-slate-800/50 shrink-0 w-full flex items-center justify-between gap-2 bg-slate-50 dark:bg-slate-900">
             <button onClick={handleNewChat} title="Nuevo Chat" className="flex-1 bg-indigo-500 text-white hover:bg-indigo-400 py-2.5 px-3 rounded-xl transition-colors shadow-md hover:scale-105 active:scale-95 flex items-center justify-center gap-2 font-bold text-sm">
               <MessageSquarePlus className="w-4 h-4" /> Nuevo chat
             </button>
             <button onClick={() => setIsSidebarOpen(false)} className="text-slate-400 hover:text-indigo-500 p-2.5 rounded-xl transition-colors bg-white dark:bg-slate-800 shadow-sm border border-slate-200 dark:border-slate-700 relative">
               <ChevronRight className="w-4 h-4" />
             </button>
          </div>
        )}
        
        {!isSidebarOpen && (
           <div className="flex flex-col items-center p-2 gap-4 mt-auto border-t border-slate-200/50 dark:border-slate-800/50 pt-4 w-full">
              <button 
                onClick={() => setIsSidebarOpen(true)} 
                title="Historial" 
                className="text-slate-400 hover:text-indigo-500 p-2 rounded-xl transition-colors bg-white dark:bg-slate-800 shadow-sm border border-slate-200 dark:border-slate-700 relative w-full flex justify-center"
              >
               <ChevronLeft className="w-5 h-5" />
              </button>
              <div className="w-8 h-px bg-slate-200 dark:bg-slate-800"></div>
              <button onClick={handleNewChat} title="Nuevo Chat" className="bg-indigo-500 text-white hover:bg-indigo-400 p-2 rounded-xl transition-colors shadow-md hover:scale-105 active:scale-95 w-full flex justify-center">
                <MessageSquarePlus className="w-5 h-5" />
              </button>
           </div>
        )}
      </div>
    </div>
  );
};
