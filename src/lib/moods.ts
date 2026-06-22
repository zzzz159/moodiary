import type { MoodId } from "./types";

export const MOODS: Array<{
  id: MoodId;
  emoji: string;
  label: string;
  short: string;
  score: number;
  color: string;
  soft: string;
}> = [
  { id: "radiant", emoji: "🥰", label: "闪闪发光", short: "超棒", score: 5, color: "#ff7f99", soft: "#ffe3ea" },
  { id: "happy", emoji: "😊", label: "开心轻盈", short: "开心", score: 4, color: "#ffad61", soft: "#fff0da" },
  { id: "calm", emoji: "😌", label: "平静柔软", short: "平静", score: 3, color: "#8fcfb2", soft: "#e0f4e9" },
  { id: "tired", emoji: "🥱", label: "有点疲惫", short: "疲惫", score: 2, color: "#95a9dc", soft: "#e9edfb" },
  { id: "sad", emoji: "🥺", label: "需要抱抱", short: "低落", score: 1, color: "#a99ac8", soft: "#eee9f7" },
];

export const TAGS = ["生活碎片", "工作", "学习", "家人", "朋友", "恋爱", "运动", "独处"];

export const WEATHER = ["☀️ 晴朗", "⛅ 多云", "🌧️ 下雨", "🌙 夜晚", "🌈 彩虹"];

export const moodById = (id: MoodId) => MOODS.find((mood) => mood.id === id) ?? MOODS[2];

