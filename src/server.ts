import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import {
  createChat,
  deleteChat,
  getChats,
  updateChat,
} from "./backend/src/ChatStore.js";
import {
  validateCreateChatMessage,
  validateUpdateChatMessage,
} from "./backend/src/Validation.js";
import { startCompanionCron } from "../cron/companionCron.js";

dotenv.config();

const app = express();

const port = Number(process.env.PORT ?? 4000);
const frontendOrigin = process.env.FRONTEND_ORIGIN ?? "http://localhost:3000";

app.use(cors({ origin: frontendOrigin }));
app.use(express.json());

app.get("/health", (_request, response) => {
  response.json({ status: "ok" });
});

app.get("/api/chats", async (_request, response, next) => {
  try {
    const chats = await getChats();
    response.json({ chats });
  } catch (error) {
    next(error);
  }
});

app.post("/api/chats", async (request, response, next) => {
  const validation = validateCreateChatMessage(request.body);

  if (!validation.ok) {
    response.status(400).json({ error: validation.error });
    return;
  }

  try {
    const chat = await createChat(validation.value);
    response.status(201).json({ chat });
  } catch (error) {
    next(error);
  }
});

app.put("/api/chats/:id", async (request, response, next) => {
  const validation = validateUpdateChatMessage(request.body);

  if (!validation.ok) {
    response.status(400).json({ error: validation.error });
    return;
  }

  try {
    const chat = await updateChat(request.params.id, validation.value);

    if (!chat) {
      response.status(404).json({ error: "Chat message not found." });
      return;
    }

    response.json({ chat });
  } catch (error) {
    next(error);
  }
});

app.delete("/api/chats/:id", async (request, response, next) => {
  try {
    const deleted = await deleteChat(request.params.id);

    if (!deleted) {
      response.status(404).json({ error: "Chat message not found." });
      return;
    }

    response.status(204).send();
  } catch (error) {
    next(error);
  }
});

app.use(
  (
    error: Error,
    _request: express.Request,
    response: express.Response,
    _next: express.NextFunction
  ) => {
    console.error(error);
    response.status(500).json({ error: "Internal server error." });
  }
);

app.listen(port, () => {
  console.log(`Chat API running on http://localhost:${port}`);
  startCompanionCron();
});
