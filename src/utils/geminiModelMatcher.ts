import type { ModelCost } from '../types';

const GEMINI_API_KEY = 'AIzaSyBcKrQ1dm9RSvytUFoiuXCDWWzLkBbN4HY';
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent';

interface GeminiResponse {
  candidates: Array<{
    content: {
      parts: Array<{
        text: string;
      }>;
    };
  }>;
}

/**
 * Use Gemini AI to intelligently match a model name to the best matching model in the costs map
 */
export async function findModelWithAI(
  modelName: string,
  availableModels: ModelCost[]
): Promise<ModelCost | null> {
  try {
    // Create a list of available models with their details
    const modelsList = availableModels
      .map((m) => `${m.model} (${m.provider})`)
      .join('\n');

    const prompt = `You are a model name matcher. Given a user's input model name and a list of available models, find the best match.

User's input model name: "${modelName}"

Available models:
${modelsList}

Instructions:
1. Find the model that best matches the user's input
2. Consider variations in naming (e.g., "gpt4" might match "gpt-4", "claude-sonnet" might match "claude-3-5-sonnet")
3. Consider version numbers and suffixes
4. Return ONLY the exact model name from the list that matches best
5. If no good match exists, return "NO_MATCH"

Return only the model name, nothing else.`;

    const response = await fetch(GEMINI_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': GEMINI_API_KEY,
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: prompt,
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.1,
          maxOutputTokens: 100,
        },
      }),
    });

    if (!response.ok) {
      console.error('Gemini API error:', response.status, response.statusText);
      return null;
    }

    const data: GeminiResponse = await response.json();
    const matchedModelName = data.candidates[0]?.content?.parts[0]?.text?.trim();

    if (!matchedModelName || matchedModelName === 'NO_MATCH') {
      return null;
    }

    // Find the model in the available models list
    const matched = availableModels.find(
      (m) => m.model === matchedModelName || matchedModelName.includes(m.model)
    );

    return matched || null;
  } catch (error) {
    console.error('Error in AI model matching:', error);
    return null;
  }
}

/**
 * Enhanced model cost finder that uses both exact matching and AI fallback
 */
export async function findModelCostWithAI(
  modelName: string,
  costsMap: Map<string, ModelCost>
): Promise<ModelCost | undefined> {
  // Try exact match first
  let cost = costsMap.get(modelName);
  if (cost) return cost;

  // Try normalized version
  const normalized = modelName.toLowerCase().replace(/[.\-_:]/g, '');
  cost = costsMap.get(normalized);
  if (cost) return cost;

  // If no match found, use AI to find the best match
  console.log(`No exact match for "${modelName}", trying AI matching...`);

  const availableModels = Array.from(costsMap.values()).filter(
    (m) => m.model && !m.model.includes('_normalized_')
  );

  const aiMatch = await findModelWithAI(modelName, availableModels);

  if (aiMatch) {
    console.log(`AI matched "${modelName}" to "${aiMatch.model}"`);
    return aiMatch;
  }

  return undefined;
}
