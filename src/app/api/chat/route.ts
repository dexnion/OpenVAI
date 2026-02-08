import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

export async function POST(data: NextRequest) {
  const jsonData = await data.json();
  const conversationHistory = [
    {
      role: "system",
      content:
        "You are a LLM for blind patients. Be concise while talking to the user, please (we do NOT want to waste money over autotalk). SPEAK BRO, SPEAK. THE USER IS BLIND",
    },
  ];

  const client = new OpenAI({
    baseURL: process.env.BASE_URL,
    apiKey: process.env.API_KEY,
  });

  if (jsonData.conversationHistory.length != 0) {
    conversationHistory.push(jsonData.conversationHistory);
  }
  conversationHistory.push({
    role: "user",
    content: jsonData.text,
  });
  console.log(conversationHistory);

  // Send to LLM and get a response, store to conversationHistory.
  const response = await client.chat.completions.create({
    model: "openai/gpt-oss-120b",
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
  // Return a response from NextJS.
  return NextResponse.json({
    conversationHistory: [],
    audioURL: voiceResponseJSON.outcome.audio_url,
  });
}
