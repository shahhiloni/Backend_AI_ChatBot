import mongoose from "mongoose";

const memorySchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      required: true,
    },

    // Basic Info
    name: String,
    nickname: String,
    age: Number,
    gender: String,
    city: String,

    // Personality
    personalityType: String,
    hobbies: [String],
    likes: [String],
    dislikes: [String],

    // Preferences
    favoriteColor: String,
    favoriteFood: String,
    favoriteMovie: String,
    favoriteMusic: String,

    // Emotional Data
    currentMood: String,
    moodHistory: [
      {
        mood: String,
        date: Date,
      },
    ],

    // Relationship Data
    relationshipLevel: {
      type: Number,
      default: 1,
    },

    relationshipStatus: {
      type: String,
      default: "Friend",  
    },

    // Special Dates
    birthday: Date,
    anniversaryDate: Date,

    // Memory
    importantMemories: [
      {
        title: String,
        description: String,
        date: Date,
      },
    ],

    // Daily Life
    work: String,
    education: String,
    goals: [String],

    // AI Notes
    aiNotes: [String],

    // Chat Stats
    totalMessages: {
      type: Number,
      default: 0,
    },

    lastActive: Date,

    // Personal Preferences
    preferredLanguage: {
      type: String,
      default: "English",
    },

    favoriteEmoji: String,

    // AI Boyfriend Settings
    romanticMode: {
      type: Boolean,
      default: true,
    },

    possessiveLevel: {
      type: Number,
      default: 1,
      min: 1,
      max: 10,
    },

    caringLevel: {
      type: Number,
      default: 10,
      min: 1,
      max: 10,
    },
  },
  {
    timestamps: true,
  }
);

export const UserMemory = mongoose.model(
  "UserMemory",
  memorySchema
);