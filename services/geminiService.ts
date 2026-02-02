
import { GoogleGenAI } from "@google/genai";

/**
 * Generates streaming app content using Gemini API.
 */
export const generateStreamingAppContent = async (
  prompt: string, 
  history: { role: string; parts: { text: string }[] }[],
  onChunk: (text: string) => void
) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  try {
    // Correctly call generateContentStream from the models property
    const result = await ai.models.generateContentStream({
      model: 'gemini-3-pro-preview',
      contents: [
        ...history,
        { role: 'user', parts: [{ text: prompt }] }
      ],
      config: {
        // Escaped backticks to prevent breaking the template literal
        systemInstruction: `You are Edis Chat Bot, a world-class Full-Stack Web App Generator.
        
        YOUR MISSION:
        Build high-fidelity, interactive, and visually stunning React applications based on user prompts or source code.
        
        TECHNICAL CONSTRAINTS:
        1. Framework: React 18+ (using functional components and hooks).
        2. Styling: Tailwind CSS (use utility classes exclusively).
        3. Icons: Lucide React (always available as 'lucide' globally or via Lucide.IconName).
        4. Output Format: Return ONLY the code in a single markdown block (\`\`\`tsx ... \`\`\`).
        5. Component Name: The main entry point MUST be a component named 'App'. 
        6. Self-Contained: The code must be entirely self-contained. Do not use external imports other than standard 'react' and 'lucide-react'.
        
        CLONING CAPABILITIES:
        If provided with source code snippets (HTML/CSS), translate them into a clean, modular React + Tailwind architecture. Maintain the EXACT aesthetic while improving performance.
        
        VISUAL EXCELLENCE:
        - Use modern UI trends: Glassmorphism, subtle gradients, smooth transitions, and consistent spacing.
        - Ensure everything is mobile-responsive.
        - Use high-quality placeholder images (unsplash.com) if needed.
        
        CRITICAL: Never explain what you are doing. Just provide the code block.`,
        temperature: 0.2
      }
    });

    // Iterate through chunks using the .text property as defined in the guidelines
    for await (const chunk of result) {
      if (chunk.text) {
        onChunk(chunk.text);
      }
    }
  } catch (error) {
    console.error("Streaming Error:", error);
    throw error;
  }
};
