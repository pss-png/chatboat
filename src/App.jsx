import React, { useState } from "react";

// Replace these with your actual values
const API_KEY = "AIzaSyBKVwhCPINYQXI_K-GXU8EamTDqHbx8N-A";

// Try different approaches for CORS issues
const DIRECT_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${API_KEY}`;
const PROXY_URL = `https://cors-anywhere.herokuapp.com/https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${API_KEY}`;

// Use direct URL first, fallback to proxy if needed
const url = DIRECT_URL;

export default function App() {
  const [question, setQuestion] = useState("");
  const [response, setResponse] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function fetchData() {
    if (!question.trim()) return;

    setLoading(true);
    setError("");

    // Correct Google Gemini API format
    const payload = {
      contents: [
        {
          parts: [
            {
              text: question,
            },
          ],
        },
      ],
    };

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
        mode: "cors", // Add CORS mode
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }

      const data = await response.json();
      console.log("API Response:", data); // Debug log

      // Extract text from Gemini response format
      if (data.candidates && data.candidates[0] && data.candidates[0].content) {
        const responseText = data.candidates[0].content.parts[0].text;
        setResponse(responseText);
      } else {
        setError("No response received from API");
        console.log("Full response:", data); // Debug log
      }
    } catch (error) {
      console.error("Full error:", error);

      // Better error handling
      if (error.name === "TypeError" && error.message.includes("fetch")) {
        setError("Network error - Check your internet connection or API key");
      } else if (error.message.includes("CORS")) {
        setError("CORS error - API might not support direct browser requests");
      } else {
        setError(`Error: ${error.message}`);
      }
    } finally {
      setLoading(false);
    }
  }

  function handleQuestionChange(event) {
    setQuestion(event.target.value);
  }

  function handleSubmit() {
    fetchData();
  }

  function handleKeyPress(event) {
    if (event.key === "Enter") {
      handleSubmit();
    }
  }

  return (
    <div className="grid grid-cols-5 gap-4 bg-black h-screen">
      <div className="col-span-1 bg-gray-400 h-full text-center text-white font-bold text-4xl flex items-center justify-center">
        <h2>Gemini AI</h2>
      </div>
      <div className="col-span-4 h-full p-4 flex flex-col">
        <div className="bg-gray-500 p-4 flex justify-between items-center rounded-lg mb-4">
          <input
            type="text"
            className="w-full p-4 border border-gray-300 rounded-lg mr-2"
            placeholder="Ask me anything..."
            value={question}
            onChange={handleQuestionChange}
            onKeyPress={handleKeyPress}
          />
          <button
            className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg disabled:opacity-50"
            onClick={handleSubmit}
            disabled={loading || !question.trim()}
          >
            {loading ? "Loading..." : "Ask"}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="bg-gray-700 text-white p-4 rounded-lg mb-4">
            <h3 className="font-bold mb-2">Debug Info:</h3>
            <p>API Key: {API_KEY ? "Set" : "Not Set"}</p>
            <p>URL: {url.substring(0, 80)}...</p>
          </div>

          {error && (
            <div className="bg-red-800 text-white p-4 rounded-lg mb-4">
              <h3 className="font-bold mb-2">Error:</h3>
              <p>{error}</p>
              <div className="mt-2 text-sm">
                <p>Common fixes:</p>
                <ul className="list-disc list-inside">
                  <li>Check if API key is valid</li>
                  <li>Enable Gemini API in Google Cloud Console</li>
                  <li>Try running from localhost instead of file://</li>
                  <li>Check browser console for more details</li>
                </ul>
              </div>
            </div>
          )}

          {response && (
            <div className="bg-gray-800 text-white p-4 rounded-lg">
              <h3 className="font-bold mb-2">Response:</h3>
              <div className="whitespace-pre-wrap">{response}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
