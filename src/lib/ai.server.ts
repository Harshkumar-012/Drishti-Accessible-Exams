type JsonSchema = Record<string, unknown>;

function friendly(status?: number): Error {
  if (status === 429) {
    return new Error(
      "AI service is busy or quota exceeded. Please try again later."
    );
  }

  return new Error(
    "The AI service could not complete this request. Please try again."
  );
}

async function run(
  system: string,
  user: string,
  format?: { name: string; schema: JsonSchema }
): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;

  const model =
    process.env.GEMINI_MODEL || "gemini-2.5-flash";

  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is missing.");
  }

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },

        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: system }],
          },

          contents: [
            {
              role: "user",
              parts: [{ text: user }],
            },
          ],

          ...(format
            ? {
                generationConfig: {
                  responseMimeType: "application/json",
                  responseJsonSchema: format.schema,
                },
              }
            : {}),
        }),
      }
    );

    if (!response.ok) {
      console.error("Gemini API error:", response.status);
      throw friendly(response.status);
    }

    const data = await response.json();

    const text =
      data.candidates?.[0]?.content?.parts
        ?.map((part: { text?: string }) => part.text || "")
        .join("") || "";

    if (!text.trim()) {
      throw new Error("Empty Gemini response.");
    }

    return text;

  } catch (err) {
    console.error("Gemini error:", err);

    if (err instanceof Error) {
      throw err;
    }

    throw friendly();
  }
}

export function aiText(
  system: string,
  user: string
): Promise<string> {
  return run(system, user);
}

export async function aiJson<T>(
  system: string,
  user: string,
  name: string,
  schema: JsonSchema
): Promise<T> {

  const text = await run(system, user, {
    name,
    schema,
  });

  try {
    return JSON.parse(text) as T;
  } catch {
    throw new Error(
      "The AI service returned an unreadable answer. Please try again."
    );
  }
}