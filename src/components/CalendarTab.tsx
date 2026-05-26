import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, Plus, Calendar as CalendarIcon, Check, Trash2 } from 'lucide-react';
import { format, addMonths, subMonths, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isToday } from 'date-fns';
import { es } from 'date-fns/locale';
import { getCalendarTasks, addCalendarTask, updateCalendarTask, deleteCalendarTask as removeCalendarTask } from '../lib/firebase';
import { getPauvelTip } from '../lib/gemini';
import { PaubellGuide } from './PaubellGuide';

interface PendingTask {
  id: string;
  date: Date;
  title: string;
  completed: boolean;
}

export const CalendarTab: React.FC<{ userProfile?: any }> = ({ userProfile }) => {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [tasks, setTasks] = useState<PendingTask[]>([]);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [loading, setLoading] = useState(true);
  const [tip, setTip] = useState<{text: string, mood: 'happy'|'calm'|'focus'} | null>(null);

  useEffect(() => {
    let mounted = true;
    getPauvelTip('Calendario', userProfile?.career || 'Universidad').then(res => {
      if (mounted) setTip(res);
    });
    
    const fetchTasks = async () => {
      try {
        const data = await getCalendarTasks();
        if (mounted) setTasks(data as PendingTask[]);
      } catch (e) {
        console.error("Error loading calendar tasks", e);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    fetchTasks();
    return () => { mounted = false; };
  }, []);

  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

  const days = eachDayOfInterval({
    start: startOfMonth(currentMonth),
    end: endOfMonth(currentMonth)
  });

  const selectedDateTasks = tasks.filter(t => isSameDay(t.date, selectedDate));

  const addTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    
    const taskData = {
      date: selectedDate,
      title: newTaskTitle.trim(),
      completed: false
    };
    const tempId = Date.now().toString();
    setTasks([...tasks, { id: tempId, ...taskData }]);
    setNewTaskTitle('');

    const realId = await addCalendarTask(taskData);
    if (realId) {
      setTasks(prev => prev.map(t => t.id === tempId ? { ...t, id: realId } : t));
    }
  };

  const toggleTask = async (id: string) => {
    const task = tasks.find(t => t.id === id);
    if (!task) return;

    const newCompleted = !task.completed;
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: newCompleted } : t));
    await updateCalendarTask(id, { completed: newCompleted });
  };

  const deleteTask = async (id: string) => {
    setTasks(tasks.filter(t => t.id !== id));
    await removeCalendarTask(id);
  };

  return (
    <div className="max-w-6xl mx-auto py-2 md:py-4 lg:py-6 relative h-full flex flex-col">
      {/* Soft organic background blobs */}
      <div className="absolute top-0 -left-20 w-80 h-80 bg-indigo-500/10 dark:bg-indigo-500/5 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-40 -right-20 w-96 h-96 bg-teal-500/10 dark:bg-teal-500/5 blur-[140px] rounded-full pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-4 mb-4 lg:mb-6 relative z-10 shrink-0"
      >
        <div className="w-12 h-12 lg:w-14 lg:h-14 rounded-[1.2rem] lg:rounded-[1.5rem] bg-indigo-100 dark:bg-indigo-500/10 backdrop-blur-md border border-indigo-200 dark:border-indigo-500/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shadow-xl shadow-indigo-500/5">
          <CalendarIcon className="w-6 h-6 lg:w-7 lg:h-7" />
        </div>
        <div>
          <h2 className="text-2xl lg:text-3xl font-bold text-slate-800 dark:text-slate-50 tracking-tight">Calendario</h2>
          <p className="text-slate-500 dark:text-slate-400 font-medium text-xs lg:text-sm">Visualiza y organiza tus metas futuras con claridad.</p>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 relative z-10 flex-1 min-h-0">
        {/* Main Calendar Card */}
        <div className="lg:col-span-7 bg-white/60 dark:bg-slate-900/40 backdrop-blur-xl p-5 lg:p-6 rounded-[2rem] lg:rounded-[2.5rem] shadow-xl dark:shadow-2xl border border-slate-200/50 dark:border-white/5 flex flex-col h-full relative overflow-hidden min-h-0">
          <div className="flex items-center justify-between mb-4 lg:mb-6 relative z-10">
            <div className="bg-indigo-50 dark:bg-indigo-500/20 px-4 py-2 lg:px-5 lg:py-2.5 rounded-xl lg:rounded-2xl border border-indigo-100 dark:border-indigo-500/20 backdrop-blur-md shadow-inner">
              <h3 className="text-base lg:text-lg font-bold text-indigo-600 dark:text-indigo-300 capitalize tracking-tight">
                {format(currentMonth, 'MMMM yyyy', { locale: es })}
              </h3>
            </div>
            <div className="flex gap-2 lg:gap-3">
              <button onClick={prevMonth} className="p-2 lg:p-3 rounded-xl lg:rounded-2xl bg-white dark:bg-white/5 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-white/10 hover:text-slate-900 dark:hover:text-white transition-all border border-slate-200 dark:border-white/5 active:scale-95 shadow-sm">
                <ChevronLeft className="w-4 h-4 lg:w-5 lg:h-5" />
              </button>
              <button onClick={nextMonth} className="p-2 lg:p-3 rounded-xl lg:rounded-2xl bg-white dark:bg-white/5 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-white/10 hover:text-slate-900 dark:hover:text-white transition-all border border-slate-200 dark:border-white/5 active:scale-95 shadow-sm">
                <ChevronRight className="w-4 h-4 lg:w-5 lg:h-5" />
              </button>
            </div>
          </div>
          
          <div className="grid grid-cols-7 gap-1 mb-2 lg:mb-4 text-center text-[10px] lg:text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest relative z-10">
            {['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'].map(d => <div key={d}>{d}</div>)}
          </div>
          
          <div className="grid grid-cols-7 grid-rows-[repeat(6,minmax(0,1fr))] gap-1.5 sm:gap-2 relative z-10 flex-1 min-h-[200px] mb-2">
            {Array.from({ length: days[0].getDay() }).map((_, i) => (
              <div key={`empty-${i}`} className="w-full h-full"></div>
            ))}
            {days.map((day, i) => {
              const isSel = isSameDay(selectedDate, day);
              const isTod = isToday(day);
              const dayTasks = tasks.filter(t => isSameDay(t.date, day) && !t.completed);
              const hasTasks = dayTasks.length > 0;

              return (
                <motion.button
                  key={i}
                  whileHover={{ scale: isSel ? 1 : 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setSelectedDate(day)}
                  className={`
                    w-full h-full rounded-[25%] sm:rounded-2xl lg:rounded-[1.2rem] flex flex-col items-center justify-center relative transition-all duration-300 border
                    ${isSel 
                      ? 'bg-gradient-to-br from-indigo-500 to-violet-500 text-white font-bold shadow-xl shadow-indigo-500/30 border-indigo-400/50 dark:border-white/20 z-20' 
                      : 'bg-white/80 dark:bg-white/5 border-transparent text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/10 hover:text-slate-900 dark:hover:text-slate-100 hover:border-slate-200 dark:hover:border-white/10 font-medium shadow-sm dark:shadow-none'
                    }
                    ${isTod && !isSel ? 'border-indigo-300 dark:border-indigo-500/40 text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-transparent' : ''}
                  `}
                >
                  <span className="text-sm lg:text-base">{format(day, 'd')}</span>
                  {hasTasks && !isSel && (
                    <motion.div 
                      layoutId={`task-dot-${format(day, 'yyyy-MM-dd')}`}
                      className="absolute bottom-1.5 lg:bottom-2 w-1 h-1 lg:w-1.5 lg:h-1.5 rounded-full bg-teal-500 dark:bg-teal-400 shadow-glow" 
                    />
                  )}
                  {isTod && (
                    <div className={`absolute top-1 right-1 lg:top-1.5 lg:right-1.5 w-1 h-1 rounded-full ${isSel ? 'bg-white' : 'bg-indigo-500 animate-pulse'}`} />
                  )}
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Info & Tasks Panel */}
        <div className="lg:col-span-5 flex flex-col gap-4 lg:gap-6">
          {tip && (
            <div className="bg-white/60 dark:bg-white/5 backdrop-blur-xl border border-slate-200/50 dark:border-white/5 rounded-[1.5rem] lg:rounded-[2rem] p-4 lg:p-6 flex items-center gap-4 lg:gap-5 shadow-xl shrink-0">
              <img src="/assets/mascota/pose pensativa.svg" alt="Consejo" className="w-12 h-12 lg:w-16 lg:h-16 flex-shrink-0 drop-shadow-xl object-contain" />
              <div className="space-y-1">
                <p className="text-[10px] uppercase font-black tracking-[0.2em] text-indigo-600 dark:text-indigo-400">CONSEJO DE PAUBELL</p>
                <p className="text-slate-700 dark:text-slate-300 text-xs lg:text-sm leading-relaxed italic pr-2">"{tip.text}"</p>
              </div>
            </div>
          )}

          <div className="bg-white/60 dark:bg-slate-900/40 backdrop-blur-xl p-5 lg:p-8 rounded-[2rem] lg:rounded-[2.5rem] shadow-xl dark:shadow-2xl border border-slate-200/50 dark:border-white/5 flex flex-col flex-1 relative min-h-[400px]">
            <div className="flex items-center justify-between mb-4 lg:mb-6 shrink-0">
              <h3 className="text-lg lg:text-xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-3">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                <span className="capitalize">{format(selectedDate, "d 'de' MMMM", { locale: es })}</span>
              </h3>
            </div>
            
            <div className="flex-1 overflow-y-auto pr-2 space-y-3 mb-4 lg:mb-6 custom-scrollbar min-h-0">
              {selectedDateTasks.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-slate-500 text-center px-4">
                  <div className="w-16 h-16 lg:w-20 lg:h-20 rounded-full bg-slate-100 dark:bg-white/5 flex items-center justify-center mb-4 lg:mb-6 border border-slate-200 dark:border-white/5">
                    <Check className="w-8 h-8 lg:w-10 lg:h-10 text-slate-400 dark:text-slate-700" />
                  </div>
                  <p className="text-xs lg:text-sm font-medium leading-relaxed">No tienes tareas para este día.<br/>¡Disfruta tu tiempo libre!</p>
                </div>
              ) : (
                selectedDateTasks.map(task => (
                  <motion.div 
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    key={task.id} 
                    className="group flex items-start gap-3 lg:gap-4 p-4 rounded-3xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/5 hover:bg-white dark:hover:bg-white/10 hover:border-indigo-200 dark:hover:border-indigo-500/20 transition-all relative overflow-hidden"
                  >
                    <button 
                      onClick={() => toggleTask(task.id)}
                      className={`mt-0.5 flex-shrink-0 w-5 h-5 lg:w-6 lg:h-6 rounded-full border-2 flex items-center justify-center transition-all ${task.completed ? 'bg-teal-500 border-teal-500 text-white' : 'border-slate-300 dark:border-slate-600 text-transparent hover:border-indigo-400'}`}
                    >
                      <Check className="w-3 h-3 lg:w-3.5 lg:h-3.5" />
                    </button>
                    <span className={`text-xs lg:text-sm font-medium leading-relaxed flex-1 ${task.completed ? 'line-through text-slate-400 dark:text-slate-600' : 'text-slate-800 dark:text-slate-200'}`}>
                      {task.title}
                    </span>
                    <button
                       onClick={() => deleteTask(task.id)}
                       className="p-1.5 lg:p-2 text-slate-400 dark:text-slate-500 hover:text-rose-500 dark:hover:text-rose-400 opacity-0 group-hover:opacity-100 transition-all active:scale-95"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </motion.div>
                ))
              )}
            </div>

            <form onSubmit={addTask} className="mt-auto relative group shrink-0">
              <input
                type="text"
                placeholder="Añadir una responsabilidad..."
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                className="w-full bg-white dark:bg-black/20 border border-slate-200 dark:border-white/5 rounded-2xl px-5 py-3 lg:px-6 lg:py-4 text-xs lg:text-sm font-medium outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-600 transition-all pr-14 lg:pr-16 shadow-inner"
              />
              <button 
                type="submit" 
                disabled={!newTaskTitle.trim()}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 lg:p-3 bg-indigo-600 dark:bg-indigo-500 hover:bg-indigo-500 disabled:opacity-30 disabled:grayscale text-white rounded-xl transition-all shadow-md active:scale-95"
              >
                <Plus className="w-4 h-4 lg:w-5 lg:h-5" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
