import React, { useState, useEffect, useRef } from 'react';
import { GraduationCap, Play, Target, X, Upload, Loader2, ImagePlus } from 'lucide-react';
import { auth, db, handleFirestoreError, OperationType, updateUserProfile } from '../lib/firebase';
import { collection, query, orderBy, getDocs, addDoc, serverTimestamp, updateDoc, doc, deleteDoc } from 'firebase/firestore';
import { motion, AnimatePresence } from 'motion/react';

interface FinalProject {
  id: string;
  title: string;
  dueDate: string;
  progress: number;
  status: 'pendiente' | 'en proceso' | 'completado';
}

export const ProjectsTab: React.FC<{ onClickShop: () => void; userProfile?: any }> = ({ onClickShop, userProfile }) => {
  const [finals, setFinals] = useState<FinalProject[]>([]);
  const [showNewForm, setShowNewForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDate, setNewDate] = useState('');
  const [projectMsg, setProjectMsg] = useState<'completed' | 'progress' | null>(null);

  // Validation States
  const [validatingProjectId, setValidatingProjectId] = useState<string | null>(null);
  const [validationImage, setValidationImage] = useState<string | null>(null);
  const [validationFileType, setValidationFileType] = useState<string | null>(null);
  const [validationText, setValidationText] = useState<string>('');
  const [isUploading, setIsUploading] = useState(false);
  const [validationFeedback, setValidationFeedback] = useState<{isValid: boolean, message: string} | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const outfits = [
    { id: 'default', name: 'Original', color: 'bg-slate-700' },
    { id: 'casual', name: 'Estilo Casual', color: 'bg-indigo-400' },
    { id: 'tech', name: 'Modo Tech', color: 'bg-teal-400' },
    { id: 'royal', name: 'Corona Real', color: 'bg-orange-300' }
  ];
  
  const unlockedOutfits = userProfile?.unlockedOutfits || ['default'];

  useEffect(() => {
    fetchFinals();
  }, []);

  const fetchFinals = async () => {
    if (!auth.currentUser) return;
    try {
      const q = query(collection(db, 'users', auth.currentUser.uid, 'finals'), orderBy('dueDate', 'asc'));
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as FinalProject));
      setFinals(data);
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddFinal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newDate || !auth.currentUser) return;
    
    try {
      await addDoc(collection(db, 'users', auth.currentUser.uid, 'finals'), {
        userId: auth.currentUser.uid,
        title: newTitle,
        dueDate: newDate,
        progress: 0,
        status: 'pendiente',
        createdAt: serverTimestamp(),
      });
      setNewTitle('');
      setNewDate('');
      setShowNewForm(false);
      fetchFinals();
    } catch (e) {
      handleFirestoreError(e, OperationType.CREATE, `users/${auth.currentUser.uid}/finals`);
    }
  };

  const updateProgress = async (id: string, newProgress: number) => {
    if (!auth.currentUser) return;
    const isCompleted = newProgress === 100;
    const status = isCompleted ? 'completado' : (newProgress === 0 ? 'pendiente' : 'en proceso');
    
    try {
      await updateDoc(doc(db, 'users', auth.currentUser.uid, 'finals', id), {
        progress: newProgress,
        status
      });
      
      if (isCompleted) {
        setProjectMsg('completed');
        const lockedList = outfits.map(o => o.id).filter(o => !unlockedOutfits.includes(o));
        if (lockedList.length > 0) {
          const toUnlock = lockedList[0];
          const newUnlocked = [...unlockedOutfits, toUnlock];
          await updateUserProfile(auth.currentUser.uid, { unlockedOutfits: newUnlocked });
        }
      } else if (newProgress > 0) {
        setProjectMsg('progress');
      }
      fetchFinals();
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, `users/${auth.currentUser.uid}/finals/${id}`);
    }
  };

  const handleDelete = async (id: string) => {
    if (!auth.currentUser) return;
    try {
      await deleteDoc(doc(db, 'users', auth.currentUser.uid, 'finals', id));
      fetchFinals();
    } catch (e) {
      console.error(e);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 15 * 1024 * 1024) {
        setValidationFeedback({ isValid: false, message: "El archivo es demasiado grande. Por favor sube uno menor a 15MB." });
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        // Just extract the base64 part
        const base64String = (reader.result as string).split(',')[1];
        setValidationImage(base64String);
        setValidationFileType(file.type || 'application/octet-stream');
        setValidationFeedback(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const submitValidation = async (f: FinalProject) => {
    if (!validationImage && !validationText.trim()) return;
    setIsUploading(true);
    try {
      const res = await fetch("/api/gemini/validate-evidence", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectTitle: f.title, imageBase64: validationImage, fileType: validationFileType, textEvidence: validationText.trim() })
      });
      if (!res.ok) {
        throw new Error("El archivo era demasiado grande o hubo un error en el servidor.");
      }
      const data = await res.json();
      
      setValidationFeedback(data);
      
      if (data.isValid) {
         setTimeout(() => {
           setValidatingProjectId(null);
           setValidationImage(null);
           setValidationFileType(null);
           setValidationText('');
           setValidationFeedback(null);
           updateProgress(f.id, Math.min(f.progress + 25, 100));
         }, 4000); // 4 seconds to read the positive feedback
      }
    } catch(e) {
      console.error(e);
      setValidationFeedback({ isValid: false, message: "Hubo un error verificando la evidencia. Intenta de nuevo." });
    }
    setIsUploading(false);
  };

  const cancelValidation = () => {
    setValidatingProjectId(null);
    setValidationImage(null);
    setValidationFileType(null);
    setValidationText('');
    setValidationFeedback(null);
  };

  return (
    <div className="max-w-[1400px] mx-auto pb-20 pt-8 px-2 md:px-0 h-full">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-full">
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-indigo-500/10 dark:bg-indigo-900/30 border border-indigo-500/30 px-6 py-4 rounded-2xl shadow-sm backdrop-blur-sm">
            <p className="text-indigo-600 dark:text-indigo-200 text-sm font-medium leading-relaxed flex items-center justify-between">
              <span className="font-medium">"Cada vez que completas un Trabajo Final, mi energía crece y podrás desbloquear nuevas prendas." - <span className="font-black text-indigo-500">PAUBELL</span></span>
              <button onClick={onClickShop} className="text-indigo-500 dark:text-indigo-400 font-bold uppercase tracking-wider hover:text-indigo-400 dark:hover:text-indigo-300 text-xs flex items-center gap-1 shrink-0 ml-4">Ver Accesorios <Target className="w-3 h-3"/></button>
            </p>
          </div>

          <div className="bg-app-card border border-slate-200/50 dark:border-slate-800 rounded-3xl p-6 md:p-8 shadow-xl">
            <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-200/50 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="bg-emerald-500/10 p-3 rounded-xl">
                  <GraduationCap className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-app-text">Trabajos Finales</h2>
                  <p className="text-sm text-app-muted">Registra tus proyectos importantes.</p>
                </div>
              </div>
              <button 
                onClick={() => setShowNewForm(!showNewForm)}
                className="px-4 py-2 bg-indigo-500 hover:bg-indigo-400 text-white rounded-xl text-sm font-bold transition-all shadow-lg shadow-indigo-600/20"
              >
                {showNewForm ? 'Cancelar' : '+ Nuevo Trabajo'}
              </button>
            </div>

            {showNewForm && (
              <form onSubmit={handleAddFinal} className="mb-8 bg-app-bg border border-slate-200/50 dark:border-slate-800 p-6 rounded-2xl flex flex-col sm:flex-row gap-4 items-end">
                <div className="flex-1 w-full">
                  <label className="block text-xs font-bold text-app-muted uppercase tracking-widest mb-2 px-1">Título del Proyecto</label>
                  <input type="text" required value={newTitle} onChange={e => setNewTitle(e.target.value)} placeholder="Ej: Tesis, Entrega Mates..." className="w-full bg-app-card border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-app-text outline-none focus:border-indigo-500 transition-colors" />
                </div>
                <div className="flex-1 w-full">
                  <label className="block text-xs font-bold text-app-muted uppercase tracking-widest mb-2 px-1">Fecha de Entrega</label>
                  <input type="date" required value={newDate} onChange={e => setNewDate(e.target.value)} className="w-full bg-app-card border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-app-text outline-none focus:border-indigo-500 transition-colors dark:[color-scheme:dark]" />
                </div>
                <button type="submit" className="w-full sm:w-auto px-6 py-3 bg-teal-500 hover:bg-teal-400 text-white font-bold rounded-xl h-[50px] shadow-lg shadow-teal-500/10">
                  Guardar
                </button>
              </form>
            )}

            <div className="space-y-4">
              {finals.length === 0 ? (
                <div className="text-center py-12 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
                  <p className="text-app-muted font-medium italic">No tienes trabajos finales pendientes.</p>
                  <p className="text-xs text-app-muted opacity-60 mt-1 uppercase tracking-widest">¡Añade uno para empezar!</p>
                </div>
              ) : (
                finals.map(f => (
                  <div key={f.id} className="bg-app-bg border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-col shadow-sm">
                    <div className="flex flex-col md:flex-row md:items-center gap-6">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-bold text-lg text-app-text">{f.title}</h3>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${f.status === 'completado' ? 'bg-teal-500/10 text-teal-600 dark:text-teal-400' : f.status === 'en proceso' ? 'bg-orange-400/10 text-orange-600 dark:text-orange-300' : 'bg-slate-200 dark:bg-slate-800 text-app-muted'}`}>
                            {f.status}
                          </span>
                        </div>
                        <p className="text-sm text-app-muted font-medium italic opacity-80">📆 Entrega: <span className="text-indigo-600 dark:text-indigo-300 font-bold">{new Date(f.dueDate).toLocaleDateString('es-ES', { month: 'long', day: 'numeric', year: 'numeric' })}</span></p>
                      </div>

                      <div className="flex-1 shrink-0">
                        <div className="flex justify-between text-[11px] mb-2 font-bold uppercase tracking-widest px-1">
                          <span className="text-app-muted">Progreso</span>
                          <span className="text-indigo-600 dark:text-indigo-400">{f.progress}%</span>
                        </div>
                        <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden flex items-center shadow-inner">
                          <div className="h-full bg-indigo-500 transition-all duration-500 ease-out shadow-lg shadow-indigo-500/20" style={{ width: `${f.progress}%` }} />
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button onClick={() => setValidatingProjectId(f.id)} disabled={f.progress === 100 || validatingProjectId === f.id} className="w-10 h-10 bg-app-card hover:bg-app-card/80 border border-slate-200 dark:border-slate-700 rounded-xl flex items-center justify-center text-app-muted hover:text-indigo-500 transition-all disabled:opacity-50" title="Validar Avance">
                          <Upload className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDelete(f.id)} className="w-10 h-10 bg-app-card hover:bg-rose-500/10 border border-slate-200 dark:border-slate-700 rounded-xl flex items-center justify-center text-app-muted hover:text-rose-500 transition-all" title="Eliminar">
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* AI Validation Panel */}
                    <AnimatePresence>
                      {validatingProjectId === f.id && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="mt-4 pt-4 border-t border-slate-200/50 dark:border-slate-800/50 overflow-hidden"
                        >
                          <div className="bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl p-5 flex flex-col md:flex-row gap-6">
                            <div className="flex-1 space-y-4">
                              <div>
                                <h4 className="text-indigo-700 dark:text-indigo-400 font-bold text-sm mb-1 uppercase tracking-wider">Validación con IA</h4>
                                <p className="text-xs text-app-muted font-medium">Sube un archivo, documento o captura de tu progreso. PAUBÉLL verificará tu avance para subir tu progreso de forma automática.</p>
                              </div>
                              
                              <div className="flex flex-col gap-4">
                                <input 
                                  type="text" 
                                  placeholder="Pega un enlace (Drive, Docs, etc.) o escribe tu progreso..." 
                                  value={validationText}
                                  onChange={(e) => setValidationText(e.target.value)}
                                  className="w-full bg-app-bg border border-slate-300 dark:border-slate-700 rounded-lg px-4 py-2 text-sm text-app-text outline-none focus:border-indigo-500 transition-colors"
                                />
                                
                                <div className="flex items-center gap-3">
                                  <span className="text-xs font-bold text-app-muted uppercase tracking-widest">O</span>
                                </div>

                                <div className="flex items-center gap-3">
                                  <input type="file" accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,image/*" className="hidden" ref={fileInputRef} onChange={handleFileChange} />
                                  <button 
                                    onClick={() => fileInputRef.current?.click()}
                                    className="px-4 py-2 bg-app-card border border-slate-300 dark:border-slate-700 rounded-lg text-sm font-semibold text-app-text hover:border-indigo-500 transition-colors flex items-center gap-2 shadow-sm"
                                  >
                                    <Upload className="w-4 h-4 text-indigo-500" />
                                    Subir Archivo
                                  </button>
                                  {validationImage && <span className="text-xs text-emerald-600 dark:text-emerald-400 font-bold">✓ Archivo listo</span>}
                                </div>
                              </div>

                              {validationFeedback && (
                                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className={`p-3 rounded-lg text-sm font-medium border ${validationFeedback.isValid ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200' : 'bg-rose-50 dark:bg-rose-500/10 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200'}`}>
                                  {validationFeedback.message}
                                </motion.div>
                              )}
                            </div>

                            <div className="flex flex-col justify-end gap-2 shrink-0 md:w-32">
                              {(validationImage || validationText.trim()) && !validationFeedback?.isValid && (
                                <button 
                                  onClick={() => submitValidation(f)}
                                  disabled={isUploading}
                                  className="w-full py-2 bg-indigo-500 hover:bg-indigo-400 text-white font-bold rounded-lg text-sm shadow-md transition-all flex justify-center items-center gap-2"
                                >
                                  {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Verificar'}
                                </button>
                              )}
                              <button 
                                onClick={cancelValidation}
                                disabled={isUploading}
                                className="w-full py-2 border border-slate-300 dark:border-slate-700 text-app-muted hover:text-app-text font-bold rounded-lg text-sm transition-all"
                              >
                                Cancelar
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Panel */}
        <div className="lg:col-span-1 h-full min-h-[400px]">
          <AnimatePresence mode="wait">
            {projectMsg === 'completed' ? (
              <motion.div 
                key="success"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-indigo-50 dark:bg-indigo-950/40 relative overflow-hidden flex flex-col items-center justify-center p-8 rounded-3xl h-full border border-indigo-200/50 dark:border-indigo-500/30 shadow-[0_0_40px_rgba(129,140,248,0.2)] text-center"
              >
                 <div className="absolute inset-0 bg-indigo-500/5 blur-3xl rounded-full" />
                 
                 <div className="relative z-10 w-48 h-48 mb-6 drop-shadow-2xl">
                   <img src="/assets/mascota/pose%20victoria.svg" alt="Victoria" className="w-full h-full object-contain" />
                 </div>
                 
                 <div className="relative z-10 glassmorphism bg-white/60 dark:bg-[#1A1A2E]/60 backdrop-blur-md rounded-2xl p-6 border border-white/50 dark:border-indigo-300/20 shadow-xl">
                   <h3 className="text-2xl font-black text-indigo-700 dark:text-indigo-300 mb-3 tracking-tight">¡Lo lograste!</h3>
                   <p className="text-indigo-900 dark:text-indigo-100/90 text-sm leading-relaxed font-medium">¡Sabía que podías con este reto! No solo terminaste un trabajo, demostraste que tienes la capacidad de lograr todo lo que te propongas. Respira y disfruta este momento, ¡te lo has ganado!</p>
                 </div>
                 
                 <button onClick={() => setProjectMsg(null)} className="mt-6 relative z-10 text-xs font-bold uppercase tracking-widest text-indigo-500 hover:text-indigo-400 bg-white/50 dark:bg-black/20 px-4 py-2 rounded-full transition-colors backdrop-blur-sm">Cerrar</button>
              </motion.div>
            ) : projectMsg === 'progress' ? (
              <motion.div 
                key="progress"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-sky-50 dark:bg-sky-950/40 relative overflow-hidden flex flex-col items-center justify-center p-8 rounded-3xl h-full border border-sky-200/50 dark:border-sky-500/30 shadow-[0_0_40px_rgba(14,165,233,0.2)] text-center"
              >
                 <div className="absolute inset-0 bg-sky-500/5 blur-3xl rounded-full" />
                 
                 <div className="relative z-10 w-48 h-48 mb-6 drop-shadow-2xl">
                   <img src="/assets/mascota/pose%20victoria.svg" alt="Victoria" className="w-full h-full object-contain" />
                 </div>
                 
                 <div className="relative z-10 glassmorphism bg-white/60 dark:bg-[#1A1A2E]/60 backdrop-blur-md rounded-2xl p-6 border border-white/50 dark:border-sky-300/20 shadow-xl">
                   <h3 className="text-2xl font-black text-sky-700 dark:text-sky-300 mb-3 tracking-tight">¡Buen avance!</h3>
                   <p className="text-sky-900 dark:text-sky-100/90 text-sm leading-relaxed font-medium">¡Vas por buen camino! Cada paso cuenta, sigue así y pronto completarás esto. ¡Tú puedes!</p>
                 </div>
                 
                 <button onClick={() => setProjectMsg(null)} className="mt-6 relative z-10 text-xs font-bold uppercase tracking-widest text-sky-500 hover:text-sky-400 bg-white/50 dark:bg-black/20 px-4 py-2 rounded-full transition-colors backdrop-blur-sm">Cerrar</button>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

