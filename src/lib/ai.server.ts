import { GatewayError, streamResponse } from "@lovable.dev/ai-gateway";

type JsonSchema = Record<string, unknown>;

function friendly(err: unknown): Error {
  if (err instanceof GatewayError) {
    console.error("AI gateway error", err.code, err.httpStatus, err.message);
    if (err.httpStatus === 402) return new Error("AI credits have run out for this workspace. Please add credits and try again.");
    if (err.httpStatus === 429) return new Error("The AI service is busy. Please wait a moment and try again.");
    return new Error("The AI service could not complete this request. Please try again.");
  }
  console.error("AI error", err);
  return new Error("The AI service could not complete this request. Please try again.");
}

async function run(system: string, user: string, format?: { name: string; schema: JsonSchema }): Promise<string> {
  try {
    const stream = await streamResponse({
      model: "openai/gpt-6-astra",
      input: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
      ...(format ? { text: { format: { type: "json_schema" as const, name: format.name, schema: format.schema, strict: true } } } : {}),
    });
    let text = "";
    let completed = false;
    for await (const ev of stream) {
      if (ev.type === "response.output_text.delta") text += ev.delta;
      if (ev.type === "response.completed") completed = true;
    }
    if (!completed || !text.trim()) throw new Error("incomplete response");
    return text;
  } catch (err) {
    throw friendly(err);
  }
}

export function aiText(system: string, user: string): Promise<string> {
  return run(system, user);
}

export async function aiJson<T>(system: string, user: string, name: string, schema: JsonSchema): Promise<T> {
  const text = await run(system, user, { name, schema });
  try {
    return JSON.parse(text) as T;
  } catch {
    throw new Error("The AI service returned an unreadable answer. Please try again.");
  }
}
