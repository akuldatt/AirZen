import { useState, useRef, useEffect } from "react";

export default function AiChatbot({ aqiData, advisory }) {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: `Hi! I am AirZen AI. Current AQI is ${aqiData?.aqi || "unknown"} in ${aqiData ? (aqiData.city.includes(",") ? "Your Location" : aqiData.city) : "your area"}. Ask me anything about air quality or health!`,
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const buildContext = () => {
    if (!aqiData) return "";
    const city = aqiData.city.includes(",") ? "Your Location" : aqiData.city;
    return `Current AQI Data: City=${city}, AQI=${aqiData.aqi}, Category=${advisory?.category || "Unknown"}, PM2.5=${aqiData.pollutants?.pm25?.toFixed(1)}ug/m3, PM10=${aqiData.pollutants?.pm10?.toFixed(1)}ug/m3, Temperature=${Math.round(aqiData.weather?.temperature || 0)}C, Humidity=${Math.round(aqiData.weather?.humidity || 0)}%, Wind=${aqiData.weather?.wind_speed || 0}m/s, Mask=${advisory?.mask || "None"}.`;
  };

  const sendMessage = async (text) => {
    const msg = text || input.trim();
    if (!msg || loading) return;
    setInput("");
    setMessages((prev) => [...prev, { role: "user", text: msg }]);
    setLoading(true);

    try {
      const context = buildContext();
      const prompt = `
You are AirZen AI, a helpful air quality assistant.

STRICT RULES:
- Never include warnings like ⚠️, notices, or API messages
- Only answer user question
- Keep response clean and under 80 words

Data: ${context}

User: ${msg}
`;
      const encoded = encodeURIComponent(prompt);

      const response = await fetch(`https://text.pollinations.ai/${encoded}`, {
        method: "GET",
      });
      let reply = await response.text();

      // Remove any deprecation warnings from response
      reply = reply
        .replace(/⚠️[\s\S]*?(?=\n|$)/g, "") // remove any ⚠️ line
        .replace(/IMPORTANT NOTICE[\s\S]*?(?=\n|$)/gi, "")
        .replace(/Pollinations[\s\S]*?(?=\n|$)/gi, "")
        .trim();

      if (!reply) reply = "Sorry, could not get a response. Please try again!";

      setMessages((prev) => [...prev, { role: "assistant", text: reply }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "Sorry, something went wrong. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const quickQuestions = [
    "Is it safe to go outside?",
    "Should I wear a mask?",
    "Safe for kids to play outside?",
    "What causes high AQI?",
  ];

  return (
    <div
      className="glass-white rounded-2xl shadow-sm animate-fade-up"
      style={{ animationDelay: "0.4s" }}
    >
      {/* Header */}
      <div
        className="flex items-center gap-3 px-5 py-4
                      border-b border-gray-100"
      >
        <div
          className="w-9 h-9 rounded-xl flex items-center
                        justify-center text-lg flex-shrink-0"
          style={{ background: "linear-gradient(135deg,#8b5cf6,#6366f1)" }}
        >
          🤖
        </div>
        <div>
          <h3 className="text-sm font-bold text-gray-700">
            AirZen AI Assistant
          </h3>
          <p className="text-xs text-gray-400">
            Ask me about air quality and health
          </p>
        </div>
        <div
          className="ml-auto flex items-center gap-1.5 px-2.5 py-1
                        rounded-full text-xs font-medium"
          style={{ background: "rgba(34,197,94,0.1)", color: "#16a34a" }}
        >
          <span
            className="w-1.5 h-1.5 rounded-full bg-green-400
                           animate-pulse-dot"
          />
          Live context
        </div>
      </div>

      {/* Messages */}
      <div className="h-64 overflow-y-auto px-4 py-3 space-y-3">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex gap-2 animate-fade-up
                        ${msg.role === "user" ? "flex-row-reverse" : ""}`}
          >
            <div
              className="w-7 h-7 rounded-full flex items-center
                            justify-center text-xs flex-shrink-0 mt-0.5"
              style={{
                background:
                  msg.role === "user"
                    ? "linear-gradient(135deg,#3b82f6,#6366f1)"
                    : "linear-gradient(135deg,#8b5cf6,#6366f1)",
                color: "white",
                fontWeight: 700,
                fontSize: msg.role === "assistant" ? "14px" : "12px",
              }}
            >
              {msg.role === "user" ? "A" : "🤖"}
            </div>
            <div
              className="max-w-xs px-3 py-2 text-xs leading-relaxed"
              style={{
                background:
                  msg.role === "user"
                    ? "linear-gradient(135deg,#3b82f6,#6366f1)"
                    : "rgba(0,0,0,0.04)",
                color: msg.role === "user" ? "#ffffff" : "#374151",
                borderRadius:
                  msg.role === "user"
                    ? "16px 4px 16px 16px"
                    : "4px 16px 16px 16px",
              }}
            >
              {msg.text}
            </div>
          </div>
        ))}

        {/* Loading dots */}
        {loading && (
          <div className="flex gap-2">
            <div
              className="w-7 h-7 rounded-full flex items-center
                            justify-center text-sm"
              style={{ background: "linear-gradient(135deg,#8b5cf6,#6366f1)" }}
            >
              🤖
            </div>
            <div
              className="px-3 py-2 flex items-center gap-1"
              style={{
                background: "rgba(0,0,0,0.04)",
                borderRadius: "4px 16px 16px 16px",
              }}
            >
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="w-1.5 h-1.5 rounded-full bg-gray-400
                             animate-bounce"
                  style={{ animationDelay: `${i * 0.15}s` }}
                />
              ))}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick questions */}
      <div className="px-4 pb-2 flex flex-wrap gap-1.5">
        {quickQuestions.map((q, i) => (
          <button
            key={i}
            onClick={() => sendMessage(q)}
            disabled={loading}
            className="text-xs px-2.5 py-1 rounded-full border
                       border-gray-200 text-gray-500
                       hover:bg-purple-50 hover:text-purple-600
                       hover:border-purple-200 transition-all
                       disabled:opacity-40"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Input */}
      <div className="px-4 pb-4">
        <div
          className="flex gap-2 items-center px-3 py-2.5
                        rounded-xl border border-gray-200 bg-gray-50
                        focus-within:border-purple-400
                        focus-within:ring-2 focus-within:ring-purple-100
                        focus-within:bg-white transition-all"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            placeholder="Ask about air quality, health tips..."
            disabled={loading}
            className="flex-1 bg-transparent text-sm text-gray-700
                       placeholder-gray-400 focus:outline-none"
          />
          <button
            onClick={() => sendMessage()}
            disabled={!input.trim() || loading}
            className="w-8 h-8 rounded-lg flex items-center
                       justify-center text-white flex-shrink-0
                       disabled:opacity-40 transition-all active:scale-95"
            style={{ background: "linear-gradient(135deg,#8b5cf6,#6366f1)" }}
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
            >
              <line x1="22" y1="2" x2="11" y2="13" />
              <polygon points="22 2 15 22 11 13 2 9 22 2" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
