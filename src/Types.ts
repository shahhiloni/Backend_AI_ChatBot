export type ChatSender = "user" | "bot";

export type ChatMessage = {
  id: string;
  sender: ChatSender;
  text: string;
  createdAt: string;
  updatedAt: string;
};

export type CreateChatMessageInput = {
  sender: ChatSender;
  text: string;
};

export type UpdateChatMessageInput = {
  sender?: ChatSender;
  text?: string;
};