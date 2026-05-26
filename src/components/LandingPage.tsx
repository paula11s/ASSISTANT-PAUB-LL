import React from 'react';
import { motion } from 'motion/react';
import { Palette, Sparkles, BatteryFull, AlarmClock, ClipboardList, CheckCircle2, Heart, ArrowDown, MessageCircle, CalendarRange, Settings2 } from 'lucide-react';

export const LandingPage: React.FC<{
  onStart: () => void;
  onInstall: () => void;
}> = ({ onStart, onInstall }) => {
  return (
    <div className="min-h-screen bg-[#FAFAFA] dark:bg-[#0A0D14] text-slate-900 dark:text-slate-100 font-sans overflow-x-hidden relative">
      <div className="fixed inset-0 pointer-events-none -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-100/40 via-[#FAFAFA] to-teal-50/40 dark:from-indigo-900/20 dark:via-[#0A0D14] dark:to-teal-900/20" />
      
      {/* 1. HÉROE / BIENVENIDA */}
      <section className="relative min-h-screen flex flex-col overflow-hidden">
        {/* Soft background shape */}
        <div className="absolute top-[-10%] right-[-5%] w-[60vw] h-[60vw] max-w-[800px] max-h-[800px] bg-indigo-200/30 dark:bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[50vw] h-[50vw] max-w-[600px] max-h-[600px] bg-teal-200/20 dark:bg-teal-500/10 rounded-full blur-[100px] pointer-events-none" />

        {/* Navbar-like logo position */}
        <div className="w-full p-8 lg:px-12 lg:pt-12 lg:pb-0 z-50 shrink-0 flex items-center gap-3">
          <img src="/assets/mascota/icono.svg" alt="PAUBÉLL Icono" className="w-10 h-10 lg:w-12 lg:h-12 object-contain drop-shadow-sm" />
          <h1 className="text-3xl lg:text-4xl font-extrabold tracking-[0.2em] text-indigo-600 dark:text-indigo-400 uppercase drop-shadow-sm">PAUBÉLL</h1>
        </div>

        <div className="max-w-7xl mx-auto w-full px-6 lg:px-12 flex-1 grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-8 relative z-10 items-center pb-16 lg:pb-24">
          
          {/* Left: Text & Actions */}
          <div className="flex flex-col justify-center items-start pt-12 lg:pt-0">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="px-4 py-2 bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 rounded-full font-bold text-xs tracking-widest mb-6 lg:mb-8 border border-indigo-200 dark:border-indigo-500/30"
            >
              INTRODUCIENDO PAUBÉLL
            </motion.div>
            
            <motion.h2 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.05, ease: "easeOut" }}
              className="text-5xl lg:text-7xl font-extrabold tracking-tight text-slate-800 dark:text-slate-50 leading-[1.1] mb-6"
            >
              Organiza tu día<br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 to-teal-400">al ritmo de tu bienestar.</span>
            </motion.h2>
            
            <motion.p 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.1, ease: "easeOut" }}
              className="text-lg lg:text-xl text-slate-500 dark:text-slate-400 leading-relaxed mb-10 max-w-lg"
            >
              <strong className="text-indigo-600 dark:text-indigo-300">PAUBÉLL</strong> es un asistente inteligente que une tus tareas diarias con tu salud emocional. Sincronizado de forma segura con tu cuenta de Google para organizar todos los aspectos de tu vida en un solo lugar. Avanza sin presiones y con total serenidad.
            </motion.p>
            
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
              className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto"
            >
              <button 
                onClick={onStart}
                className="px-8 py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-3xl transition-all duration-500 ease-in-out shadow-lg hover:shadow-indigo-500/30 transform hover:-translate-y-1"
              >
                Probar la App
              </button>
              <button 
                onClick={onInstall}
                className="px-8 py-4 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 font-bold rounded-3xl transition-all duration-500 ease-in-out border border-indigo-500/20 backdrop-blur-md"
              >
                Instalar App
              </button>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
              className="mt-12 flex items-center gap-3 text-slate-500 dark:text-slate-400 font-bold cursor-pointer hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors group"
              onClick={() => {
                document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              <span className="text-xs uppercase tracking-widest">Descubre cómo funciona</span>
              <ArrowDown className="w-4 h-4 animate-bounce" />
            </motion.div>
          </div>

          {/* Right: Abstract shapes / visual */}
          <div className="relative h-[50vh] lg:h-auto flex items-center justify-center pointer-events-none">
            {/* Floating abstract organic shapes */}
            <motion.div
              animate={{ y: [0, -15, 0], scale: [1, 1.02, 1] }}
              transition={{ repeat: Infinity, duration: 10, ease: "easeInOut" }}
              className="relative w-64 h-64 lg:w-[28rem] lg:h-[28rem] rounded-[2rem] bg-white/40 dark:bg-white/5 backdrop-blur-2xl shadow-2xl border border-white/60 dark:border-white/10 flex items-center justify-center overflow-hidden"
            >
               <div className="absolute top-10 -left-10 w-40 h-40 bg-indigo-300/40 dark:bg-indigo-500/20 rounded-full blur-2xl" />
               <div className="absolute bottom-10 -right-10 w-40 h-40 bg-teal-300/40 dark:bg-teal-500/20 rounded-full blur-2xl" />
               
               <div className="z-10 text-center flex flex-col items-center drop-shadow-2xl">
                  <img src="/assets/mascota/para-portada.svg" alt="PAUBÉLL" className="w-48 h-48 lg:w-64 lg:h-64 object-contain drop-shadow-lg" />
               </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. CARACTERÍSTICAS */}
      <section id="features" className="py-32 px-6 lg:px-12 max-w-7xl mx-auto relative z-20">
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-10%' }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="text-center mb-24"
        >
          <h2 className="text-3xl lg:text-5xl font-bold text-slate-800 dark:text-slate-100 tracking-tight">
            Descubre tu espacio de calma
          </h2>
        </motion.div>

        <div className="space-y-32 lg:space-y-48">
          
          {/* Feature 1 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            <motion.div 
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-20%' }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="order-2 lg:order-1"
            >
              <h3 className="text-2xl lg:text-3xl font-bold mb-4 flex items-center gap-4 text-slate-800 dark:text-slate-100">
                <div className="p-3 bg-teal-100 dark:bg-teal-500/20 text-teal-600 dark:text-teal-400 rounded-2xl">
                  <BatteryFull className="w-6 h-6" />
                </div>
                Check-in de Bienestar
              </h3>
              <p className="text-lg text-slate-500 dark:text-slate-400 leading-relaxed max-w-md">
                Antes de empezar, cuéntanos cómo está tu energía hoy.
              </p>
            </motion.div>
            <motion.div 
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-20%' }}
              transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
              className="order-1 lg:order-2 w-full min-h-[400px] lg:min-h-[500px] rounded-[2.5rem] bg-indigo-50 dark:bg-slate-800/50 border border-indigo-100 dark:border-white/5 shadow-2xl shadow-indigo-500/10 flex items-center justify-center p-8 transition-all duration-500 hover:shadow-indigo-500/20"
            >
              <div className="w-full h-full min-h-[300px] lg:min-h-[400px] rounded-2xl border-2 border-dashed border-indigo-200 dark:border-slate-600 flex items-center justify-center bg-white/40 dark:bg-black/10 text-slate-400">
                [Captura Batería o Login de Google]
              </div>
            </motion.div>
          </div>

          {/* Feature 2 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            <motion.div 
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-20%' }}
              transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
              className="w-full min-h-[400px] lg:min-h-[500px] rounded-[2.5rem] bg-indigo-50 dark:bg-slate-800/50 border border-indigo-100 dark:border-white/5 shadow-2xl shadow-indigo-500/10 flex items-center justify-center p-8 transition-all duration-500 hover:shadow-indigo-500/20"
            >
              <div className="w-full h-full min-h-[300px] lg:min-h-[400px] rounded-2xl border-2 border-dashed border-indigo-200 dark:border-slate-600 flex items-center justify-center bg-white/40 dark:bg-black/10 text-slate-400">
                [Captura Tareas]
              </div>
            </motion.div>
            <motion.div 
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-20%' }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            >
              <h3 className="text-2xl lg:text-3xl font-bold mb-4 flex items-center gap-4 text-slate-800 dark:text-slate-100">
                <div className="p-3 bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 rounded-2xl">
                  <ClipboardList className="w-6 h-6" />
                </div>
                Tareas sin estrés
              </h3>
              <p className="text-lg text-slate-500 dark:text-slate-400 leading-relaxed max-w-md">
                Anota lo que debes hacer. Si estás cansado, te ayudamos a bajar el ritmo.
              </p>
            </motion.div>
          </div>

          {/* Feature 3 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            <motion.div 
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-20%' }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="order-2 lg:order-1"
            >
              <h3 className="text-2xl lg:text-3xl font-bold mb-4 flex items-center gap-4 text-slate-800 dark:text-slate-100">
                <div className="p-3 bg-rose-100 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400 rounded-2xl">
                  <AlarmClock className="w-6 h-6" />
                </div>
                Alarmas amables
              </h3>
              <p className="text-lg text-slate-500 dark:text-slate-400 leading-relaxed max-w-md">
                Recibe recordatorios amables que te animan a avanzar, cuidando siempre tus tiempos de salud.
              </p>
            </motion.div>
            <motion.div 
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-20%' }}
              transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
              className="order-1 lg:order-2 w-full min-h-[400px] lg:min-h-[500px] rounded-[2.5rem] bg-indigo-50 dark:bg-slate-800/50 border border-indigo-100 dark:border-white/5 shadow-2xl shadow-indigo-500/10 flex items-center justify-center p-8 transition-all duration-500 hover:shadow-indigo-500/20"
            >
              <div className="w-full h-full min-h-[300px] lg:min-h-[400px] rounded-2xl border-2 border-dashed border-indigo-200 dark:border-slate-600 flex items-center justify-center bg-white/40 dark:bg-black/10 text-slate-400">
                [Captura Alarmas]
              </div>
            </motion.div>
          </div>

          {/* Feature 4: Calendario Visual */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            <motion.div 
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-20%' }}
              transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
              className="w-full min-h-[400px] lg:min-h-[500px] rounded-[2.5rem] bg-indigo-50 dark:bg-slate-800/50 border border-indigo-100 dark:border-white/5 shadow-2xl shadow-indigo-500/10 flex items-center justify-center p-8 transition-all duration-500 hover:shadow-indigo-500/20"
            >
              <div className="w-full h-full min-h-[300px] lg:min-h-[400px] rounded-2xl border-2 border-dashed border-indigo-200 dark:border-slate-600 flex items-center justify-center bg-white/40 dark:bg-black/10 text-slate-400">
                [Captura Calendario y Horario]
              </div>
            </motion.div>
            <motion.div 
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-20%' }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            >
              <h3 className="text-2xl lg:text-3xl font-bold mb-4 flex items-center gap-4 text-slate-800 dark:text-slate-100">
                <div className="p-3 bg-blue-100 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 rounded-2xl">
                  <CalendarRange className="w-6 h-6" />
                </div>
                Calendario Visual
              </h3>
              <p className="text-lg text-slate-500 dark:text-slate-400 leading-relaxed max-w-md">
                Tus metas y rutinas mapeadas en un calendario diseñado para darte claridad. Integrando tus eventos con naturalidad y manteniendo una distribución amigable del tiempo.
              </p>
            </motion.div>
          </div>

          {/* Feature 5: Asistente Chat */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            <motion.div 
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-20%' }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="order-2 lg:order-1"
            >
              <h3 className="text-2xl lg:text-3xl font-bold mb-4 flex items-center gap-4 text-slate-800 dark:text-slate-100">
                <div className="p-3 bg-purple-100 dark:bg-purple-500/20 text-purple-600 dark:text-purple-400 rounded-2xl">
                  <MessageCircle className="w-6 h-6" />
                </div>
                Tu Compañero Inteligente
              </h3>
              <p className="text-lg text-slate-500 dark:text-slate-400 leading-relaxed max-w-md">
                Escribe lo que necesitas o cómo te sientes. El asistente interactivo interpreta tu contexto, conversa contigo y organiza automáticamente tus tareas según tus niveles de estrés y prioridades.
              </p>
            </motion.div>
            <motion.div 
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-20%' }}
              transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
              className="order-1 lg:order-2 w-full min-h-[400px] lg:min-h-[500px] rounded-[2.5rem] bg-indigo-50 dark:bg-slate-800/50 border border-indigo-100 dark:border-white/5 shadow-2xl shadow-indigo-500/10 flex items-center justify-center p-8 transition-all duration-500 hover:shadow-indigo-500/20"
            >
              <div className="w-full h-full min-h-[300px] lg:min-h-[400px] rounded-2xl border-2 border-dashed border-indigo-200 dark:border-slate-600 flex items-center justify-center bg-white/40 dark:bg-black/10 text-slate-400">
                [Captura del Chat y el Asistente]
              </div>
            </motion.div>
          </div>

          {/* Feature 6: Personalizacion */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
             <motion.div 
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-20%' }}
              transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
              className="w-full min-h-[400px] lg:min-h-[500px] rounded-[2.5rem] bg-indigo-50 dark:bg-slate-800/50 border border-indigo-100 dark:border-white/5 shadow-2xl shadow-indigo-500/10 flex items-center justify-center p-8 transition-all duration-500 hover:shadow-indigo-500/20"
            >
              <div className="w-full h-full min-h-[300px] lg:min-h-[400px] rounded-2xl border-2 border-dashed border-indigo-200 dark:border-slate-600 flex items-center justify-center bg-white/40 dark:bg-black/10 text-slate-400">
                [Captura de Ajustes y Temas Visuales]
              </div>
            </motion.div>
            <motion.div 
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-20%' }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            >
              <h3 className="text-2xl lg:text-3xl font-bold mb-4 flex items-center gap-4 text-slate-800 dark:text-slate-100">
                <div className="p-3 bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-2xl">
                  <Settings2 className="w-6 h-6" />
                </div>
                Tu Espacio, a tu Estilo
              </h3>
              <p className="text-lg text-slate-500 dark:text-slate-400 leading-relaxed max-w-md">
                Personaliza la apariencia de la aplicación: cambia el tema estético entre tonos oscuros y serenos, y modifica las vestimentas y estado de humor de tu pequeño guía flotante para que tu espacio sea verdaderamente tuyo.
              </p>
            </motion.div>
          </div>

        </div>
      </section>

      {/* 3. PIE DE PÁGINA */}
      <section className="bg-slate-100 dark:bg-black/50 py-32 border-t border-slate-200 dark:border-white/5">
        <div className="max-w-4xl mx-auto px-6 text-center flex flex-col items-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-10%' }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <h2 className="text-2xl lg:text-3xl font-bold mb-4 text-slate-800 dark:text-slate-100">Cuidar de tu mente es cuidar de tu tiempo</h2>
            <p className="text-slate-500 dark:text-slate-400">Gracias por unirte a la experiencia PAUBÉLL.</p>
          </motion.div>
        </div>
      </section>
      
    </div>
  );
};
