import { GoogleGenAI } from "@google/genai";
const ai = new GoogleGenAI({});
ai.models.generateContent({model: 'gemini-2.5-flash', contents: 'hello'})
  .then(res => console.log('success'))
  .catch(e => console.error(JSON.stringify(e)));
