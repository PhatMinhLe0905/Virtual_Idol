import Chat from "../models/Chat.js";
import promptMapping from "../prompts/promptMapping.js";
import { getSongListForGPT } from "../services/songService.js";
import { openai } from "../utils/openaiClient.js";

/* ================= SEND MESSAGE ================= */
export const chatWithAI = async (req, res) => {
  try {
    const userId = req.user._id;
    const { message, history = [], chatId, promptType } = req.body;

    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    /* ===== LOAD / CREATE CHAT ===== */
    let chat;
    if (chatId) {
      chat = await Chat.findOne({ _id: chatId, userId });
      if (!chat) return res.status(404).json({ error: "Chat not found" });
    } else {
      chat = await Chat.create({ userId, messages: [] });
    }

    /* ===== FORMAT HISTORY ===== */
    const formattedHistory = history.map(m => ({
      role: m.sender === "user" ? "user" : "assistant",
      content: m.text,
    }));

    /* ===== CHOOSE PROMPT ===== */
    const promptFn =
      promptMapping[promptType] || promptMapping.default;

    const songs = await getSongListForGPT();
    const limitedSongs = songs.slice(0, 100); // tránh prompt quá nặng
    const songListJSON = JSON.stringify(limitedSongs, null, 2);

    const systemPrompt = promptFn(songListJSON);

    /* ===== CALL OPENAI ===== */
    const completion = await openai.chat.completions.create({
      model: "gpt-5.2",//gpt-5.2, gpt-4o-mini
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemPrompt },
        ...formattedHistory,
        { role: "user", content: message },
      ],
    });

    const aiData = JSON.parse(
      completion.choices[0].message.content
    );

    /* ===== SAVE CHAT ===== */
    chat.messages.push({ sender: "user", text: message });
    chat.messages.push({ sender: "ai", text: aiData.reply });
    await chat.save();

    /* ===== RESPONSE ===== */
    res.json({
      chatId: chat._id,
      reply: aiData.reply,
      emotion: aiData.emotion || "neutral",
      suggestedSongs: aiData.suggestedSongs || [],
    });
  } catch (err) {
    console.error("chatWithAI:", err);
    res.status(500).json({ error: "Server error" });
  }
};

/* ================= GET ALL CHATS ================= */
export const getUserChats = async (req, res) => {
  try {
    const chats = await Chat.find({ userId: req.user._id })
      .sort({ updatedAt: -1 });

    res.json(chats);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
};

/* ================= RENAME ================= */
export const renameChat = async (req, res) => {
  const { title } = req.body;

  const chat = await Chat.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id },
    { title },
    { new: true }
  );

  if (!chat) return res.status(404).json({ error: "Chat not found" });

  res.json(chat);
};

/* ================= DELETE ================= */
export const deleteChat = async (req, res) => {
  const deleted = await Chat.findOneAndDelete({
    _id: req.params.id,
    userId: req.user._id,
  });

  if (!deleted) return res.status(404).json({ error: "Chat not found" });

  res.json({ success: true });
};
