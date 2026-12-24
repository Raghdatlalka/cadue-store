import { useState, useEffect } from "react";

export default function Chat() {
  const [users, setUsers] = useState([]);
  const [selected, setSelected] = useState("");
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [error, setError] = useState("");

  const user = JSON.parse(localStorage.getItem("user") || "null");
  const token = localStorage.getItem("token");
  const API = "https://cadue-store.onrender.com/api/chat";

  useEffect(() => {
    if (!token) return;

    fetch(`${API}/users`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(res => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then(data => setUsers(data.users))
      .catch(() => setError("Failed to load users"));
  }, [token, API]);

  useEffect(() => {
    if (!selected || !token) return;
    let active = true;

    const load = async () => {
      try {
        const res = await fetch(`${API}/${selected}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error();
        const data = await res.json();
        if (active) setMessages(data.messages);
      } catch {
        if (active) setError("Failed to load messages");
      }
    };

    load();
    const timer = setInterval(load, 2000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [selected, token, API]);

  const send = async (e) => {
    e.preventDefault();
    if (!text.trim() || !selected) return;

    try {
      const res = await fetch(API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ receiver: selected, text }),
      });

      if (!res.ok) throw new Error();
      setText("");
      setError("");
    } catch {
      setError("Failed to send message");
    }
  };

  if (!user || !token) return <p>Please log in to chat.</p>;
return (
  <section className="chat-page">
    <h2>CADEAU Messages</h2>

    <div className="chat-layout">

      <div className="chat-users">
        <h3>Chats</h3>

        {users.map(u => (
          <button
            key={u._id}
            className={selected === u._id ? "active" : ""}
            onClick={() => {
              if (selected === u._id) return;
              setMessages([]);
              setSelected(u._id);
              setError("");
            }}
          >
            <span className="chat-avatar">
              {u.name.charAt(0).toUpperCase()}
            </span>
            {u.name}
          </button>
        ))}
      </div>

      <div className="chat-content">

        <h3 className="chat-header">
          {users.find(u => u._id === selected)?.name ||
            "Select a conversation"}
        </h3>

        {error && <p>{error}</p>}

        {selected ? (
          <>
            <div className="chat-messages">
              {messages.map(m => (
                <div
                  key={m._id}
                  className={m.sender === user.id ? "sent" : "received"}
                >
                  {m.text}
                  <small>
                    {new Date(m.createdAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit"
                    })}
                  </small>
                </div>
              ))}
            </div>

            <form className="chat-form" onSubmit={send}>
              <input
                value={text}
                onChange={e => setText(e.target.value)}
                placeholder="Write a message..."
                maxLength={1000}
                required
              />
              <button type="submit">Send</button>
            </form>
          </>
        ) : (
          <p className="chat-empty">
            Select a user to start chatting.
          </p>
        )}

      </div>
    </div>
  </section>
);
}