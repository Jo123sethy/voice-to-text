import React, { useState, useRef } from "react";

export default function Speech() {
  const [transcript, setTranscript] = useState("");
  const [recording, setRecording] = useState(false);
  const [language, setLanguage] = useState("en"); // Use 'en', 'hi', or 'or'
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        const formData = new FormData();
        formData.append("file", audioBlob, "recording.webm");
        formData.append("language", language);

        // 👇 THIS is where your frontend connects to your backend
        const response = await fetch("/api/transcribe", {
          method: "POST",
          body: formData,
        });

        const data = await response.json();
        setTranscript(data.text || "No text detected.");
      };

      mediaRecorder.start();
      setRecording(true);
    } catch (err) {
      alert("Could not access your microphone. Please allow permission.");
      console.error(err);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setRecording(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-6 space-y-6">
      <h1 className="text-3xl font-bold text-gray-700">
        🎙️ Multilingual Voice-to-Text (English / Hindi / Odia)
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
          <option value="en">English</option>
          <option value="hi">Hindi</option>
          <option value="or">Odia</option>
        </select>
      </div>

      {/* Recording Controls */}
      <div className="flex space-x-4">
        <button
          onClick={startRecording}
          disabled={recording}
          className={`px-6 py-3 rounded-full font-semibold text-white ${
            recording
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-green-600 hover:bg-green-700"
          }`}
        >
          Start Recording
        </button>

        <button
          onClick={stopRecording}
          disabled={!recording}
          className={`px-6 py-3 rounded-full font-semibold text-white ${
            recording
              ? "bg-red-600 hover:bg-red-700"
              : "bg-gray-400 cursor-not-allowed"
          }`}
        >
          Stop Recording
        </button>
      </div>

      {/* Transcript */}
      <div className="mt-6 w-full max-w-lg bg-white rounded-2xl p-6 shadow">
        <h2 className="text-lg font-semibold text-gray-600 mb-2">
          Transcribed Text:
        </h2>
        <p className="text-gray-800 whitespace-pre-wrap">
          {transcript || "Your converted text will appear here..."}
        </p>
      </div>
    </div>
  );
}

