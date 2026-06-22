export type MoodId = "radiant" | "happy" | "calm" | "tired" | "sad";

export type MoodEntry = {
  id: string;
  user_id?: string;
  mood: MoodId;
  note: string;
  tags: string[];
  energy: number;
  sleep: number;
  weather: string;
  entry_date: string;
  created_at: string;
  updated_at?: string;
};

export type EntryDraft = Omit<MoodEntry, "id" | "created_at" | "user_id" | "updated_at">;

