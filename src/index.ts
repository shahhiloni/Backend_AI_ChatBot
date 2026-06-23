import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import mongoose from "mongoose";

dotenv.config();

const app = express();

const port = Number(process.env.PORT ?? 4000);
const frontendOrigin = process.env.FRONTEND_ORIGIN ?? "http://localhost:3000";

// Middleware
app.use(cors({ origin: frontendOrigin }));
app.use(express.json());

/* ===========================
   MongoDB Connection
=========================== */
const MONGODB_URI = process.env.MONGODB_URI ?? "mongodb://localhost:27017/ChatBot";

async function connectDB() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("✅ MongoDB Connected");
  } catch (error) {
    console.error("❌ MongoDB Connection Failed:", error);
    process.exit(1);
  }
}

/* ===========================
   Chat Schema & Model
=========================== */
const chatSchema = new mongoose.Schema(
  {
    sender: {
      type: String,
      enum: ["user", "bot"],
      required: true,
    },
    text: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

const Chat = mongoose.model("Chat", chatSchema);

/* ===========================
   Health Check
=========================== */
app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

/* ===========================
   GET All Chats
=========================== */
app.get("/api/chats", async (_req, res) => {
  try {
    // Sorting by createdAt: -1 sends newest first
    const chats = await Chat.find().sort({ createdAt: -1 });
    res.json({ chats });
  } catch (error) {
    console.error("Error fetching chats:", error);
    res.status(500).json({ error: "Failed to fetch chats" });
  }
});

/* ===========================
   CREATE Chat
=========================== */
app.post("/api/chat", async (req, res) => {
  try {
    const { text } = req.body;

    // User message save
    const userMessage = await Chat.create({
      sender: "user",
      text,
    });

    // AI reply
    const botReply = generateReply(text);

    // Bot message save
    const botMessage = await Chat.create({
      sender: "bot",
      text: botReply,
    });

    res.json({
      userMessage,
      botMessage,
    });
  } catch (error) {
    res.status(500).json({
      error: "Something went wrong",
    });
  }
});

/* ===========================
   UPDATE Chat (Fixed & Optimized)
=========================== */
app.put("/api/chats/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { sender, text } = req.body;

    // 1. Build an update object containing ONLY fields that were actually passed
    const updateData = {};
    
    if (sender !== undefined) {
      if (!["user", "bot"].includes(sender)) {
        return res.status(400).json({ error: "sender must be 'user' or 'bot'" });
      }
      updateData.sender = sender;
    }

    if (text !== undefined) {
      if (text.trim() === "") {
        return res.status(400).json({ error: "text cannot be empty" });
      }
      updateData.text = text.trim();
    }

    // 2. Check if the user actually sent anything to update
    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({ error: "No valid fields provided for update" });
    }

    // 3. Update the document safely
    const chat = await Chat.findByIdAndUpdate(
      id,
      { $set: updateData }, // Using $set prevents overwriting unspecified fields with undefined
      { new: true, runValidators: true }
    );

    if (!chat) {
      return res.status(404).json({ error: "Chat not found" });
    }

    res.json({ chat });
  } catch (error) {
    console.error("Error updating chat:", error);
    res.status(500).json({ error: "Failed to update chat" });
  }
});

/* ===========================
   DELETE Chat
=========================== */
app.delete("/api/chats/:id", async (req, res) => {
  try {
    const deletedChat = await Chat.findByIdAndDelete(req.params.id);

    if (!deletedChat) {
      return res.status(404).json({ error: "Chat not found" });
    }

    res.status(200).json({ message: "Chat deleted successfully" });
  } catch (error) {
    console.error("Error deleting chat:", error);
    res.status(500).json({ error: "Failed to delete chat" });
  }
});

/* ===========================
   Start Server
=========================== */
async function startServer() {
  await connectDB();

  app.listen(port, () => {
    console.log(`🚀 Server running on http://localhost:${port}`);
  });
}

startServer();