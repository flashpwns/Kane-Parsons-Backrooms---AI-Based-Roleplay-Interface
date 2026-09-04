"use strict";

function outputText(response) {
  if (typeof response.output_text === "string" && response.output_text) return response.output_text;
  return (response.output ?? []).flatMap((item) => item.type === "message" ? item.content ?? [] : []).filter((content) => content.type === "output_text").map((content) => content.text).join("");
}

function createOpenAIResponsesGenerator({ apiKey = process.env.OPENAI_API_KEY, model = process.env.OPENAI_MODEL || "gpt-5.4-mini", fetch: request = globalThis.fetch } = {}) {
  if (!apiKey) throw new Error("OPENAI_API_KEY is required");
  if (typeof request !== "function") throw new Error("fetch implementation is required");
  return async function generateStructured({ schema_name, schema, instructions, input }) {
    const response = await request("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { authorization: `Bearer ${apiKey}`, "content-type": "application/json" },
      body: JSON.stringify({ model, store: false, instructions, input: JSON.stringify(input), text: { format: { type: "json_schema", name: schema_name, strict: true, schema } } })
    });
    if (!response.ok) {
      const body = await response.text();
      throw new Error(`OpenAI Responses API failed (${response.status}): ${body.slice(0, 500)}`);
    }
    const result = await response.json();
    const text = outputText(result);
    if (!text) throw new Error("OpenAI response contained no output_text");
    return JSON.parse(text);
  };
}

module.exports = { createOpenAIResponsesGenerator, outputText };
