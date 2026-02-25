// src/pages/Dashboard.tsx
import React, { useState, useEffect, useRef, useCallback } from "react";
import axios from "axios";
import LivePreview from "@/components/LiveModels/LivePreview";
import { EmotionKey } from "@/components/LiveModels/EmotionMapping";
import UserDropdown from "@/components/ui/UserDropdown";

const MemoLivePreview = React.memo(LivePreview);

interface ChatMessage {
  sender: "user" | "ai";
  text: string;
}

interface ChatSession {
  _id: string;
  title: string;
  messages: ChatMessage[];
  pinned?: boolean;
  updatedAt?: string;
}

interface ModelInfo {
  url: string;
  name: string;
  personality: string;
}

// Map personality frontend -> prompt backend
const personalityToPromptKey: Record<string, string> = {
  default: "default",
  funny: "funny",
  calm: "calm",
};

/**
 * Map những giá trị backend có thể trả về (aliases) về key chuẩn mà frontend + backend cùng hiểu.
 * Ví dụ backend có thể lưu "friendly" hoặc "cheerful" — map về "default" / "funny".
 */
const normalizePersonality = (p: string | undefined | null) => {
  if (!p) return "default";
  const lower = p.toLowerCase();
  if (["default", "friendly"].includes(lower)) return "default";
  if (["funny", "cheerful"].includes(lower)) return "funny";
  if (["calm", "calmness"].includes(lower)) return "calm";
  // fallback
  return "default";
};

const DashboardChatBox: React.FC = () => {
  const [token, setToken] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [emotion, setEmotion] = useState<EmotionKey>("neutral");
  const [chatId, setChatId] = useState<string | null>(null);
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [modelUrl, setModelUrl] = useState<string | undefined>();
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<ChatSession[]>([]);
  const [dropdownOpen, setDropdownOpen] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  // *** IMPORTANT: init with a value that matches <select> option values (default/funny/calm)
  const [modelPersonality, setModelPersonality] = useState<string>("default");
  const [currentModel, setCurrentModel] = useState<ModelInfo | null>(null);
  const [aiName, setAiName] = useState<string>("AI");

  const chatEndRef = useRef<HTMLDivElement>(null);
  const settingsRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  // Ref để đảm bảo sendMessage luôn dùng personality mới nhất
  const modelPersonalityRef = useRef<string>(modelPersonality);
  useEffect(() => {
    modelPersonalityRef.current = modelPersonality;
  }, [modelPersonality]);

  // Click outside để đóng dropdown / search / settings
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        settingsRef.current?.contains(target) ||
        searchRef.current?.contains(target) ||
        dropdownRef.current?.contains(target)
      )
        return;
      setDropdownOpen(null);
      setShowSettings(false);
      setSearchResults([]);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Init token + AI info + sessions
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlToken = params.get("token");
    const storedToken = localStorage.getItem("token");
    const tokenToUse = urlToken || storedToken;
    if (!tokenToUse) return;

    if (urlToken) localStorage.setItem("token", urlToken);
    setToken(tokenToUse);

    const init = async () => {
      try {
        // get model info (name + personality)
        const aiRes = await axios.get("http://localhost:5000/api/user/model-info", {
          headers: { Authorization: `Bearer ${tokenToUse}` },
        });
        const name = aiRes.data.aiName || "AI";
        setAiName(name);

        // Normalize backend personality -> frontend canonical keys (default/funny/calm)
        const backendPersonality = aiRes.data.personality;
        const normalized = normalizePersonality(backendPersonality);
        // Set state AND ref to keep them in sync
        setModelPersonality(normalized);
        modelPersonalityRef.current = normalized;

        // load chats
        const chatRes = await axios.get("http://localhost:5000/api/chat", {
          headers: { Authorization: `Bearer ${tokenToUse}` },
        });
        setSessions(chatRes.data);

        const savedChatId = localStorage.getItem("activeChatId");
        if (savedChatId) {
          const found = chatRes.data.find((s: ChatSession) => s._id === savedChatId);
          if (found) {
            setMessages(found.messages);
            setChatId(found._id);
            return;
          }
        }

        if (urlToken) {
          createWelcomeMessage(name);
          return;
        }

        if (chatRes.data.length > 0) {
          setMessages(chatRes.data[0].messages);
          setChatId(chatRes.data[0]._id);
          localStorage.setItem("activeChatId", chatRes.data[0]._id);
          return;
        }

        createWelcomeMessage(name);
      } catch (err) {
        console.error(err);
        createWelcomeMessage("AI");
      }
    };

    init();
  }, []);

  // Scroll chat mới
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const createWelcomeMessage = (name?: string) => {
    setMessages([{ sender: "ai", text: `Xin chào! Mình là ${name || aiName} đây!` }]);
    setEmotion("wave");
    setChatId(null);
    localStorage.removeItem("activeChatId");
  };

  const loadUserChats = useCallback(
    async (userToken: string | null, chatIdToLoad?: string) => {
      if (!userToken) return;
      try {
        const res = await axios.get("http://localhost:5000/api/chat", {
          headers: { Authorization: `Bearer ${userToken}` },
        });
        setSessions(res.data);
        if (chatIdToLoad) {
          const found = res.data.find((s: ChatSession) => s._id === chatIdToLoad);
          if (found) setMessages(found.messages);
        }
      } catch (err) {
        console.error(err);
      }
    },
    []
  );

  // ====================== SEND MESSAGE (ÁP DỤNG TÍNH CÁCH NGAY) ======================
  const sendMessage = async () => {
    if (!draft.trim() || !token) return;

    const userMessage: ChatMessage = { sender: "user", text: draft.trim() };
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setDraft("");

    try {
      // Lấy tính cách mới nhất từ ref (ref luôn được cập nhật khi state thay đổi)
      const promptKey = personalityToPromptKey[modelPersonalityRef.current] || "default";

      const res = await axios.post(
        "http://localhost:5000/api/chat",
        {
          message: userMessage.text,
          history: updatedMessages,
          chatId,
          promptType: promptKey,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const aiMessage: ChatMessage = { sender: "ai", text: res.data.reply };
      setMessages(prev => [...prev, aiMessage]);
      setEmotion(res.data.emotion);

      if (!chatId && res.data.chatId) {
        setChatId(res.data.chatId);
        localStorage.setItem("activeChatId", res.data.chatId);

        const title = userMessage.text.slice(0, 40) || "Chat mới";
        try {
          await axios.put(
            `http://localhost:5000/api/chat/title/${res.data.chatId}`,
            { title },
            { headers: { Authorization: `Bearer ${token}` } }
          );
        } catch (err) {
          console.warn("Không thể set title:", err);
        }
      }

      await loadUserChats(token, res.data.chatId);
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { sender: "ai", text: "⚠️ Lỗi kết nối AI." }]);
    }
  };
  // ===================================================================================

  const loadSession = (session: ChatSession) => {
    setMessages(session.messages);
    setChatId(session._id);
    localStorage.setItem("activeChatId", session._id);
    setSearchQuery("");
    setSearchResults([]);
    setDropdownOpen(null);
  };

  const renameSession = async (id: string) => {
    if (!token) return;
    const newName = window.prompt("Nhập tên mới cho đoạn chat:");
    if (!newName || !newName.trim()) { setDropdownOpen(null); return; }
    try {
      const res = await axios.put(
        `http://localhost:5000/api/chat/title/${id}`,
        { title: newName.trim() },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSessions(prev => prev.map(s => (s._id === id ? (res.data._id ? (res.data as ChatSession) : { ...s, title: newName.trim() }) : s)));
      await loadUserChats(token);
    } catch (err) {
      console.error(err);
    } finally { setDropdownOpen(null); }
  };

  const deleteSession = async (id: string) => {
    if (!token) return;
    if (!window.confirm("Bạn có chắc chắn muốn xóa đoạn chat này?")) { setDropdownOpen(null); return; }
    try {
      await axios.delete(`http://localhost:5000/api/chat/${id}`, { headers: { Authorization: `Bearer ${token}` } });
      setSessions(prev => prev.filter(s => s._id !== id));
      if (chatId === id) createWelcomeMessage();
      await loadUserChats(token);
    } catch (err) {
      console.error(err);
      setSessions(prev => prev.filter(s => s._id !== id));
      if (chatId === id) createWelcomeMessage();
    } finally { setDropdownOpen(null); }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const q = e.target.value;
    setSearchQuery(q);
    if (!q.trim()) return setSearchResults([]);
    setSearchResults(sessions.filter(s => (s.title || "Chat mới").toLowerCase().includes(q.toLowerCase())));
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      // use the latest personality from ref to avoid stale state
      setModelUrl(url);
      setCurrentModel({ url, name: aiName, personality: modelPersonalityRef.current });
    }
  };

  const handleAiNameChange = async (name: string) => {
    setAiName(name);
    if (!token) return;
    try {
      await axios.put("http://localhost:5000/api/user/model-info", { aiName: name, personality: modelPersonalityRef.current }, { headers: { Authorization: `Bearer ${token}` } });
    } catch (err) { console.error(err); }
  };

  const handlePersonalityChange = async (personality: string) => {
    // Normalize incoming selection just in case (should already be default/funny/calm)
    const normalized = normalizePersonality(personality);
    setModelPersonality(normalized);
    modelPersonalityRef.current = normalized;

    if (!token) return;
    try {
      await axios.put(
        "http://localhost:5000/api/user/model-info",
        { aiName, personality: normalized },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      console.log("✅ Tính cách đã được lưu:", normalized);
    } catch (err) {
      console.error("❌ Lỗi khi lưu tính cách:", err);
    }
  };

  const Dropdown = React.forwardRef<HTMLDivElement, { id: string }>(({ id }, ref) => (
    <div
      ref={ref}
      className="absolute right-0 top-6 bg-white border rounded shadow text-sm z-20 w-28"
      onMouseDown={e => e.stopPropagation()}
      onClick={e => e.stopPropagation()}
    >
      <button className="block px-4 py-2 hover:bg-gray-200 w-full text-left" onClick={() => renameSession(id)}>Đổi tên</button>
      <button className="block px-4 py-2 hover:bg-gray-200 w-full text-left" onClick={() => deleteSession(id)}>Xóa</button>
    </div>
  ));
  Dropdown.displayName = "Dropdown";

  return (
    <div className="flex h-screen bg-gray-100 text-gray-800">
      {/* Sidebar */}
      <aside className="w-1/5 bg-white border-r border-gray-300 p-4 flex flex-col">
        <div className="space-y-2">
          <button
            onClick={() => createWelcomeMessage(aiName)}
            className="w-full bg-green-500 text-white py-2 px-4 rounded"
          >
            + Đoạn chat mới
          </button>
          <div className="relative" ref={searchRef}>
            <input
              type="text"
              placeholder="🔍 Tìm kiếm đoạn chat"
              className="w-full px-3 py-2 border border-gray-300 rounded"
              value={searchQuery}
              onChange={handleSearchChange}
            />
            {searchResults.length > 0 && (
              <ul className="absolute z-10 w-full bg-white border border-gray-300 rounded mt-1 max-h-48 overflow-y-auto shadow">
                {searchResults.map(s => (
                  <li
                    key={s._id}
                    className="px-3 py-2 flex justify-between items-center hover:bg-gray-200 cursor-pointer"
                    onClick={() => loadSession(s)}
                  >
                    {s.title || "Chat mới"} ({s.messages.length})
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto mt-4">
          <p className="font-semibold mb-2">Đoạn chat gần đây</p>
          <ul className="space-y-1">
            {sessions.map(s => (
              <li
                key={s._id}
                className={`px-2 py-1 rounded flex justify-between items-center cursor-pointer relative group ${s._id === chatId ? "bg-blue-200 font-semibold" : "hover:bg-gray-200"}`}
              >
                <span className="flex-1" onClick={() => loadSession(s)}>
                  {s.title || "Chat mới"} ({s.messages.length})
                </span>
                <div className="relative">
                  <button
                    onMouseDown={e => e.stopPropagation()}
                    onClick={e => { e.stopPropagation(); setDropdownOpen(dropdownOpen === s._id ? null : s._id); }}
                    className="opacity-0 group-hover:opacity-100 transition-opacity px-2"
                  >
                    ⋯
                  </button>
                  {dropdownOpen === s._id && <Dropdown ref={dropdownRef} id={s._id} />}
                </div>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mt-4">
          <UserDropdown />
        </div>
      </aside>

      {/* Chatbox */}
      <main className="flex-1 flex flex-col p-4">
        <div className="flex-1 overflow-y-auto bg-white rounded shadow-inner p-4 space-y-3">
          {messages.map((msg, idx) => (
            <div key={idx} className={`mb-2 flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}>
              <span className={`px-3 py-2 rounded-lg max-w-xs break-words ${msg.sender === "user" ? "bg-blue-200" : "bg-gray-200"}`}>
                <strong className="mr-1">{msg.sender === "user" ? "You" : aiName}:</strong>{msg.text}
              </span>
            </div>
          ))}
          <div ref={chatEndRef} />
        </div>
        <div className="mt-2 flex items-center gap-2">
          <input type="text" placeholder="Nhập tin nhắn..." className="flex-1 p-2 border border-gray-300 rounded shadow" value={draft} onChange={e => setDraft(e.target.value)} onKeyDown={e => e.key === "Enter" && sendMessage()} />
          <button className="px-4 py-2 bg-blue-600 text-white rounded shadow hover:bg-blue-700" onClick={sendMessage}>➤</button>
        </div>
      </main>

      {/* Live Preview */}
      <section className="w-1/3 bg-gray-50 border-l border-gray-300 p-4 flex flex-col relative">
        <div className="flex justify-between items-center mb-2 relative">
          <h2 className="text-lg font-semibold">🎥 Live Preview</h2>
          {currentModel && (
            <div className="text-sm text-gray-700">
              <p>🏷️ Tên AI: {currentModel.name}</p>
              <p>🧠 Tính cách: {currentModel.personality}</p>
            </div>
          )}
          <button onClick={() => setShowSettings(!showSettings)} className="text-sm bg-gray-800 text-white px-3 py-1 rounded shadow hover:bg-gray-700 z-10">⚙️</button>
          {showSettings && (
            <div ref={settingsRef} className="absolute right-0 top-full mt-1 w-60 bg-white border rounded shadow-lg z-20 p-3 space-y-3">
              <p className="font-semibold mb-1">Cài đặt model</p>
              <label className="block bg-blue-600 text-white px-3 py-1 rounded shadow hover:bg-blue-700 cursor-pointer">
                📥 Import Model
                <input type="file" accept=".glb" onChange={handleImport} hidden />
              </label>
              <div>
                <p className="text-gray-700 mb-1">🧑‍💻 Tên AI</p>
                <input type="text" placeholder="Nhập tên AI..." className="w-full border px-2 py-1 rounded shadow text-sm" value={aiName} onChange={e => handleAiNameChange(e.target.value)} />
              </div>
              <div>
                <p className="text-gray-700 mb-1">🧠 Tính cách AI</p>
                <select className="w-full border px-2 py-1 rounded shadow text-sm" value={modelPersonality} onChange={e => handlePersonalityChange(e.target.value)}>
                  <option value="default">Thân thiện</option>
                  <option value="funny">Hài hước</option>
                  <option value="calm">Bình tĩnh</option>
                </select>
              </div>
            </div>
          )}
        </div>
        <div className="flex-1 bg-white rounded shadow overflow-hidden">
          <MemoLivePreview modelUrl={modelUrl} emotion={emotion} />
        </div>
      </section>
    </div>
  );
};

export default DashboardChatBox;
