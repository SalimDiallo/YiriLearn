import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.API_KEY || '';

// Initialisation du client Gemini
const ai = new GoogleGenAI({ apiKey });

export const getExplanation = async (
  topic: string, 
  currentParams: Record<string, any>, 
  context: string
): Promise<string> => {
  if (!apiKey) {
    return "La clé API est manquante. Veuillez configurer votre environnement.";
  }

  try {
    const prompt = `
      Tu es un(e) professeur(e) de sciences expert(e) pour des élèves.
      Sujet : ${topic}
      Contexte : ${context}
      Paramètres actuels de la simulation : ${JSON.stringify(currentParams)}

      Explique le concept scientifique visible dans la simulation en ce moment, en te basant sur les paramètres ci-dessus.
      Garde l'explication concise (moins de 100 mots), encourageante et facile à comprendre.
      Concentre-toi sur les relations de cause à effet.
      Explique en français.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction: "Tu es un(e) enseignant(e) de sciences enthousiaste et serviable.",
        thinkingConfig: { thinkingBudget: 0 } // Faible latence préférée pour le retour UI
      }
    });

    return response.text || "Je ne peux pas générer d’explication pour le moment.";
  } catch (error) {
    console.error("Erreur Gemini API :", error);
    return "Désolé, je rencontre un problème pour me connecter à la base de données scientifique en ce moment.";
  }
};
