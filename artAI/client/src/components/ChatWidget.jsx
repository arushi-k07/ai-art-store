import { useEffect, useRef, useState } from "react";

// A floating "Ask us anything" chat bubble, visible on every page.
// It talks directly to POST /ai/chatbot/stream and renders the reply
// token-by-token as it streams in, instead of waiting for the full answer.
export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Hi! Ask me about pricing, shipping, materials, or customization." },
  ]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, open]);

  const sendMessage = async (e) => {
    e.preventDefault();
    const question = input.trim();
    if (!question || streaming) return;

    const history = messages.map(({ role, content }) => ({ role, content }));

    setMessages((prev) => [...prev, { role: "user", content: question }, { role: "assistant", content: "" }]);
    setInput("");
    setStreaming(true);

    try {
      const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000";
      const response = await fetch(`${apiUrl}/ai/chatbot/stream`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: question, history }),
      });

      if (!response.body) throw new Error("Streaming isn't supported by this browser");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop();

       for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed.startsWith("data:")) continue;
          const payload = trimmed.slice(5).trim();
          if (payload === "[DONE]") continue;

          let parsed;
          try {
            parsed = JSON.parse(payload);
          } catch {
            continue; // incomplete chunk, wait for the rest to arrive
          }

          if (parsed.error) {
            throw new Error(parsed.error); // this now correctly bubbles up and shows on screen
          }
          if (parsed.token) {
            setMessages((prev) => {
              const next = [...prev];
              next[next.length - 1] = {
                ...next[next.length - 1],
                content: next[next.length - 1].content + parsed.token,
              };
              return next;
            });
          }
        }
      }
    } catch (error) {
      setMessages((prev) => {
        const next = [...prev];
        next[next.length - 1] = { role: "assistant", content: "Sorry, something went wrong. Please try the Contact page instead." };
        return next;
      });
    } finally {
      setStreaming(false);
    }
  };

  return (
    <div style={{ position: "fixed", bottom: 20, right: 20, zIndex: 1000 }}>
      {open && (
        <div className="card" style={{
          width: 320, height: 420, marginBottom: 12, display: "flex", flexDirection: "column",
          boxShadow: "0 8px 30px rgba(0,0,0,0.15)", overflow: "hidden",
        }}>
          <div style={{ background: "var(--primary)", color: "#fff", padding: "12px 16px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <strong>Ask Kaarigar</strong>
            <button onClick={() => setOpen(false)} style={{ background: "none", border: "none", color: "#fff", cursor: "pointer", fontSize: "1.1rem" }}>×</button>
          </div>

          <div ref={scrollRef} style={{ flex: 1, overflowY: "auto", padding: 12, display: "flex", flexDirection: "column", gap: 8 }}>
            {messages.map((m, i) => (
              <div key={i} style={{
                alignSelf: m.role === "user" ? "flex-end" : "flex-start",
                background: m.role === "user" ? "var(--accent-soft)" : "var(--surface-sunken)",
                padding: "8px 12px", borderRadius: 12, maxWidth: "85%", fontSize: "0.9rem",
              }}>
                {m.content || (streaming && i === messages.length - 1 ? "..." : "")}
              </div>
            ))}
          </div>

          <form onSubmit={sendMessage} style={{ display: "flex", borderTop: "1px solid var(--border)", padding: 8, gap: 8 }}>
            <input
              className="input"
              placeholder="Type a question..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={streaming}
            />
            <button className="btn btn-primary" disabled={streaming || !input.trim()}>Send</button>
          </form>
        </div>
      )}

      <button
        className="btn btn-primary"
        onClick={() => setOpen((o) => !o)}
        style={{ borderRadius: "50%", width: 56, height: 56, fontSize: "1.4rem", boxShadow: "0 4px 14px rgba(0,0,0,0.2)" }}
        aria-label="Open chat"
      >
        {open ? "×" : "💬"}
      </button>
    </div>
  );
}