import React, { useState, useRef } from "react";

export default function App() {
  const [transcript, setTranscript] = useState("");
  const [listening, setListening] = useState(false);
  const [language, setLanguage] = useState("en-IN"); // default: English
  const recognitionRef = useRef(null);

  const startListening = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Your browser does not support Speech Recognition");
      return;
    }

    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;

    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.lang = language;

    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);

    recognition.onresult = (event) => {
      const text = Array.from(event.results)
        .map((result) => result[0].transcript)
        .join(" ");
      setTranscript(text);
    };

    recognition.start();
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-6 space-y-6">
      <h1 className="text-3xl font-bold text-gray-700">
        🎙️ Multilingual Voice-to-Text
      </h1>

      {/* Language Dropdown */}
      <div className="flex items-center space-x-3">
        <label htmlFor="language" className="font-medium text-gray-700">
          Choose Language:
        </label>
        <select
          id="language"
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className="border rounded-lg p-2 bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
        >
          <option value="en-IN">English</option>
          <option value="hi-IN">Hindi</option>
          <option value="or-IN">Odia</option>
        </select>
      </div>

      {/* Recording Controls */}
      <div className="flex space-x-4">
        <button
          onClick={startListening}
          disabled={listening}
          className={`px-6 py-3 rounded-full font-semibold text-white ${
            listening ? "bg-gray-400 cursor-not-allowed" : "bg-green-600 hover:bg-green-700"
          }`}
        >
          Start Recording
        </button>

        <button
          onClick={stopListening}
          disabled={!listening}
          className={`px-6 py-3 rounded-full font-semibold text-white ${
            listening ? "bg-red-600 hover:bg-red-700" : "bg-gray-400 cursor-not-allowed"
          }`}
        >
          Stop Recording
        </button>
      </div>

      {/* Transcript Display */}
      <div className="mt-6 w-full max-w-lg bg-white rounded-2xl p-6 shadow">
        <h2 className="text-lg font-semibold text-gray-600 mb-2">
          Transcribed Text:
        </h2>
        <p className="text-gray-800 whitespace-pre-wrap">
          {transcript || "Converted Text are here...."}
        </p>
      </div>
    </div>
  );
}
