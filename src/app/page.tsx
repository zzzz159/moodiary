"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  BarChart3,
  Bell,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Cloud,
  Download,
  Feather,
  Heart,
  Home,
  Leaf,
  Menu,
  Moon,
  Pencil,
  Plus,
  Search,
  Settings,
  Smile,
  Sparkles,
  Sun,
  Trash2,
  UserRound,
  X,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { useMemo, useState } from "react";
import { MOODS, TAGS, WEATHER, moodById } from "@/lib/moods";
import type { EntryDraft, MoodEntry, MoodId } from "@/lib/types";
import { useMoodEntries, type SyncState } from "@/lib/useMoodEntries";

type TabId = "today" | "journal" | "calendar" | "insights" | "profile";

const TABS: Array<{ id: TabId; label: string; icon: LucideIcon }> = [
  { id: "today", label: "今日", icon: Home },
  { id: "journal", label: "日记", icon: Feather },
  { id: "calendar", label: "日历", icon: CalendarDays },
  { id: "insights", label: "趋势", icon: BarChart3 },
  { id: "profile", label: "我的", icon: UserRound },
];

const pad = (value: number) => String(value).padStart(2, "0");
const toDateKey = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
const todayKey = () => toDateKey(new Date());

function prettyDate(dateKey: string, withYear = false) {
  const date = new Date(`${dateKey}T12:00:00`);
  const today = todayKey();
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  if (dateKey === today) return "今天";
  if (dateKey === toDateKey(yesterday)) return "昨天";
  return `${withYear ? `${date.getFullYear()}年` : ""}${date.getMonth() + 1}月${date.getDate()}日`;
}

function weekday(dateKey: string) {
  return ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"][new Date(`${dateKey}T12:00:00`).getDay()];
}

function getStreak(entries: MoodEntry[]) {
  const days = new Set(entries.map((entry) => entry.entry_date));
  const cursor = new Date();
  if (!days.has(toDateKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (days.has(toDateKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

function Logo() {
  return (
    <div className="brand-lockup" aria-label="莓莓心晴">
      <motion.div className="brand-mark" whileHover={{ rotate: -8, scale: 1.05 }}>
        <span>莓</span>
        <i />
      </motion.div>
      <div>
        <strong>莓莓心晴</strong>
        <small>把心事轻轻放好</small>
      </div>
    </div>
  );
}

function SyncBadge({ state }: { state: SyncState }) {
  const map = {
    local: ["本机保存", "local"],
    connecting: ["正在同步", "loading"],
    synced: ["云端已同步", "online"],
    error: ["暂存本机", "warning"],
  } as const;
  const [label, className] = map[state];
  return (
    <div className={`sync-badge ${className}`}>
      <span /> {label}
    </div>
  );
}

function MoodPill({ mood, selected, onClick, compact = false }: {
  mood: (typeof MOODS)[number];
  selected?: boolean;
  onClick?: () => void;
  compact?: boolean;
}) {
  return (
    <motion.button
      type="button"
      className={`mood-pill ${selected ? "selected" : ""} ${compact ? "compact" : ""}`}
      style={{ "--mood": mood.color, "--mood-soft": mood.soft } as React.CSSProperties}
      onClick={onClick}
      whileTap={{ scale: 0.93 }}
      aria-pressed={selected}
    >
      <span className="mood-emoji">{mood.emoji}</span>
      <span>{compact ? mood.short : mood.label}</span>
      {selected && <motion.i layoutId="selected-mood" />}
    </motion.button>
  );
}

function EntryCard({ entry, onEdit, onDelete, minimal = false }: {
  entry: MoodEntry;
  onEdit: (entry: MoodEntry) => void;
  onDelete: (id: string) => void;
  minimal?: boolean;
}) {
  const mood = moodById(entry.mood);
  return (
    <motion.article
      className={`entry-card ${minimal ? "minimal" : ""}`}
      style={{ "--entry-color": mood.color, "--entry-soft": mood.soft } as React.CSSProperties}
      layout
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
    >
      <div className="entry-mood">{mood.emoji}</div>
      <div className="entry-body">
        <div className="entry-meta">
          <div>
            <strong>{prettyDate(entry.entry_date)}</strong>
            <span>{weekday(entry.entry_date)} · {entry.weather}</span>
          </div>
          <div className="entry-actions">
            <button type="button" onClick={() => onEdit(entry)} aria-label="编辑"><Pencil size={16} /></button>
            <button type="button" onClick={() => onDelete(entry.id)} aria-label="删除"><Trash2 size={16} /></button>
          </div>
        </div>
        <p>{entry.note || "今天没有写很多，但这份心情已经被好好接住了。"}</p>
        {!minimal && (
          <div className="entry-bottom">
            <div className="tag-row">{entry.tags.map((tag) => <span key={tag}>#{tag}</span>)}</div>
            <div className="tiny-stats"><span><Zap size={13} /> {entry.energy}/5</span><span><Moon size={13} /> {entry.sleep}/5</span></div>
          </div>
        )}
      </div>
    </motion.article>
  );
}

function TodayView({ entries, onCreate, onEdit, onDelete, onNavigate }: {
  entries: MoodEntry[];
  onCreate: (mood?: MoodId) => void;
  onEdit: (entry: MoodEntry) => void;
  onDelete: (id: string) => void;
  onNavigate: (tab: TabId) => void;
}) {
  const hour = new Date().getHours();
  const greeting = hour < 11 ? "早上好" : hour < 18 ? "下午好" : "晚上好";
  const todayEntry = entries.find((entry) => entry.entry_date === todayKey());
  const streak = getStreak(entries);

  return (
    <div className="page-stack">
      <section className="hero-grid">
        <motion.div className="welcome-card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          <div className="berry berry-one">✦</div><div className="berry berry-two">♡</div>
          <div className="eyebrow"><Sun size={15} /> {prettyDate(todayKey(), true)} · {weekday(todayKey())}</div>
          <h1>{greeting}，<br /><em>今天的心情</em>是什么颜色？</h1>
          <p>不用急着解释，先听一听心里的声音。</p>
          <div className="quick-moods">
            {MOODS.map((mood) => <MoodPill key={mood.id} mood={mood} compact onClick={() => onCreate(mood.id)} selected={todayEntry?.mood === mood.id} />)}
          </div>
          <motion.button className="primary-button" onClick={() => onCreate()} whileTap={{ scale: 0.97 }}>
            <Plus size={19} /> {todayEntry ? "再记一份心情" : "写下此刻"}
          </motion.button>
        </motion.div>

        <motion.div className="mascot-card" initial={{ opacity: 0, rotate: 2 }} animate={{ opacity: 1, rotate: 0 }} transition={{ delay: 0.1 }}>
          <div className="quote-mark">“</div>
          <motion.div className="mascot" animate={{ y: [0, -8, 0], rotate: [0, 2, 0] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}>
            <div className="mascot-leaf">◆</div>
            <div className="mascot-face"><i /><b>ᴗ</b><i /></div>
          </motion.div>
          <strong>今天也有认真生活呀</strong>
          <p>每一种感受，都值得被温柔记录。</p>
          <div className="mascot-dots"><span /><span /><span /></div>
        </motion.div>
      </section>

      <section className="stat-strip">
        <div><span className="stat-icon coral"><Sparkles /></span><p><b>{streak}</b> 天</p><small>连续记录</small></div>
        <div><span className="stat-icon green"><Leaf /></span><p><b>{entries.length}</b> 篇</p><small>心情收藏</small></div>
        <div><span className="stat-icon purple"><Heart /></span><p><b>{new Set(entries.map((e) => e.entry_date.slice(0, 7))).size}</b> 月</p><small>陪伴时光</small></div>
      </section>

      <section className="section-block">
        <div className="section-heading"><div><span>RECENT MOMENTS</span><h2>最近的心情碎片</h2></div><button type="button" onClick={() => onNavigate("journal")}>全部日记 <ChevronRight size={16} /></button></div>
        <div className="recent-grid">
          {entries.slice(0, 3).map((entry) => <EntryCard key={entry.id} entry={entry} onEdit={onEdit} onDelete={onDelete} minimal />)}
        </div>
      </section>
    </div>
  );
}

function JournalView({ entries, onCreate, onEdit, onDelete }: {
  entries: MoodEntry[];
  onCreate: () => void;
  onEdit: (entry: MoodEntry) => void;
  onDelete: (id: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<MoodId | "all">("all");
  const filtered = entries.filter((entry) => {
    const matchesMood = filter === "all" || entry.mood === filter;
    const needle = query.trim().toLowerCase();
    return matchesMood && (!needle || entry.note.toLowerCase().includes(needle) || entry.tags.some((tag) => tag.includes(needle)));
  });

  return (
    <div className="page-stack">
      <div className="page-title"><div><span>MY LITTLE MOMENTS</span><h1>心情日记</h1><p>那些细碎的感受，都被好好收藏在这里。</p></div><button className="primary-button small" onClick={onCreate}><Plus size={18} /> 写日记</button></div>
      <div className="journal-tools">
        <label className="search-box"><Search size={18} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="搜索文字或标签…" /></label>
        <div className="filter-row"><button className={filter === "all" ? "active" : ""} onClick={() => setFilter("all")}>全部</button>{MOODS.map((mood) => <button key={mood.id} className={filter === mood.id ? "active" : ""} onClick={() => setFilter(mood.id)}>{mood.emoji} {mood.short}</button>)}</div>
      </div>
      <div className="journal-layout">
        <div className="timeline-line" />
        <AnimatePresence mode="popLayout">
          {filtered.map((entry) => <EntryCard key={entry.id} entry={entry} onEdit={onEdit} onDelete={onDelete} />)}
        </AnimatePresence>
        {filtered.length === 0 && <EmptyState title="没有找到这份心情" text="换个关键词看看，或者现在写下一篇吧。" onClick={onCreate} />}
      </div>
    </div>
  );
}

function CalendarView({ entries, onEdit, onCreate }: {
  entries: MoodEntry[];
  onEdit: (entry: MoodEntry) => void;
  onCreate: () => void;
}) {
  const [cursor, setCursor] = useState(() => new Date());
  const [selected, setSelected] = useState(todayKey());
  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const firstDay = new Date(year, month, 1);
  const offset = (firstDay.getDay() + 6) % 7;
  const total = new Date(year, month + 1, 0).getDate();
  const slots = Array.from({ length: Math.ceil((offset + total) / 7) * 7 }, (_, index) => {
    const day = index - offset + 1;
    return day >= 1 && day <= total ? day : null;
  });
  const byDate = useMemo(() => new Map(entries.map((entry) => [entry.entry_date, entry])), [entries]);
  const selectedEntry = byDate.get(selected);
  const moveMonth = (step: number) => setCursor(new Date(year, month + step, 1));

  return (
    <div className="page-stack">
      <div className="page-title"><div><span>MOOD CALENDAR</span><h1>心晴日历</h1><p>回头看看，你已经走过了许多不同颜色的日子。</p></div></div>
      <div className="calendar-layout">
        <section className="calendar-card">
          <div className="calendar-head"><button onClick={() => moveMonth(-1)}><ChevronLeft /></button><div><strong>{year} 年 {month + 1} 月</strong><span>轻触日期，查看那天的心情</span></div><button onClick={() => moveMonth(1)}><ChevronRight /></button></div>
          <div className="week-row">{["一", "二", "三", "四", "五", "六", "日"].map((day) => <span key={day}>{day}</span>)}</div>
          <div className="calendar-grid">
            {slots.map((day, index) => {
              if (!day) return <div key={`empty-${index}`} />;
              const key = `${year}-${pad(month + 1)}-${pad(day)}`;
              const entry = byDate.get(key);
              const mood = entry ? moodById(entry.mood) : null;
              return (
                <motion.button key={key} className={`${key === selected ? "selected" : ""} ${key === todayKey() ? "today" : ""}`} onClick={() => setSelected(key)} whileTap={{ scale: 0.9 }}>
                  <span>{day}</span>{mood ? <b style={{ background: mood.soft }}>{mood.emoji}</b> : <i />}
                </motion.button>
              );
            })}
          </div>
        </section>
        <aside className="day-preview">
          <div className="day-preview-head"><span>{prettyDate(selected, true)}</span><strong>{weekday(selected)}</strong></div>
          {selectedEntry ? (
            <motion.div key={selectedEntry.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
              <div className="big-mood">{moodById(selectedEntry.mood).emoji}</div>
              <h3>{moodById(selectedEntry.mood).label}</h3>
              <p>“{selectedEntry.note}”</p>
              <div className="tag-row">{selectedEntry.tags.map((tag) => <span key={tag}>#{tag}</span>)}</div>
              <button className="soft-button" onClick={() => onEdit(selectedEntry)}><Pencil size={16} /> 看看这一天</button>
            </motion.div>
          ) : (
            <div className="empty-day"><div>☁️</div><h3>这一天还是空白</h3><p>给它放进一颗小小的心情吧。</p><button className="soft-button" onClick={onCreate}><Plus size={16} /> 记录心情</button></div>
          )}
        </aside>
      </div>
    </div>
  );
}

function InsightsView({ entries }: { entries: MoodEntry[] }) {
  const recent = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));
    const key = toDateKey(date);
    const dayEntries = entries.filter((entry) => entry.entry_date === key);
    const score = dayEntries.length ? Math.round(dayEntries.reduce((sum, entry) => sum + moodById(entry.mood).score, 0) / dayEntries.length) : 0;
    return { key, label: ["日", "一", "二", "三", "四", "五", "六"][date.getDay()], score };
  });
  const counts = MOODS.map((mood) => ({ ...mood, count: entries.filter((entry) => entry.mood === mood.id).length }));
  const total = Math.max(entries.length, 1);
  const average = entries.length ? (entries.reduce((sum, entry) => sum + moodById(entry.mood).score, 0) / entries.length).toFixed(1) : "0";
  const favorite = [...counts].sort((a, b) => b.count - a.count)[0];
  const gradient = counts.map((mood, index) => {
    const start = counts.slice(0, index).reduce((sum, item) => sum + item.count, 0) / total * 100;
    const end = start + mood.count / total * 100;
    return `${mood.color} ${start}% ${end}%`;
  }).join(", ");

  return (
    <div className="page-stack">
      <div className="page-title"><div><span>GENTLE INSIGHTS</span><h1>心情趋势</h1><p>数据不是评判，只是一面温柔的小镜子。</p></div></div>
      <section className="insight-summary">
        <div><span className="stat-icon coral"><Smile /></span><small>平均心晴值</small><strong>{average}<em>/ 5</em></strong><p>正在慢慢变好 ✨</p></div>
        <div><span className="stat-icon green"><Heart /></span><small>最常出现</small><strong>{favorite.emoji} {favorite.short}</strong><p>共记录 {favorite.count} 次</p></div>
        <div><span className="stat-icon purple"><CalendarDays /></span><small>记录总数</small><strong>{entries.length}<em> 篇</em></strong><p>每一篇都算数</p></div>
      </section>
      <div className="insight-grid">
        <section className="chart-card">
          <div className="card-heading"><div><span>最近 7 天</span><h2>心晴波浪</h2></div><Sparkles size={22} /></div>
          <div className="bar-chart">
            {recent.map((day) => <div key={day.key}><div className="bar-track"><motion.i initial={{ height: 0 }} animate={{ height: day.score ? `${day.score * 18}%` : "8%" }} transition={{ delay: 0.15, duration: 0.7 }} className={day.score === 0 ? "empty" : ""}><span>{day.score ? moodById(MOODS[5 - day.score]?.id ?? "calm").emoji : "·"}</span></motion.i></div><b>{day.label}</b></div>)}
          </div>
        </section>
        <section className="chart-card distribution-card">
          <div className="card-heading"><div><span>全部记录</span><h2>心情调色盘</h2></div><Heart size={22} /></div>
          <div className="distribution-body">
            <div className="donut" style={{ background: `conic-gradient(${gradient || "#eee 0 100%"})` }}><div><strong>{entries.length}</strong><span>份心情</span></div></div>
            <div className="legend">{counts.map((mood) => <div key={mood.id}><i style={{ background: mood.color }} /><span>{mood.short}</span><b>{Math.round(mood.count / total * 100)}%</b></div>)}</div>
          </div>
        </section>
      </div>
      <section className="gentle-note"><div>💌</div><p><strong>给此刻的你</strong><br />你不需要每天都开心。能够看见自己的情绪，就已经是一件很勇敢的事。</p></section>
    </div>
  );
}

function ProfileView({ entries, syncState }: { entries: MoodEntry[]; syncState: SyncState }) {
  const [theme, setTheme] = useState("strawberry");
  const exportData = () => {
    const blob = new Blob([JSON.stringify(entries, null, 2)], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `莓莓心晴-${todayKey()}.json`;
    link.click();
    URL.revokeObjectURL(link.href);
  };
  return (
    <div className="page-stack profile-page">
      <div className="page-title"><div><span>MY COZY CORNER</span><h1>我的小窝</h1><p>把这里装扮成你喜欢的样子。</p></div></div>
      <section className="profile-hero"><div className="avatar">🍓<span /></div><div><span>心晴收藏家</span><h2>嗨，今天也辛苦啦</h2><p>已经在这里收藏了 {entries.length} 份心情</p></div><SyncBadge state={syncState} /></section>
      <div className="settings-grid">
        <section className="settings-card"><div className="card-heading"><div><span>APPEARANCE</span><h2>心晴主题</h2></div><Settings size={21} /></div><div className="theme-options">{[
          ["strawberry", "莓果奶油", "#ff829b", "#fff0ed"], ["matcha", "抹茶团子", "#82b99a", "#eef7ef"], ["lavender", "晚安薰衣草", "#a696ca", "#f2eff9"],
        ].map(([id, name, color, bg]) => <button key={id} className={theme === id ? "selected" : ""} onClick={() => setTheme(id)}><i style={{ background: `linear-gradient(135deg, ${color}, ${bg})` }} /> <span>{name}</span>{theme === id && <Check size={16} />}</button>)}</div></section>
        <section className="settings-card"><div className="card-heading"><div><span>DATA & PRIVACY</span><h2>数据与安全</h2></div><Cloud size={21} /></div><div className="setting-list"><div><span className="setting-icon"><Cloud /></span><p><strong>云端同步</strong><small>{syncState === "synced" ? "已通过 Supabase 安全同步" : "当前数据安全保存在本机"}</small></p><SyncBadge state={syncState} /></div><button onClick={exportData}><span className="setting-icon"><Download /></span><p><strong>导出我的日记</strong><small>下载一份 JSON 数据备份</small></p><ChevronRight /></button><div><span className="setting-icon"><Bell /></span><p><strong>温柔提醒</strong><small>每天 21:30 提醒记录</small></p><span className="toggle on"><i /></span></div></div></section>
      </div>
      <section className="about-card"><Logo /><p>莓莓心晴 v1.0 · 愿每一种心情都有地方安放</p><span>Made with ♡</span></section>
    </div>
  );
}

function EmptyState({ title, text, onClick }: { title: string; text: string; onClick: () => void }) {
  return <div className="empty-state"><div>🫧</div><h3>{title}</h3><p>{text}</p><button className="soft-button" onClick={onClick}><Plus size={16} /> 写一篇</button></div>;
}

function EntryEditor({ open, entry, initialMood, onClose, onSave }: {
  open: boolean;
  entry: MoodEntry | null;
  initialMood?: MoodId;
  onClose: () => void;
  onSave: (draft: EntryDraft, editingId?: string) => Promise<void>;
}) {
  const [draft, setDraft] = useState<EntryDraft>(() => entry ? {
    mood: entry.mood,
    note: entry.note,
    tags: entry.tags,
    energy: entry.energy,
    sleep: entry.sleep,
    weather: entry.weather,
    entry_date: entry.entry_date,
  } : {
    mood: initialMood ?? "happy",
    note: "",
    tags: ["生活碎片"],
    energy: 3,
    sleep: 3,
    weather: "☀️ 晴朗",
    entry_date: todayKey(),
  });
  const [saving, setSaving] = useState(false);

  const toggleTag = (tag: string) => setDraft((value) => ({ ...value, tags: value.tags.includes(tag) ? value.tags.filter((item) => item !== tag) : [...value.tags, tag].slice(0, 4) }));
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    await onSave(draft, entry?.id);
    setSaving(false);
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="modal-layer" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <button className="modal-backdrop" onClick={onClose} aria-label="关闭编辑器" />
          <motion.form className="editor-sheet" onSubmit={submit} initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", damping: 28, stiffness: 280 }}>
            <div className="sheet-handle" />
            <div className="editor-head"><div><span>{entry ? "EDIT YOUR MOMENT" : "CAPTURE THIS MOMENT"}</span><h2>{entry ? "编辑这份心情" : "此刻，心里是什么天气？"}</h2></div><button type="button" onClick={onClose}><X /></button></div>
            <div className="editor-scroll">
              <div className="form-group"><label>选择一颗心情</label><div className="editor-moods">{MOODS.map((mood) => <MoodPill key={mood.id} mood={mood} selected={draft.mood === mood.id} onClick={() => setDraft({ ...draft, mood: mood.id })} />)}</div></div>
              <div className="form-row"><div className="form-group"><label htmlFor="entry-date">哪一天</label><input id="entry-date" type="date" value={draft.entry_date} max={todayKey()} onChange={(e) => setDraft({ ...draft, entry_date: e.target.value })} /></div><div className="form-group"><label htmlFor="weather">天气</label><select id="weather" value={draft.weather} onChange={(e) => setDraft({ ...draft, weather: e.target.value })}>{WEATHER.map((weather) => <option key={weather}>{weather}</option>)}</select></div></div>
              <div className="form-group"><label htmlFor="entry-note">想对自己说什么</label><div className="textarea-wrap"><textarea id="entry-note" rows={5} maxLength={360} value={draft.note} onChange={(e) => setDraft({ ...draft, note: e.target.value })} placeholder="开心、委屈、期待，或只是一阵风……都可以写在这里。" /><span>{draft.note.length}/360</span></div></div>
              <div className="form-group"><label>给这份心情贴标签 <small>最多 4 个</small></label><div className="tag-picker">{TAGS.map((tag) => <button type="button" key={tag} className={draft.tags.includes(tag) ? "selected" : ""} onClick={() => toggleTag(tag)}>{draft.tags.includes(tag) && <Check size={13} />} {tag}</button>)}</div></div>
              <div className="slider-grid"><Rating label="今日能量" icon={<Zap size={17} />} value={draft.energy} onChange={(energy) => setDraft({ ...draft, energy })} /><Rating label="昨晚睡眠" icon={<Moon size={17} />} value={draft.sleep} onChange={(sleep) => setDraft({ ...draft, sleep })} /></div>
            </div>
            <div className="editor-footer"><button type="button" className="cancel-button" onClick={onClose}>等会儿再写</button><button className="primary-button" disabled={saving}>{saving ? "正在收藏…" : <><Heart size={18} /> 收藏这份心情</>}</button></div>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Rating({ label, icon, value, onChange }: { label: string; icon: React.ReactNode; value: number; onChange: (value: number) => void }) {
  return <div className="rating"><label>{icon} {label}</label><div>{[1, 2, 3, 4, 5].map((item) => <button type="button" key={item} className={item <= value ? "filled" : ""} onClick={() => onChange(item)}><Heart size={18} fill={item <= value ? "currentColor" : "none"} /></button>)}</div></div>;
}

export default function HomePage() {
  const { entries, ready, syncState, saveEntry, deleteEntry } = useMoodEntries();
  const [activeTab, setActiveTab] = useState<TabId>("today");
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<MoodEntry | null>(null);
  const [initialMood, setInitialMood] = useState<MoodId | undefined>();
  const [toast, setToast] = useState<string | null>(null);

  const openCreate = (mood?: MoodId) => { setEditing(null); setInitialMood(mood); setEditorOpen(true); };
  const openEdit = (entry: MoodEntry) => { setEditing(entry); setInitialMood(undefined); setEditorOpen(true); };
  const handleSave = async (draft: EntryDraft, id?: string) => { await saveEntry(draft, id); setToast(id ? "心情已经重新放好啦" : "这份心情被温柔收藏啦"); window.setTimeout(() => setToast(null), 2600); };
  const handleDelete = async (id: string) => { if (!window.confirm("要把这份心情从日记里移走吗？")) return; await deleteEntry(id); setToast("已经替你轻轻移走了"); window.setTimeout(() => setToast(null), 2400); };

  return (
    <div className="app-shell">
      <header className="topbar"><Logo /><div className="topbar-actions"><SyncBadge state={syncState} /><button aria-label="通知"><Bell size={19} /><i /></button><button aria-label="菜单"><Menu size={20} /></button></div></header>
      <main className="main-content">
        {!ready ? <div className="loading-screen"><div className="loading-berry">莓</div><p>正在铺好柔软的小角落…</p></div> : (
          <div key={activeTab}>
              {activeTab === "today" && <TodayView entries={entries} onCreate={openCreate} onEdit={openEdit} onDelete={handleDelete} onNavigate={setActiveTab} />}
              {activeTab === "journal" && <JournalView entries={entries} onCreate={() => openCreate()} onEdit={openEdit} onDelete={handleDelete} />}
              {activeTab === "calendar" && <CalendarView entries={entries} onEdit={openEdit} onCreate={() => openCreate()} />}
              {activeTab === "insights" && <InsightsView entries={entries} />}
              {activeTab === "profile" && <ProfileView entries={entries} syncState={syncState} />}
          </div>
        )}
      </main>
      <nav className="bottom-nav" aria-label="主导航">
        {TABS.map((tab) => { const Icon = tab.icon; return <button type="button" key={tab.id} className={activeTab === tab.id ? "active" : ""} onClick={() => setActiveTab(tab.id)}><span><Icon size={21} />{activeTab === tab.id && <motion.i layoutId="nav-dot" />}</span><b>{tab.label}</b></button>; })}
        <motion.button className="nav-create" onClick={() => openCreate()} whileTap={{ scale: 0.9 }} aria-label="快速记录"><Plus /></motion.button>
      </nav>
      <EntryEditor key={`${editorOpen}-${editing?.id ?? "new"}-${initialMood ?? "default"}`} open={editorOpen} entry={editing} initialMood={initialMood} onClose={() => setEditorOpen(false)} onSave={handleSave} />
      <AnimatePresence>{toast && <motion.div className="toast" initial={{ opacity: 0, y: 20, x: "-50%" }} animate={{ opacity: 1, y: 0, x: "-50%" }} exit={{ opacity: 0, y: 10, x: "-50%" }}><Check size={17} /> {toast}</motion.div>}</AnimatePresence>
    </div>
  );
}
