//#region node_modules/.nitro/vite/services/ssr/assets/ai.server-CUf2kA1d.js
function friendly(status) {
	if (status === 429) return /* @__PURE__ */ new Error("AI service is busy or quota exceeded. Please try again later.");
	return /* @__PURE__ */ new Error("The AI service could not complete this request. Please try again.");
}
async function run(system, user, format) {
	const apiKey = process.env.GEMINI_API_KEY;
	const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
	if (!apiKey) throw new Error("GEMINI_API_KEY is missing.");
	try {
		const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				"x-goog-api-key": apiKey
			},
			body: JSON.stringify({
				systemInstruction: { parts: [{ text: system }] },
				contents: [{
					role: "user",
					parts: [{ text: user }]
				}],
				...format ? { generationConfig: {
					responseMimeType: "application/json",
					responseJsonSchema: format.schema
				} } : {}
			})
		});
		if (!response.ok) {
			console.error("Gemini API error:", response.status);
			throw friendly(response.status);
		}
		const text = (await response.json()).candidates?.[0]?.content?.parts?.map((part) => part.text || "").join("") || "";
		if (!text.trim()) throw new Error("Empty Gemini response.");
		return text;
	} catch (err) {
		console.error("Gemini error:", err);
		if (err instanceof Error) throw err;
		throw friendly();
	}
}
function aiText(system, user) {
	return run(system, user);
}
async function aiJson(system, user, name, schema) {
	const text = await run(system, user, {
		name,
		schema
	});
	try {
		return JSON.parse(text);
	} catch {
		throw new Error("The AI service returned an unreadable answer. Please try again.");
	}
}
//#endregion
export { aiText as n, aiJson as t };
