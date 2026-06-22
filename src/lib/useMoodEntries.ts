"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { getSupabase } from "./supabase";
import type { EntryDraft, MoodEntry, MoodId } from "./types";

const STORAGE_KEY = "meimei-mood-entries-v1";

function dateKey(offset = 0) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return date.toISOString().slice(0, 10);
}

function demoEntries(): MoodEntry[] {
  const samples: Array<[number, MoodId, string, string[], number, number, string]> = [
    [0, "happy", "傍晚吹到了很舒服的风，还买到了一盒甜甜的草莓。普通的一天也在偷偷发光。", ["生活碎片", "独处"], 4, 4, "⛅ 多云"],
    [-1, "radiant", "顺利完成了一件拖了很久的事情，奖励自己看了一场电影！", ["工作", "独处"], 5, 4, "☀️ 晴朗"],
    [-2, "calm", "慢慢来，也是在前进。今天读完了喜欢的书。", ["学习", "生活碎片"], 3, 5, "🌧️ 下雨"],
    [-3, "tired", "事情有一点多，但有认真吃饭。今晚要早点睡。", ["工作"], 2, 2, "⛅ 多云"],
    [-5, "happy", "和朋友吃了热腾腾的火锅，笑得脸都酸了。", ["朋友"], 4, 4, "🌙 夜晚"],
    [-7, "sad", "允许自己暂时没力气，低落也只是天气的一种。", ["独处"], 1, 3, "🌧️ 下雨"],
  ];

  return samples.map(([offset, mood, note, tags, energy, sleep, weather], index) => ({
    id: `demo-${dateKey(offset)}-${index}`,
    mood,
    note,
    tags,
    energy,
    sleep,
    weather,
    entry_date: dateKey(offset),
    created_at: `${dateKey(offset)}T${index % 2 ? "19:18" : "10:26"}:00.000Z`,
  }));
}

export type SyncState = "local" | "connecting" | "synced" | "error";

export function useMoodEntries() {
  const [entries, setEntries] = useState<MoodEntry[]>(demoEntries);
  const ready = true;
  const [syncState, setSyncState] = useState<SyncState>("local");
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const stored = window.localStorage?.getItem(STORAGE_KEY);
      if (stored) {
        // Local storage is an external source; hydrate it after the client mounts.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setEntries(JSON.parse(stored) as MoodEntry[]);
      }
    } catch {
      // Some privacy-focused webviews block storage entirely; the journal still works in memory.
    }
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage?.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch {
      // Cloud sync remains available even when a browser blocks local storage.
    }
  }, [entries, ready]);

  useEffect(() => {
    if (!ready) return;
    const supabase = getSupabase();
    if (!supabase) return;

    let active = true;
    async function connect() {
      setSyncState("connecting");
      const { data: sessionData } = await supabase!.auth.getSession();
      let session = sessionData.session;
      if (!session) {
        const { data, error } = await supabase!.auth.signInAnonymously();
        if (error) {
          if (active) setSyncState("error");
          return;
        }
        session = data.session;
      }
      if (!session || !active) return;
      setUserId(session.user.id);

      const { data: remote, error } = await supabase!
        .from("mood_entries")
        .select("*")
        .order("entry_date", { ascending: false });
      if (error) {
        if (active) setSyncState("error");
        return;
      }

      if ((remote?.length ?? 0) === 0 && entries.length > 0) {
        const seed = entries.map((entry) => ({
          id: entry.id,
          mood: entry.mood,
          note: entry.note,
          tags: entry.tags,
          energy: entry.energy,
          sleep: entry.sleep,
          weather: entry.weather,
          entry_date: entry.entry_date,
          created_at: entry.created_at,
          user_id: session!.user.id,
        }));
        const { error: seedError } = await supabase!.from("mood_entries").upsert(seed);
        if (seedError) {
          if (active) setSyncState("error");
          return;
        }
      } else if (remote && remote.length > 0) {
        setEntries(remote as MoodEntry[]);
      }
      if (active) setSyncState("synced");
    }
    connect();
    return () => {
      active = false;
    };
  // The first local snapshot is intentionally used to seed an empty account once.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  const saveEntry = useCallback(async (draft: EntryDraft, editingId?: string) => {
    const now = new Date().toISOString();
    const current = editingId ? entries.find((entry) => entry.id === editingId) : undefined;
    const saved: MoodEntry = {
      ...draft,
      id: editingId ?? crypto.randomUUID(),
      created_at: current?.created_at ?? now,
      updated_at: now,
      ...(userId ? { user_id: userId } : {}),
    };
    setEntries((items) => [saved, ...items.filter((item) => item.id !== saved.id)]);

    const supabase = getSupabase();
    if (supabase && userId) {
      const { error } = await supabase.from("mood_entries").upsert({ ...saved, user_id: userId });
      setSyncState(error ? "error" : "synced");
    }
    return saved;
  }, [entries, userId]);

  const deleteEntry = useCallback(async (id: string) => {
    setEntries((items) => items.filter((item) => item.id !== id));
    const supabase = getSupabase();
    if (supabase && userId) {
      const { error } = await supabase.from("mood_entries").delete().eq("id", id);
      setSyncState(error ? "error" : "synced");
    }
  }, [userId]);

  const sortedEntries = useMemo(
    () => [...entries].sort((a, b) => `${b.entry_date}${b.created_at}`.localeCompare(`${a.entry_date}${a.created_at}`)),
    [entries],
  );

  return { entries: sortedEntries, ready, syncState, saveEntry, deleteEntry };
}
