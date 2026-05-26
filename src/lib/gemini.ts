import { PauvelResponse } from "../types";
import { auth } from "./firebase";

const API_BASE = import.meta.env.VITE_APP_URL || '';

async function safeFetchJson(url: string, options: RequestInit) {
  const fullUrl = url.startsWith('/') ? `${API_BASE}${url}` : url;
  const response = await fetch(fullUrl, options);
  const contentType = response.headers.get("content-type");
  
  if (!response.ok) {
    if (contentType && contentType.includes("application/json")) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err.error || `HTTP Error ${response.status}`);
    } else {
      throw new Error(`Error de conexión con la IA (Status ${response.status}). Intenta de nuevo.`);
    }
  }

  if (!contentType || !contentType.includes("application/json")) {
    throw new Error("El servidor no devolvió una respuesta válida (se esperaba JSON).");
  }

  return response.json();
}

export async function getPauvelChatResponse(messages: {role: 'user'|'guide', text: string}[]): Promise<{text: string, mood: 'happy'|'calm'|'focus', suggestionExtra?: string}> {
  try {
    const dataRaw = await safeFetchJson('/api/gemini/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages })
    });

    let cleanText = dataRaw.text || '{}';
    cleanText = cleanText.replace(/```json/gi, '').replace(/```/g, '').trim();
    const data = JSON.parse(cleanText);
    const moodMap: Record<string, 'happy'|'calm'|'focus'> = {
      'alegre': 'happy',
      'calma': 'calm',
      'enfoque': 'focus'
    };
    return {
      text: data.mensaje_ia || cleanText || "¡Perdona! Me quedé sin palabras.",
      mood: moodMap[data.emocion_sugerida] || 'calm',
      suggestionExtra: data.sugerencia_extra
    };
  } catch (e) {
    return { text: e instanceof Error ? e.message : "¡Perdona! Tuve un problemita procesando eso.", mood: 'calm' };
  }
}

export async function getPauvelEncouragement(projects: string): Promise<string> {
  try {
    const data = await safeFetchJson('/api/gemini/encouragement', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ projects })
    });
    return data.text || "¡Vas increíble! Respira profundo y sigue así.";
  } catch (e) {
    return "¡Vas increíble! Respira profundo y sigue así.";
  }
}

export async function getPauvelTip(section: string, career: string): Promise<{text: string, mood: 'happy'|'calm'|'focus'}> {
  try {
    const data = await safeFetchJson('/api/gemini/tip', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ section, career })
    });
    const parsed = JSON.parse(data.text || '{}');
    const moodMap: Record<string, 'happy'|'calm'|'focus'> = {
      'happy': 'happy',
      'calm': 'calm',
      'focus': 'focus',
      'alegre': 'happy',
      'calma': 'calm',
      'enfoque': 'focus'
    };
    return {
      text: parsed.mensaje || "Aquí estoy para acompañarte en tus estudios.",
      mood: moodMap[parsed.estado_animo] || 'happy'
    }
  } catch (e) {
    return { text: "Recuerda tomar agüita y respirar profundo.", mood: 'calm' };
  }
}

export async function getSuggestedMaterials(subject: string, career: string): Promise<{name: string, type: 'link'|'file', url: string}[]> {
  try {
    const data = await safeFetchJson('/api/gemini/materials', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subject, career })
    });
    return JSON.parse(data.text || "[]");
  } catch (e) {
    console.error("Error parsing materials", e);
    return [];
  }
}

export async function getPauvelPlan(prompt: string, energia: string, animo: string): Promise<PauvelResponse> {
  const token = auth.currentUser ? await auth.currentUser.getIdToken() : '';
  const data = await safeFetchJson('/api/gemini/plan', {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {})
    },
    body: JSON.stringify({ prompt, energia, animo })
  });
  
  if (!data.response) {
    throw new Error("No hubo respuesta de la IA.");
  }
  
  try {
    return JSON.parse(data.response) as PauvelResponse;
  } catch (e) {
    throw new Error("La IA de PAUBÉLL respondió en un formato incorrecto. Intenta de nuevo.");
  }
}

export async function generateChatTitle(message: string): Promise<string> {
  try {
    const data = await safeFetchJson('/api/gemini/chat-title', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message })
    });
    return data.title || "Nueva conversación";
  } catch (e) {
    return "Nueva conversación";
  }
}
