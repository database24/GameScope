
import { useState } from "react";
import axios from "axios";
import { Send, Bot, User, LoaderCircle } from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

function Chatbot() {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hello! I'm GameScope AI Assistant. Ask me about video game sales, genres, platforms, publishers, or market trends."
    }
  ]);
  const [loading, setLoading] = useState(false);

  const sendMessage = async (e) => {
    e.preventDefault();

    if (!question.trim() || loading) return;

    const userQuestion = question.trim();

    setMessages((prev) => [
      ...prev,
      { role: "user", content: userQuestion }
    ]);

    setQuestion("");
    setLoading(true);

    try {
      const response = await axios.post(`${API_URL}/api/chat`, {
        question: userQuestion
      });

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: response.data.answer,
          sources: response.data.sources || []
        }
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Sorry, I could not connect to the GameScope server. Please check that the backend is running."
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="chatbot-page">
      <div className="chatbot-heading">
        <div>
          <h2>GameScope AI Assistant</h2>
          <p>Ask questions about the video game market.</p>
        </div>
        <Bot size={32} />
      </div>

      <div className="chatbot-messages">
        {messages.map((message, index) => (
          <div
            key={index}
            className={`chat-message ${message.role}`}
          >
            <div className="chat-avatar">
              {message.role === "user" ? (
                <User size={18} />
              ) : (
                <Bot size={18} />
              )}
            </div>

            <div className="chat-bubble">
              <p>{message.content}</p>

              {message.sources?.length > 0 && (
                <div className="chat-sources">
                  <strong>Sources:</strong>{" "}
                  {[...new Set(message.sources)].join(", ")}
                </div>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="chat-loading">
            <LoaderCircle size={18} className="spin" />
            Searching the knowledge base...
          </div>
        )}
      </div>

      <form className="chatbot-input" onSubmit={sendMessage}>
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask GameScope something..."
        />

        <button type="submit" disabled={loading || !question.trim()}>
          <Send size={18} />
          Send
        </button>
      </form>
    </div>
  );
}

export default Chatbot;
