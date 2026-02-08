"use client";

import { useEffect, useRef, useState } from "react";
import { FaMicrophone, FaMicrophoneSlash } from "react-icons/fa6";
import SpeechRecognition, {
  useSpeechRecognition,
} from "react-speech-recognition";
import { useLocalstorageState } from "rooks";

export default function Home() {
  const [mute, setMute] = useState(false);
  const SPEECHRECOGNITION = useSpeechRecognition();
  const previousText = useRef("");
  const [conversationHistory, setConversationHistory] = useLocalstorageState(
    "conversationHistory",
    [],
  );

  useEffect(() => {
    // Mute logic
    if (!mute) {
      // new Audio("/VoiceMode.mp3").play();
      SpeechRecognition.startListening({
        continuous: true,
        interimResults: true,
      });
    } else {
      SpeechRecognition.stopListening();
      SPEECHRECOGNITION.resetTranscript();
      new Audio("/Muted.mp3").play();
      return;
    }
    // Recognition & Send to AI logic
    if (!SPEECHRECOGNITION.finalTranscript) {
      return; // Shutout if not final
    }
    // Continue listening
    const text = SPEECHRECOGNITION.finalTranscript.trim();
    if (!text) {
      return;
    }

    // Function to call
    async function recognizeAndSend() {
      // If previous text isn't blank, then assign the previous text as a delimiter
      if (previousText.current != "") {
        const tempText = text.split(previousText.current)[1]; //Split with accumulating previous text and get new one.
        previousText.current = tempText.trim(); // Previous text
        // Otherwise, set previous Text to current (for first time), and continue.
      } else {
        previousText.current = text;
      }
      console.error(conversationHistory);
      /*
        Does 2 things:
        1.) Fetches the AI data from the API,
        2.) Displays that in a JSON-readable format
      */
      const data = await (
        await fetch("/api/chat", {
          method: "POST",
          body: JSON.stringify({
            text: previousText.current, // Send it
            conversationHistory: conversationHistory,
          }),
        })
      ).json();
      new Audio(data.audioURL).play();
    }
    recognizeAndSend();
  }, [mute, SPEECHRECOGNITION.finalTranscript]);

  return (
    <div className="flex items-center justify-center w-screen h-screen">
      <a
        className="bg-zinc-800 hover:bg-zinc-900 transition-colors text-2xl
        p-5 rounded-full shadow-md  hover:text-gray-300 hover:cursor-pointer focus:animate-ping"
        onClick={() => {
          setMute(!mute);
        }}
      >
        {mute ? <FaMicrophoneSlash /> : <FaMicrophone />}
      </a>
    </div>
  );
}
