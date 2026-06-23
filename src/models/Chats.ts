import mongoose from "mongoose";

const memorySchema = new mongoose.Schema(
  {
    userId: String,

    name: String,
    nickname: String,

    currentMood: String,

    favoriteColor: String,
    favoriteFood: String,

    hobbies: [String],

    relationshipLevel: {
      type: Number,
      default: 1,
    },

    aiNotes: [String],

    lastActive: Date,
  },
  {
    timestamps: true,
  }
);

export const UserMemory =
  mongoose.model(
    "Chats",
    memorySchema
  );