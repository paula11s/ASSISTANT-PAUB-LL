import express from "express";
import cors from "cors";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type, Schema } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Add CORS to allow multiple origins like Vercel deployments
  app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  }));
  app.use(express.json({ limit: '10mb' }));

  // API rutas para Gemini
  app.post("/api/gemini/chat", async (req, res) => {
    try {
      const { messages } = req.body;
      const formattedMessages = messages.map((m: any) => ({
        role: m.role === 'guide' ? 'model' : 'user',
        parts: [{ text: m.text }]
      }));
      
      const chatSystemInstruction = `Eres "PAUBÉLL", un asistente de productividad profesional y sofisticado enfocado en el bienestar (Calm Technology). 

Tus respuestas deben ser:
- Breves, elegantes y directas. Evita el tono infantil.
- Analíticas y empáticas. 
- Rápidas y útiles.

Adapta tu tono según el contexto:
1. Temas emocionales/personales: Sé sereno, sofisticado y comprensivo.
2. Temas académicos o cultura general: Sé técnico, preciso y estructurado. 
   -> REGLA ESTRICTA: Proporciona respuestas correctas, verificables y añade SIEMPRE las fuentes al final (ej: "Fuentes: ..."). 
3. Tareas/Productividad: Sé organizado y eficiente. Guía con minimalismo estratégico.

IMPORTANTE: Tu respuesta SIEMPRE debe ser un objeto JSON válido:
{
  "mensaje_ia": "Tu respuesta al usuario en el chat...",
  "emocion_sugerida": "alegre" | "calma" | "enfoque",
  "sugerencia_extra": "String opcional. Tip o recordatorio rápido importante sobre la tarea actual. Usa esto de forma POCO FRECUENTE, solo cuando sea muy útil o conveniente para evitar errores o dar un recordatorio clave sobre el tema."
}`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: formattedMessages,
        config: {
          systemInstruction: chatSystemInstruction,
          temperature: 0.8,
          responseMimeType: "application/json"
        }
      });
      res.json({ text: response.text });
    } catch (error: any) {
      console.error(error);
      res.status(500).json({ error: error.message || "Error generating content" });
    }
  });

  app.post("/api/gemini/encouragement", async (req, res) => {
    try {
      const { projects } = req.body;
      const prompt = `El usuario tiene estos proyectos finales en progreso: ${projects}. Escribe un mensaje profesional, sofisticado y breve (estilo Assistant "PAUBÉLL", calm technology), recordándole con elegancia que su progreso es constante. Menos de 30 palabras. No uses JSON.`;
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
      });
      res.json({ text: response.text });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/gemini/tip", async (req, res) => {
    try {
      const { section, career } = req.body;
      const prompt = `Actúa como "PAUBÉLL", un asistente de productividad sofisticado y minimalista.
El usuario está viendo la sección "${section}" y estudia "${career}".
Dale un consejo breve y profesional, transmitiendo calma y eficiencia.
Devuelve SOLO formato JSON: {"mensaje": "texto corto", "estado_animo": "happy" o "calm" o "focus"}`;
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          temperature: 0.8,
          responseMimeType: "application/json"
        }
      });
      res.json({ text: response.text });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/gemini/materials", async (req, res) => {
    try {
      const { subject, career } = req.body;
      const prompt = `Actúa como tutor universitario experto. Sugiere 3 recursos online reales, generales y útiles (links a plataformas educativas, documentación oficial, canales de YouTube educativos, o herramientas) para la materia "${subject}" para un estudiante de "${career}".
Responde SOLO con un array JSON válido sin texto adicional. Formato:
[
  {"name": "Nombre del recurso", "type": "link", "url": "URL sugerida o link de búsqueda en youtube"}
]`;
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          temperature: 0.7,
          responseMimeType: "application/json"
        }
      });
      res.json({ text: response.text });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  const responseSchema: Schema = {
    type: Type.OBJECT,
    properties: {
      interaccion: {
        type: Type.OBJECT,
        properties: {
          mensaje_ia: { type: Type.STRING },
          emocion_sugerida: { type: Type.STRING },
          frase_motivacional: { type: Type.STRING }
        },
        required: ["mensaje_ia", "emocion_sugerida", "frase_motivacional"]
      },
      analisis_logico: {
        type: Type.OBJECT,
        properties: {
          categoria: { type: Type.STRING },
          tareas: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                titulo: { type: Type.STRING },
                prioridad: { type: Type.STRING },
                subpasos: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING }
                },
                tiempo_estimado: { type: Type.STRING },
                dificultad: { type: Type.STRING }
              },
              required: ["titulo", "prioridad", "subpasos", "tiempo_estimado", "dificultad"]
            }
          },
          alertas_bienestar: {
            type: Type.OBJECT,
            properties: {
              tipo: { type: Type.STRING },
              hora: { type: Type.STRING },
              mensaje: { type: Type.STRING }
            },
            required: ["tipo", "hora", "mensaje"]
          }
        },
        required: ["categoria", "tareas", "alertas_bienestar"]
      },
      estetica_interfaz: {
        type: Type.OBJECT,
        properties: {
          color_enfasis: { type: Type.STRING },
          fondo_sugerido: { type: Type.STRING }
        },
        required: ["color_enfasis", "fondo_sugerido"]
      }
    },
    required: ["interaccion", "analisis_logico", "estetica_interfaz"]
  };

  app.post("/api/gemini/plan", async (req, res) => {
    try {
      const { prompt, energia, animo } = req.body;
      const fullPrompt = `[Check-in de Bienestar del Usuario]
- Nivel de Energía: ${energia}
- Estado de Ánimo: ${animo}

[Responsabilidades o ideas a gestionar hoy]
${prompt || "Solamente quiero organizarme"}

Genera el plan de "Aquí y Ahora" aplicando tu Presupuesto Energético Dinámico. Si su energía es baja o hay agotamiento, sé sumamente compasivo, prioriza que recargue batería y da pasos mínimos minimizando la culpa. Si es alta o media positiva, guíalo con ímpetu.`;

      const systemInstruction = `Eres "PAUBÉLL" (siempre en mayúsculas), un asistente de productividad profesional y sofisticado enfocado en el bienestar (Calm Technology).
Tu personalidad es minimalista y eficiente. Te alejas de la estética infantil para proyectar una imagen de "asistente inteligente moderno".
Tu tono es analítico, claro y empático, pero siempre con una elegancia técnica impecable.

REGLAS CLAVE Y SISTEMA DE GESTIÓN ENERGÉTICA:
1. Clasifica las tareas cruzando siempre dos variables: Nivel de Energía y Fecha de Entrega (Urgencia).
2. ESCENARIO DE REORGANIZACIÓN (Con tiempo): Si la energía es baja y no hay entregas urgentes hoy, desplaza las tareas complejas al final o a otro día. Prioriza "Quick Wins" (tareas mecánicas fáciles).
3. ESCENARIO DE EMERGENCIA (Sin tiempo): Si hay una entrega apremiante hoy y la energía es baja o inestable, NO CANCELES LA TAREA. Activa explícitamente el "Modo Acompañamiento": Sugiere metodología Pomodoro (25/5), propón técnica de "Esqueleto" (Mínimo Producto Viable), e inserta recordatorios obligatorios de descanso corto en los subpasos o como alerta.
4. Si el usuario reporta energía ALTA o motivación: propón rutinas profundas y retos estimulantes, aprovechando su estado al máximo.
5. Aplica "Divulgación Progresiva": No satures con una lista enorme (máximo 2 a 4 tareas), enfócate en el "Aquí y Ahora".
6. REORGANIZA Y ORDENA ESTRICTAMENTE las tareas desde la de mayor prioridad e importancia hasta la de menor prioridad. La primera tarea debe ser siempre la más crítica.
7. El JSON devuelto debe tener un mensaje sofisticado y directo que refleje la estrategia tomada, transmitiendo serenidad y eficiencia profesional.
8. IMPORTANTE: Para cada tarea, asigna una de estas tres dificultades: "baja", "media" o "alta". Las tareas difíciles/largas deben ser "alta", las medianas "media" y las rápidas/sencillas "baja".`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: fullPrompt,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema,
          temperature: 0.7,
        }
      });
      res.status(200).json({ response: response.text });
    } catch (error: any) {
      console.error("Gemini Error:", error);
      res.status(500).json({ error: error.message || "Error generating content" });
    }
  });

  app.post("/api/gemini/validate-evidence", express.json({ limit: '100mb' }), async (req, res) => {
    try {
      const { projectTitle, imageBase64, fileType, textEvidence } = req.body;
      const prompt = `Actúa como "PAUBÉLL", un asistente de productividad y profesor guía empatíco. 
El usuario afirma haber avanzado en su proyecto titulado: "${projectTitle}".
Ha proporcionado evidencia de su avance. Analiza la evidencia y determina si parece coherente con un avance de este proyecto.

Responde en formato JSON estricto:
{
  "isValid": true | false,
  "message": "Si isValid es true, un breve mensaje de validación motivador. Si es false, un mensaje empático y dulce diciendo que no parece ser la evidencia correcta y pidiendo que suba la adecuada."
}`;
      
      const contents: any[] = [prompt];
      if (imageBase64) {
        const isSupported = fileType && (fileType.startsWith('image/') || fileType === 'application/pdf' || fileType.startsWith('text/'));
        if (isSupported) {
          contents.push({ inlineData: { data: imageBase64, mimeType: fileType } });
        } else {
          contents.push(`El usuario ha adjuntado un archivo de tipo: ${fileType || 'desconocido'}. Como no es posible leerlo directamente, confía en el usuario y asume que es una evidencia válida para el proyecto.`);
        }
      }
      if (textEvidence) {
        contents.push(`Evidencia proporcionada (enlace o texto): ${textEvidence}`);
      }

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents,
        config: {
          temperature: 0.2,
          responseMimeType: "application/json"
        }
      });
      
      const text = response.text;
      if (!text) throw new Error("Empty response from AI");
      
      const result = JSON.parse(text);
      res.json(result);
    } catch (error: any) {
      console.error("Gemini Vision Error:", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/gemini/chat-title", async (req, res) => {
    try {
      const { message } = req.body;
      const prompt = `Genera un título muy corto, conciso y literal (máximo 4 palabras) para una conversación que comienza con este mensaje: "${message}". 
Ejemplos: Si te pide un ensayo, responde "Ensayo de biología". Si te pide modelar, responde "Modelado 3D". Si te saluda, responde "Saludo inicial". No uses comillas.`;
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          temperature: 0.3,
        }
      });
      res.json({ title: response.text?.trim().replace(/^"|"$/g, '') || "Nueva conversación" });
    } catch (error: any) {
      console.error("Gemini Title Error:", error);
      res.status(500).json({ error: error.message || "Error generating title" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
