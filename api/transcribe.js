import OpenAI from "openai";

export const config = {
  runtime: "edge", // faster serverless function
};

export default async function handler(req) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const language = formData.get("language") || "en";

    if (!file) {
      return new Response(JSON.stringify({ error: "No file uploaded." }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

    const response = await openai.audio.transcriptions.create({
      file,
      model: "whisper-1",
      language,
    });

    return new Response(JSON.stringify({ text: response.text }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error(error);
    return new Response(JSON.stringify({ error: "Transcription failed." }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
