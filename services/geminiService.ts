import { GoogleGenAI } from "@google/genai";
import { GameState } from "../types";

const apiKey = process.env.API_KEY || '';

// Safely initialize client only if key exists, but we won't crash the app if not.
// The UI will handle the missing key gracefully by disabling the AI button or showing a message.
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

export const generateGameCommentary = async (gameState: GameState): Promise<string> => {
  if (!ai) {
    return "API Key not configured. Unable to generate commentary.";
  }

  const { players, currentRound, totalRounds, phase } = gameState;

  // Construct a summary of the game state for the model
  const leaderBoard = [...players]
    .sort((a, b) => {
      const scoreA = a.scores[a.scores.length - 1] || 0;
      const scoreB = b.scores[b.scores.length - 1] || 0;
      return scoreB - scoreA;
    })
    .map((p, i) => `${i + 1}. ${p.name} (${p.scores[p.scores.length - 1] || 0} pts)`)
    .join('\n');

  const recentAction = players.map(p => {
    const lastResult = p.history[p.history.length - 1];
    if (!lastResult) return '';
    const diff = lastResult.bid - lastResult.tricks;
    return `${p.name}: Bid ${lastResult.bid}, Took ${lastResult.tricks} (${diff === 0 ? 'Success' : 'Fail'})`;
  }).filter(Boolean).join('\n');

  const prompt = `
    You are a professional, witty, and slightly sarcastic sports commentator for a high-stakes card game called "Wizard".
    
    Current Game Context:
    - Round: ${currentRound - 1} of ${totalRounds} (Note: Round ${currentRound} is currently ${phase === 'BIDDING' ? 'starting' : 'in progress'})
    - Phase: ${phase}
    
    Leaderboard:
    ${leaderBoard}

    Recent Round Action (Round ${currentRound - 1}):
    ${recentAction}

    Provide a short, 2-3 sentence commentary on the current state of the game. 
    Highlight who is playing well, who is crashing, and offer a prediction or a strategic tip for the next round.
    Keep it engaging and fun.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "Unable to generate commentary at this time.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "The commentator is currently on a coffee break. (Error connecting to AI)";
  }
};