import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import type {
  ChatMessage,
  CreateChatMessageInput,
  UpdateChatMessageInput,
} from "./Types.js";

const currentFile = fileURLToPath(import.meta.url);
const currentDirectory = path.dirname(currentFile);

const dataDirectory = path.resolve(currentDirectory, "..", "data");
const chatsFilePath = path.join(dataDirectory, "chats.json");

async function ensureDataFile(): Promise<void> {
  await mkdir(dataDirectory, { recursive: true });

  try {
    await readFile(chatsFilePath, "utf8");
  } catch {
    await writeFile(chatsFilePath, "[]", "utf8");
  }
}

async function readChats(): Promise<ChatMessage[]> {
  await ensureDataFile();

  const fileContent = await readFile(chatsFilePath, "utf8");

  try {
    return JSON.parse(fileContent) as ChatMessage[];
  } catch {
    return [];
  }
}

async function writeChats(chats: ChatMessage[]): Promise<void> {
  await ensureDataFile();

  await writeFile(
    chatsFilePath,
    JSON.stringify(chats, null, 2),
    "utf8"
  );
}

export async function getChats(): Promise<ChatMessage[]> {
  return await readChats();
}

export async function createChat(
  input: CreateChatMessageInput
): Promise<ChatMessage> {
  const chats = await readChats();

  const now = new Date().toISOString();

  const chat: ChatMessage = {
    id: randomUUID(),
    sender: input.sender,
    text: input.text.trim(),
    createdAt: now,
    updatedAt: now,
  };

  chats.push(chat);

  await writeChats(chats);

  return chat;
}

export async function updateChat(
  id: string,
  input: UpdateChatMessageInput
): Promise<ChatMessage | null> {
  const chats = await readChats();

  const chatIndex = chats.findIndex(
    (chat) => chat.id === id
  );

  if (chatIndex === -1) {
    return null;
  }

  const existingChat = chats[chatIndex];

  const updatedChat: ChatMessage = {
    ...existingChat,
    sender: input.sender ?? existingChat.sender,
    text: input.text?.trim() ?? existingChat.text,
    updatedAt: new Date().toISOString(),
  };

  chats[chatIndex] = updatedChat;

  await writeChats(chats);

  return updatedChat;
}

export async function deleteChat(
  id: string
): Promise<boolean> {
  const chats = await readChats();

  const filteredChats = chats.filter(
    (chat) => chat.id !== id
  );

  if (filteredChats.length === chats.length) {
    return false;
  }

  await writeChats(filteredChats);

  return true;
}