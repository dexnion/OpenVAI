"use client";

import { useEffect, useRef, useState } from "react";
import { FaMicrophone, FaMicrophoneSlash } from "react-icons/fa6";
import SpeechRecognition, {
  useSpeechRecognition,
} from "react-speech-recognition";

export default function Home() {
  const [mute, setMute] = useState(true);
  const SPEECHRECOGNITION = useSpeechRecognition();
  const previousText = useRef("");
  const [conversationHistory, setConversationHistory] = useState([]);
  const [aiSpeaking, setAISpeaking] = useState(false);
  const [setup, setSetup] = useState(false);
  const audioRef = useRef(null);

  useEffect(() => {
    // Mute logic
    if (!mute) {
      if (!setup) {
        new Audio("/VoiceMode.mp3").play();
        setSetup(true);
      }
      SpeechRecognition.startListening({
        continuous: true,
        interimResults: true,
      });
    } else {
      if (setup) {
        new Audio("/Muted.mp3").play();
      }
      SpeechRecognition.stopListening();
      SPEECHRECOGNITION.resetTranscript();
      previousText.current = "";
      setSetup(false);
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
      setConversationHistory(data.conversationHistory);
      // idek, i give up w/making this work
      audioRef.current = new Audio();
      audioRef.current.src = data.audioURL;
      audioRef.current.preload = "auto";
      audioRef.current.play();
    }
    recognizeAndSend();
  }, [mute, SPEECHRECOGNITION.finalTranscript]);

  return (
    <div className="flex flex-col items-center justify-center w-screen h-screen">
      <p
        aria-label="generated-text"
        className="text-3xl font-bold text-center"
        aria-valuetext={`${conversationHistory[conversationHistory.length - 1]?.content}`}
      >
        {conversationHistory[conversationHistory.length - 1]?.content}
      </p>
      <br />
      <a
        className="bg-zinc-800 hover:bg-zinc-900 transition-colors text-2xl
        p-5 rounded-full shadow-md  hover:text-gray-300 hover:cursor-pointer focus:animate-ping"
        aria-label="Toggle Mute/Unmute"
        onClick={() => {
          setMute(!mute);
        }}
      >
        {mute ? <FaMicrophoneSlash /> : <FaMicrophone />}
      </a>
    </div>
  );
}
