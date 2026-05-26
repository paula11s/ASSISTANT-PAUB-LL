import React, { useState, useEffect, useCallback, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { AlarmClock, X, Plus, Pencil, RotateCcw, Volume2, VolumeX, Upload, Bell } from 'lucide-react';

export interface ScheduledNotification {
  id: string;
  title: string;
  message: string;
  scheduledAt: number;
  repeat: 'none' | 'daily' | 'weekly';
  repeatMinutes: number | null;
  sound: boolean;
  soundRepeat: number;
  fired: boolean;
  createdAt: number;
  customSoundData?: string | null;
  purpose?: string;
  soundType?: string;
}

export interface ActiveToast {
  id: string;
  title: string;
  message: string;
  sound: boolean;
  soundRepeat: number;
  customSoundData?: string | null;
  soundType?: string;
}

export function playSuccessChime() {
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    
    // Upward bright arpeggio
    const playNote = (freq: number, startTime: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + startTime);
      
      gain.gain.setValueAtTime(0, ctx.currentTime + startTime);
      gain.gain.linearRampToValueAtTime(0.2, ctx.currentTime + startTime + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + startTime + 0.3);
      
      osc.start(ctx.currentTime + startTime);
      osc.stop(ctx.currentTime + startTime + 0.35);
    };

    playNote(523.25, 0); // C5
    playNote(659.25, 0.1); // E5
    playNote(783.99, 0.2); // G5
    playNote(1046.50, 0.3); // C6

    setTimeout(() => ctx.close().catch(() => {}), 1000);
  } catch {}
}

function playCalmAlarm(times = 3, customSoundData?: string | null, soundType: string = 'tibetan') {
  if (customSoundData) {
    try {
      const audio = new Audio(customSoundData);
      
      let playCount = 0;
      const playSequence = () => {
        audio.play().catch(() => {});
        playCount++;
        audio.onended = () => {
          if (playCount < times) {
             playSequence();
          }
        };
      };
      playSequence();
      return;
    } catch {}
  }

  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();

    if (soundType === 'marimba') {
      const playNote = (freq: number, t: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        osc.connect(gain);
        gain.connect(ctx.destination);
        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(0.4, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
        osc.start(t);
        osc.stop(t + 0.5);
      };
      for (let r = 0; r < times; r++) {
         const base = ctx.currentTime + r * 1.5;
         playNote(392.00, base); // G4
         playNote(523.25, base + 0.15); // C5
         playNote(659.25, base + 0.3); // E5
      }
      setTimeout(() => ctx.close().catch(() => {}), times * 1500 + 1000);
      return;
    }

    if (soundType === 'pad') {
      for (let r = 0; r < times; r++) {
         const base = ctx.currentTime + r * 3;
         const freqs = [261.63, 329.63, 392.00]; // C major chord
         freqs.forEach(freq => {
           const osc = ctx.createOscillator();
           const gain = ctx.createGain();
           osc.type = 'sine';
           osc.frequency.value = freq;
           osc.connect(gain);
           gain.connect(ctx.destination);
           gain.gain.setValueAtTime(0, base);
           gain.gain.linearRampToValueAtTime(0.15, base + 1);
           gain.gain.linearRampToValueAtTime(0, base + 2.5);
           osc.start(base);
           osc.stop(base + 2.5);
         });
      }
      setTimeout(() => ctx.close().catch(() => {}), times * 3000 + 1000);
      return;
    }

    if (soundType === 'sparkle') {
      for (let r = 0; r < times; r++) {
         const base = ctx.currentTime + r * 2;
         const freqs = [1046.50, 1318.51, 1567.98, 2093.00]; 
         freqs.forEach((freq, i) => {
           const t = base + i * 0.1;
           const osc = ctx.createOscillator();
           const gain = ctx.createGain();
           osc.type = 'triangle';
           osc.frequency.value = freq;
           osc.connect(gain);
           gain.connect(ctx.destination);
           gain.gain.setValueAtTime(0, t);
           gain.gain.linearRampToValueAtTime(0.1, t + 0.02);
           gain.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
           osc.start(t);
           osc.stop(t + 0.3);
         });
      }
      setTimeout(() => ctx.close().catch(() => {}), times * 2000 + 1000);
      return;
    }

    // Calm default sound: Tibetan bowl
    const ROUND = 2.5; 
    
    for (let r = 0; r < times; r++) {
      const base = ctx.currentTime + r * ROUND;
      
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(261.63, base); // C4
      
      gain1.gain.setValueAtTime(0, base);
      gain1.gain.linearRampToValueAtTime(0.3, base + 0.5);
      gain1.gain.exponentialRampToValueAtTime(0.01, base + 2.0);
      
      osc1.start(base);
      osc1.stop(base + 2.1);

      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.connect(gain2);
      gain2.connect(ctx.destination);

      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(261.63 * 1.5, base);

      gain2.gain.setValueAtTime(0, base);
      gain2.gain.linearRampToValueAtTime(0.1, base + 0.7);
      gain2.gain.exponentialRampToValueAtTime(0.005, base + 2.2);

      osc2.start(base);
      osc2.stop(base + 2.3);
    }
    setTimeout(() => ctx.close().catch(() => {}), (times * ROUND + 1) * 1000);
  } catch {}
}


const NOTIF_STORAGE_KEY = 'paubell-notifications';

function loadNotifications(): ScheduledNotification[] {
  try {
    const v = localStorage.getItem(NOTIF_STORAGE_KEY);
    if (!v) return [];
    const parsed = JSON.parse(v);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveNotifications(list: ScheduledNotification[]) {
  localStorage.setItem(NOTIF_STORAGE_KEY, JSON.stringify(list));
}

async function getActiveSW(): Promise<ServiceWorker | null> {
  if (!('serviceWorker' in navigator)) return null;
  try {
    const reg = await navigator.serviceWorker.ready;
    return reg.active;
  } catch {
    return null;
  }
}

async function scheduleViaSW(notif: ScheduledNotification) {
  const sw = await getActiveSW();
  sw?.postMessage({ type: 'SCHEDULE_NOTIFICATION', notification: notif });
}

async function cancelViaSW(notifId: string) {
  const sw = await getActiveSW();
  sw?.postMessage({ type: 'CANCEL_NOTIFICATION', notifId });
}

function NotifToast({ toast, onDismiss }: { toast: ActiveToast; onDismiss: (id: string) => void }) {
  useEffect(() => {
    if (toast.sound) playCalmAlarm(toast.soundRepeat ?? 3, toast.customSoundData, toast.soundType);
  }, [toast.id, toast.sound, toast.soundRepeat, toast.customSoundData, toast.soundType]);

  return (
    <motion.div
      className="relative overflow-hidden flex items-start gap-3 p-4 w-full bg-slate-900/95 dark:bg-slate-900/80 backdrop-blur-2xl border border-indigo-500/30 rounded-2xl shadow-[0_8px_32px_rgba(0,0,0,0.5)] z-[99999] pointer-events-auto"
      initial={{ opacity: 0, y: -72, scale: 0.88 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -48, scale: 0.9 }}
      transition={{ type: 'spring', stiffness: 420, damping: 30 }}
    >
      <div className="absolute inset-0 rounded-2xl border-2 border-indigo-500/30 pointer-events-none animate-ping opacity-20" />
      <div className="flex items-center justify-center w-12 h-12 shrink-0 bg-transparent rounded-xl" style={{ animation: 'notif-bell-shake 2s infinite ease' }}>
        <img src="/assets/mascota/asistente.svg" alt="Asistente" className="w-full h-full object-contain drop-shadow" />
      </div>
      <div className="flex-1 min-w-0 pr-4 mt-0.5">
        <div className="text-sm font-bold text-slate-100 uppercase tracking-wide mb-1">{toast.title}</div>
        {toast.message && <div className="text-xs font-medium text-slate-300 leading-relaxed">{toast.message}</div>}
      </div>
      <button 
        className="absolute top-2 right-2 p-1.5 text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-lg transition-colors" 
        onClick={() => onDismiss(toast.id)}
      >
        <X size={16} />
      </button>
    </motion.div>
  );
}

export function NotifOverlay({ toasts, onDismiss }: { toasts: ActiveToast[]; onDismiss: (id: string) => void }) {
  if (typeof document === 'undefined') return null;
  return createPortal(
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[99999] flex flex-col items-center gap-3 pointer-events-none w-[min(420px,90vw)]">
      <AnimatePresence mode="sync">
        {toasts.map(t => (
          <NotifToast key={t.id} toast={t} onDismiss={onDismiss} />
        ))}
      </AnimatePresence>
    </div>,
    document.body
  );
}

export function NotificationCenter({ onFireToast }: { onFireToast: (toast: ActiveToast) => void }) {
  const [notifications, setNotifications] = useState<ScheduledNotification[]>(loadNotifications());
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingNotif, setEditingNotif] = useState<ScheduledNotification | null>(null);
  const [permError, setPermError] = useState(false);
  
  const [permissionState, setPermissionState] = useState<NotificationPermission>('default');
  
  useEffect(() => {
    try {
      if ('Notification' in window) {
        setPermissionState(Notification.permission);
      }
    } catch (e) {
      console.warn("Notification permission access error:", e);
      setPermissionState('default');
    }
  }, []);

  const requestPermission = async () => {
    try {
      if (!('Notification' in window)) {
        setPermError(true);
        return;
      }
      const perm = await Notification.requestPermission();
      setPermissionState(perm);
      if (perm === 'granted' && 'serviceWorker' in navigator) {
        setPermError(false);
        try {
          await navigator.serviceWorker.register('/notification-sw.js');
          const pending = loadNotifications().filter(n => !n.fired && n.scheduledAt > Date.now());
          for (const n of pending) await scheduleViaSW(n);
        } catch (swErr) {
          console.warn("SW Registration Error:", swErr);
        }
      } else if (perm !== 'granted') {
         setPermError(true);
      }
    } catch (e) {
      console.error(e);
      setPermError(true);
    }
  };

  useEffect(() => {
    saveNotifications(notifications);
  }, [notifications]);

  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;
    const handler = (event: MessageEvent) => {
      if (event.data?.type === 'NOTIFICATION_FIRED') {
        const { notifId } = event.data;
        setNotifications(prev =>
          prev.map(n => n.id === notifId && !n.fired ? { ...n, fired: true } : n)
        );
      }
    };
    navigator.serviceWorker.addEventListener('message', handler);
    return () => navigator.serviceWorker.removeEventListener('message', handler);
  }, []);

  useEffect(() => {
    const fireNative = (notif: ScheduledNotification) => {
      if (!('Notification' in window) || Notification.permission !== 'granted') return;
      navigator.serviceWorker?.ready.then(reg => {
        reg.showNotification(notif.title, {
          body: notif.message || undefined,
          icon: '/icon-192.svg',
          badge: '/icon-192.svg',
          tag: notif.id,
          requireInteraction: true,
          vibrate: [200, 100, 200],
          data: { notifId: notif.id },
        } as NotificationOptions).catch(() => {
          new Notification(notif.title, { body: notif.message || undefined, icon: '/icon-192.svg' });
        });
      }).catch(() => {
        new Notification(notif.title, { body: notif.message || undefined, icon: '/icon-192.svg' });
      });
    };

    const interval = setInterval(() => {
      const now = Date.now();
      setNotifications(prev => {
        let changed = false;
        const currentList = Array.isArray(prev) ? prev : [];
        const next = currentList.map(n => {
          if (!n.fired && n.scheduledAt <= now) {
            changed = true;
            onFireToast({ id: n.id, title: n.title, message: n.message, sound: n.sound, soundRepeat: n.soundRepeat ?? 3, customSoundData: n.customSoundData });
            fireNative(n);

            if (n.repeatMinutes != null) {
              return { ...n, scheduledAt: n.scheduledAt + n.repeatMinutes * 60000 };
            }
            if (n.repeat === 'none') return { ...n, fired: true };
            const delta = n.repeat === 'daily' ? 86400000 : 604800000;
            return { ...n, scheduledAt: n.scheduledAt + delta };
          }
          return n;
        });
        if (changed) {
           const pending = next.filter(n => !n.fired && n.scheduledAt > now);
           saveNotifications(next);
        }
        return changed ? next : currentList;
      });
    }, 10000);
    return () => clearInterval(interval);
  }, [onFireToast]);

  const removeNotif = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
    cancelViaSW(id);
  };

  const handleEdit = (n: ScheduledNotification) => {
    setEditingNotif(n);
    setIsFormOpen(true);
  };

  const pending = (notifications || []).filter(n => !n.fired).sort((a,b) => a.scheduledAt - b.scheduledAt);
  const history = (notifications || []).filter(n => n.fired).sort((a,b) => b.scheduledAt - a.scheduledAt).slice(0, 10);

  return (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-[#0B0F19] border-t border-slate-200 dark:border-slate-800">
      
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shadow-sm shrink-0">
        <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <AlarmClock size={16} className="text-indigo-500" /> MIS RECORDATORIOS
        </h3>
        <button 
          onClick={() => { setEditingNotif(null); setIsFormOpen(!isFormOpen); }}
          className="p-1.5 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 rounded-lg hover:bg-indigo-500/20 transition-colors"
        >
          {isFormOpen ? <X size={16}/> : <Plus size={16}/>}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 custom-scrollbar">
        {permissionState !== 'granted' && (
          <div className="bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/20 p-4 rounded-2xl mb-6 shadow-sm">
            <h4 className="text-xs font-bold text-indigo-700 dark:text-indigo-400 uppercase tracking-widest mb-2 flex items-center gap-2"><Bell size={14}/> Permiso</h4>
            <p className="text-sm text-slate-700 dark:text-slate-300 mb-3 font-medium leading-relaxed">
              PAUBÉLL quiere acompañarte sin presiones. Activa las notificaciones para recibir recordatorios amables sobre tu bienestar y salud diaria.
            </p>
            <button onClick={requestPermission} className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-md transition-colors active:scale-95">
              Conceder Permiso
            </button>
            {permError && (
              <div className="mt-3 text-[10px] sm:text-xs text-rose-600 dark:text-rose-400 font-bold bg-rose-100 dark:bg-rose-500/10 p-3 rounded-lg border border-rose-200 dark:border-rose-500/20 leading-relaxed">
                ⚠️ Permiso bloqueado. Si estás en una vista integrada,{` `}
                <a href={window.location.href} target="_blank" rel="noopener noreferrer" className="underline text-indigo-600 dark:text-indigo-400">
                  abre la app en una nueva pestaña aquí
                </a>
                {` `}para poder configurarlo.
              </div>
            )}
          </div>
        )}

        {isFormOpen ? (
          <NotifForm 
            prefill={editingNotif}
            onSave={(notif) => {
              setNotifications(prev => {
                const next = prev.filter(n => n.id !== notif.id);
                return [...next, notif];
              });
              scheduleViaSW(notif);
              setIsFormOpen(false);
              setEditingNotif(null);
            }}
            onCancel={() => {
              setIsFormOpen(false);
              setEditingNotif(null);
            }}
          />
        ) : (
          <div className="space-y-6">
            <div className="bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200/50 dark:border-indigo-800/50 rounded-2xl p-4 flex flex-col md:flex-row items-center gap-4 relative overflow-hidden shadow-sm">
               <div className="w-20 h-20 md:w-24 md:h-24 shrink-0 drop-shadow-md z-10">
                 <img src="/assets/mascota/pose%20pensativa.svg" alt="Mascota pensativa" className="w-full h-full object-contain" />
               </div>
               <div className="flex-1 text-center md:text-left z-10">
                 <p className="text-sm font-bold text-indigo-900 dark:text-indigo-100 font-serif italic">"¿A qué hora prefieres que te ayude a enfocarte hoy? Programa un respiro estratégico."</p>
               </div>
               <div className="absolute top-0 right-0 w-32 h-32 bg-white/40 dark:bg-black/10 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none"></div>
            </div>

            <div>
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Pendientes</h4>
              {pending.length === 0 ? (
                <p className="text-sm text-slate-400 font-medium italic">No hay recordatorios activos.</p>
              ) : (
                <div className="space-y-2">
                  {pending.map(n => (
                    <div key={n.id} className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/5 p-3 rounded-xl flex items-center justify-between shadow-sm">
                      <div className="flex-1 min-w-0 pr-3">
                        <div className="text-sm font-bold text-slate-800 dark:text-slate-200 truncate">{n.title}</div>
                        <div className="text-xs text-indigo-600 dark:text-indigo-400 font-medium mt-0.5">
                          {new Date(n.scheduledAt).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button onClick={() => handleEdit(n)} className="p-2 text-slate-400 hover:text-indigo-500 transition-colors bg-slate-50 dark:bg-black/20 rounded-lg"><Pencil size={14}/></button>
                        <button onClick={() => removeNotif(n.id)} className="p-2 text-slate-400 hover:text-rose-500 transition-colors bg-slate-50 dark:bg-black/20 rounded-lg"><X size={14}/></button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {history.length > 0 && (
              <div>
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Anteriores</h4>
                <div className="space-y-2 opacity-70">
                  {history.map(n => (
                    <div key={n.id} className="bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-transparent p-3 rounded-xl flex items-center justify-between">
                      <div className="flex-1 min-w-0 pr-3">
                        <div className="text-sm font-medium text-slate-600 dark:text-slate-400 truncate">{n.title}</div>
                      </div>
                      <button onClick={() => handleEdit(n)} className="p-2 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 rounded-lg shrink-0 transition-colors" title="Reactivar">
                        <RotateCcw size={14}/>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

const MOTIVATING_FRASES: Record<string, { title: string, message: string }[]> = {
  'pausa': [
    { title: "Respira, lo mereces", message: "Es un buen momento para estirar el cuerpo y liberar la tensión." },
    { title: "Descanso visual", message: "Aleja la mirada de la pantalla 20 segundos para relajar tus ojos y mente." },
    { title: "Pausa activa", message: "Levántate y da unos pasos. El movimiento renueva tu creatividad." },
    { title: "Momento Zen", message: "Cierra los ojos un minuto. Conecta con tu respiración y encuentra tu centro." }
  ],
  'agua': [
    { title: "Tiempo de hidratarse", message: "Un vaso de agua fresca revitaliza tu mente y tu cuerpo." },
    { title: "Nuevas energías", message: "Beber agua te ayudará a mantener tu foco y bienestar físico intactos." }
  ],
  'mental': [
    { title: "Cuidado Emocional", message: "¿Qué tal un pequeño escaneo de cómo te sientes ahora? Date permiso para sentir." },
    { title: "Pensamiento Positivo", message: "Recuerda que cada pequeño paso cuenta. Eres capaz de lograrlo." },
    { title: "Descompresión Mental", message: "Suelta los pensamientos que te agobian. Concéntrate solo en el momento presente." }
  ],
  'fin': [
    { title: "Cierre de jornada", message: "¡Gran progreso hoy! Es hora de desconectar para cuidar tu bienestar mental." },
    { title: "Misión cumplida", message: "Aprovecha para descansar, salir a caminar y disfrutar tu tiempo libre." }
  ],
  'comida': [
    { title: "Nutre tu cuerpo", message: "Una pausa para comer saludablemente y volver con energía renovada." },
    { title: "Momento de saborear", message: "Disfruta de tus alimentos con tranquilidad, estás cuidando de ti." }
  ],
  'general': [
    { title: "Punto de chequeo", message: "Vas muy bien, recuerda que la prioridad número uno eres tú." },
    { title: "Sigue así", message: "Un pasito más hacia delante, llevando un ritmo sano." }
  ]
};

const SOUND_TYPES = [
  { id: 'tibetan', name: 'Cuenco Tibetano (Calma profunda)' },
  { id: 'marimba', name: 'Marimba Suave (Estimulante)' },
  { id: 'pad', name: 'Ondas de Calma (Ambiental)' },
  { id: 'sparkle', name: 'Destellos (Atención dulce)' },
];

function NotifForm({ prefill, onSave, onCancel }: { 
  prefill: ScheduledNotification | null;
  onSave: (n: ScheduledNotification) => void;
  onCancel: () => void;
}) {
  const [purpose, setPurpose] = useState(prefill?.purpose || 'general');
  const [soundType, setSoundType] = useState(prefill?.soundType || 'tibetan');
  
  const [dateStr, setDateStr] = useState(() => {
    const d = (prefill?.scheduledAt && prefill.scheduledAt > Date.now())
      ? new Date(prefill.scheduledAt)
      : new Date(Date.now() + 5 * 60 * 1000); 
    const dt = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
    return dt.toISOString().slice(0, 16);
  });

  const [repeat, setRepeat] = useState<'none' | 'daily' | 'weekly'>(prefill?.repeat || 'none');
  const [repeatMinutes, setRepeatMinutes] = useState<number | null>(prefill?.repeatMinutes || null);
  
  const [sound, setSound] = useState(prefill?.sound ?? true);
  const [soundRepeat, setSoundRepeat] = useState(prefill?.soundRepeat || 3);
  const [customSoundData, setCustomSoundData] = useState<string | null>(prefill?.customSoundData || null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleCustomAudio = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        if (evt.target?.result) {
          setCustomSoundData(evt.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const sched = new Date(dateStr).getTime();
    if (sched <= Date.now()) {
      alert('La fecha de programación debe ser en el futuro.');
      return;
    }

    let t = prefill?.title || '';
    let m = prefill?.message || '';

    // Generate random phrase if purpose changed or it's new
    if (!prefill || prefill.purpose !== purpose || !prefill.title) {
        const phrases = MOTIVATING_FRASES[purpose] || MOTIVATING_FRASES['general'];
        const p = phrases[Math.floor(Math.random() * phrases.length)];
        t = p.title;
        m = p.message;
    }

    const n: ScheduledNotification = {
      id: prefill?.id || (window.crypto?.randomUUID ? window.crypto.randomUUID() : Math.random().toString(36).substring(2, 15)),
      title: t,
      message: m,
      scheduledAt: sched,
      repeat,
      repeatMinutes,
      sound,
      soundRepeat,
      fired: false,
      createdAt: prefill?.createdAt || Date.now(),
      customSoundData,
      purpose,
      soundType
    };
    onSave(n);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
      
      <div className="space-y-1.5">
        <label className="text-xs font-bold text-slate-500 uppercase tracking-widest pl-1">Motivo de la Alarma</label>
        <select 
          required 
          value={purpose} 
          onChange={e => setPurpose(e.target.value)}
          className="w-full bg-white dark:bg-black/20 border border-slate-200 dark:border-white/5 rounded-xl px-4 py-3 text-sm font-medium outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 text-slate-800 dark:text-slate-100 transition-all shadow-sm appearance-none"
        >
          <option value="general">Recordatorio General</option>
          <option value="pausa">Pausa Activa / Estirar</option>
          <option value="mental">Salud Mental y Emocional</option>
          <option value="agua">Hidratarse (Agua)</option>
          <option value="comida">Comidas / Snack</option>
          <option value="fin">Finalizar Sesión (Desconectar)</option>
        </select>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-bold text-slate-500 uppercase tracking-widest pl-1">Día y Hora</label>
        <input 
          type="datetime-local" 
          required 
          value={dateStr}
          onChange={e => setDateStr(e.target.value)}
          className="w-full bg-white dark:bg-black/20 border border-slate-200 dark:border-white/5 rounded-xl px-4 py-3 text-sm font-medium outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 text-slate-800 dark:text-slate-100 transition-all shadow-sm color-scheme-light dark:color-scheme-dark"
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-bold text-slate-500 uppercase tracking-widest pl-1">¿Repetir?</label>
        <select 
          value={repeatMinutes ? `min_${repeatMinutes}` : repeat}
          onChange={e => {
            const v = e.target.value;
            if (v.startsWith('min_')) {
              setRepeatMinutes(parseInt(v.replace('min_',''),10));
              setRepeat('none');
            } else {
              setRepeatMinutes(null);
              setRepeat(v as any);
            }
          }}
          className="w-full bg-white dark:bg-black/20 border border-slate-200 dark:border-white/5 rounded-xl px-4 py-3 text-sm font-medium outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 text-slate-800 dark:text-slate-100 transition-all shadow-sm appearance-none"
        >
          <option value="none" className="bg-white dark:bg-slate-800">Solo una vez</option>
          <option value="daily" className="bg-white dark:bg-slate-800">Cada día</option>
          <option value="weekly" className="bg-white dark:bg-slate-800">Cada semana</option>
          <option value="min_custom" className="bg-white dark:bg-slate-800">Intervalo de minutos...</option>
        </select>
      </div>

      {repeatMinutes !== null && (
        <div className="flex flex-wrap gap-2 pt-1">
          {[15, 30, 45, 60, 90, 120].map(m => (
            <button
              key={m} type="button"
              onClick={() => setRepeatMinutes(m)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${repeatMinutes === m ? 'bg-indigo-500 text-white' : 'bg-slate-200 dark:bg-white/10 text-slate-600 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-white/20'}`}
            >
              {m} min
            </button>
          ))}
        </div>
      )}

      <div className="bg-slate-100 dark:bg-white/5 p-4 rounded-xl space-y-4 border border-slate-200 dark:border-transparent mt-2">
        <div className="flex items-center justify-between">
          <label className="text-sm font-bold text-slate-700 dark:text-slate-200 flex items-center gap-2">
            {sound ? <Volume2 size={16} className="text-indigo-500"/> : <VolumeX size={16} className="text-slate-400"/>}
            Sonido Zen
          </label>
          <button 
            type="button" 
            onClick={() => setSound(!sound)}
            className={`w-10 h-5 rounded-full relative transition-colors ${sound ? 'bg-indigo-500' : 'bg-slate-300 dark:bg-slate-700'}`}
          >
            <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-sm transition-all ${sound ? 'left-5' : 'left-1'}`} />
          </button>
        </div>

        {sound && (
          <div className="space-y-3 pt-2">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest pl-1">Tipo de Sonido</label>
              <select 
                value={soundType} 
                onChange={e => setSoundType(e.target.value)}
                className="w-full bg-white dark:bg-black/20 border border-slate-200 dark:border-white/5 rounded-xl px-4 py-2.5 text-sm font-medium outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 text-slate-800 dark:text-slate-100 transition-all shadow-sm appearance-none"
              >
                {SOUND_TYPES.map(t => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </div>
            <div className="text-xs font-bold text-slate-500 uppercase tracking-widest pl-1 mt-1">Duración (Reverberaciones)</div>
            <div className="flex items-center gap-4">
              <span className="text-xs font-bold text-slate-400 w-4 text-center">1</span>
              <input 
                type="range" min="1" max="10" 
                value={soundRepeat} 
                onChange={e => setSoundRepeat(parseInt(e.target.value, 10))}
                className="flex-1 accent-indigo-500"
              />
              <span className="text-xs font-bold text-slate-400 w-4 text-center">10</span>
            </div>
            
            <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
               <div className="mb-2 text-xs font-medium text-slate-500 dark:text-slate-400 leading-snug">Se solicitará permiso de acceso multimedia únicamente para cargar tu pista relajante preferida localmente.</div>
               <button type="button" onClick={() => fileInputRef.current?.click()} className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-dashed border-indigo-300 dark:border-indigo-500/50 text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/5 hover:bg-indigo-100 dark:hover:bg-indigo-500/10 transition-colors text-xs font-bold">
                 <Upload size={14} /> {customSoundData ? 'Cambiar Sonido Personalizado' : 'Cargar Sonido Propio (MP3/WAV)'}
               </button>
               {customSoundData && <div className="text-[10px] text-center text-teal-600 dark:text-teal-400 font-bold mt-2 uppercase tracking-wide">Sonido cargado listo para usar</div>}
               <input type="file" ref={fileInputRef} hidden accept="audio/*" onChange={handleCustomAudio} />
            </div>
          </div>
        )}
      </div>

      <div className="flex gap-3 pt-4">
        <button type="button" onClick={onCancel} className="flex-1 py-3 bg-slate-200 dark:bg-white/10 hover:bg-slate-300 dark:hover:bg-white/20 text-slate-700 dark:text-slate-200 rounded-xl font-bold transition-colors text-sm">
          Cancelar
        </button>
        <button type="submit" className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold transition-colors shadow-md shadow-indigo-200 dark:shadow-indigo-900/20 active:scale-95 text-sm">
          Guardar
        </button>
      </div>

    </form>
  );
}
