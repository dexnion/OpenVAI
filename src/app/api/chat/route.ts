import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

export async function POST(data: NextRequest) {
  const jsonData = await data.json();
  let conversationHistory = [
    {
      role: "system",
      content:
        "You are Gemini-3-Flash, supercharged to be a helpful voice mode AI. Be concise while talking to the user, please (we do NOT want to waste money over autotalk). SPEAK BRO, SPEAK.",
    },
  ];

  const client = new OpenAI({
    baseURL: process.env.BASE_URL,
    apiKey: process.env.AI_API,
  });

  if (jsonData.conversationHistory.length != 0) {
    conversationHistory = jsonData.conversationHistory;
  }
  conversationHistory.push({
    role: "user",
    content: jsonData.text,
  });

  // Send to LLM and get a response, store to conversationHistory.
  const response = await client.chat.completions.create({
    model: "google/gemini-3-flash-preview",
    messages: conversationHistory,
    max_completion_tokens: 200,
  });
  conversationHistory.push(await response.choices[0].message); // Store convo history
  // Send to voice gen
  const voiceResponse = await fetch(
    "https://console.gmicloud.ai/api/v1/ie/requestqueue/apikey/requests",
    {
      method: "POST",
      headers: {
        "content-type": "application/json",
        Authorization: `Bearer ${process.env.API_KEY}`,
      },
      body: JSON.stringify({
        model: "elevenlabs-tts-v3",
        payload: {
          text: await response.choices[0].message.content,
          voice_id: "21m00Tcm4TlvDq8ikWAM",
          stability: 0.5,
          similarity_boost: 0.75,
          style: 0.0,
          speed: 1.0,
          use_speaker_boost: true,
          output_format: "mp3_44100_128",
          seed: 0,
          apply_text_normalization: "auto",
        },
      }),
    },
  );
  const voiceResponseJSON = await voiceResponse.json();
  console.log(voiceResponseJSON);
  // Return a response from NextJS.
  return NextResponse.json({
    conversationHistory: conversationHistory,
    audioURL: voiceResponseJSON.outcome.audio_url,
  });
}
