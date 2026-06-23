import type { ChatSender, CreateChatMessageInput, UpdateChatMessageInput } from "./Types.js";

const validSenders = new Set<ChatSender>(["user", "bot"]);
    
type ValidationResult<T> =
  | { ok: true; value: T }
  | { ok: false; error: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isValidSender(value: unknown): value is ChatSender {
  return typeof value === "string" && validSenders.has(value as ChatSender);
}

function isValidText(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

export function validateCreateChatMessage(body: unknown): ValidationResult<CreateChatMessageInput> {
  if (!isRecord(body)) {
    return { ok: false, error: "Request body must be an object." };
  }

  if (!isValidSender(body.sender)) {
    return { ok: false, error: "sender must be either 'user' or 'bot'." };
  }

  if (!isValidText(body.text)) {
    return { ok: false, error: "text is required." };
  }

  return {
    ok: true,
    value: {
      sender: body.sender,
      text: body.text,
    },
  };
}

export function validateUpdateChatMessage(body: unknown): ValidationResult<UpdateChatMessageInput> {
  if (!isRecord(body)) {
    return { ok: false, error: "Request body must be an object." };
  }

  if (body.sender !== undefined && !isValidSender(body.sender)) {
    return { ok: false, error: "sender must be either 'user' or 'bot'." };
  }

  if (body.text !== undefined && !isValidText(body.text)) {
    return { ok: false, error: "text must not be empty." };
  }

  if (body.sender === undefined && body.text === undefined) {
    return { ok: false, error: "Provide sender or text to update." };
  }

  return {
    ok: true,
    value: {
      sender: body.sender,
      text: body.text,
    },
  };
}