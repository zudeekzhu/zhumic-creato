import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useListComics, useCreateComic, getListComicsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Plus, FileText, Download } from "lucide-react";

const DEFAULT_CHAPTERS = [
  { id: 1, title: "Ch.1 The Beginning" },
  { id: 2, title: "Ch.2 Into the Storm" },
  { id: 3, title: "Ch.3 Rooftop Battle" },
];

const CHAR_TAGS = ["ARIA", "KEN", "LUNA"];
const EMOTION_TAGS = ["Angry", "Sad", "Happy", "Surprised", "Determined"];

const DEFAULT_SCRIPT = `[PANEL 1]
A sweeping view of the city skyline at night. Neon lights reflect off rain-soaked streets.

NARRATOR: "Three months had passed since the incident. And yet, it still felt like yesterday."

[PANEL 2]
ARIA stands on a rooftop, coat billowing in the wind, eyes fixed on the horizon.

ARIA: "It ends tonight."

[PANEL 3]
KEN appears from the shadows behind her.

KEN: "You sure about this? There's no going back."

[PANEL 4]
Close-up on ARIA's eyes — determined, resolute.

ARIA: "I've never been more sure of anything in my life."`;

export default function StoryEditor() {
  const [chapters, setChapters] = useState(DEFAULT_CHAPTERS);
  const [activeChapter, setActiveChapter] = useState(1);
  const [script, setScript] = useState(DEFAULT_SCRIPT);
  const { data: comics } = useListComics();
  const createComic = useCreateComic();
  const qc = useQueryClient();

  const insertTag = (tag: string) => {
    setScript(prev => prev + `\n${tag}: `);
  };

  const addChapter = () => {
    const next = { id: chapters.length + 1, title: `Ch.${chapters.length + 1} New Chapter` };
    setChapters(prev => [...prev, next]);
    setActiveChapter(next.id);
    setScript("");
  };

  const exportScript = () => {
    const blob = new Blob([script], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "comic-script.txt"; a.click();
    URL.revokeObjectURL(url);
  };

  const saveToComic = () => {
    createComic.mutate({
      data: { title: chapters.find(c => c.id === activeChapter)?.title ?? "My Comic", status: "draft", data: script }
    }, {
      onSuccess: () => qc.invalidateQueries({ queryKey: getListComicsQueryKey() })
    });
  };

  return (
    <AppLayout>
      <div className="flex gap-4 h-[calc(100vh-8rem)]">
        {/* Left: Chapters */}
        <div className="w-48 shrink-0 glass-card p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Chapters</p>
            <button onClick={addChapter} data-testid="btn-add-chapter" className="text-primary hover:text-accent transition-colors">
              <Plus className="w-4 h-4" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto space-y-1">
            {chapters.map(ch => (
              <button key={ch.id} onClick={() => setActiveChapter(ch.id)} data-testid={`chapter-${ch.id}`}
                className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-colors ${activeChapter === ch.id ? "bg-primary/20 text-primary font-semibold" : "text-muted-foreground hover:bg-white/5 hover:text-foreground"}`}>
                {ch.title}
              </button>
            ))}
          </div>
        </div>

        {/* Center: Script Editor */}
        <div className="flex-1 flex flex-col glass-card p-4 gap-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-semibold text-sm">
                {chapters.find(c => c.id === activeChapter)?.title}
              </p>
              <p className="text-xs text-muted-foreground">Scene {activeChapter}: Click to edit script</p>
            </div>
            {/* Rich text buttons */}
            <div className="flex gap-1">
              <button className="px-2 py-1 text-xs bg-white/5 border border-white/10 rounded font-bold hover:border-primary/50 transition-colors">B</button>
              <button className="px-2 py-1 text-xs bg-white/5 border border-white/10 rounded italic hover:border-primary/50 transition-colors">I</button>
              <button className="px-2 py-1 text-xs bg-white/5 border border-white/10 rounded hover:border-primary/50 transition-colors">H1</button>
            </div>
          </div>

          {/* Character & Emotion Tags */}
          <div className="flex flex-wrap gap-2">
            <span className="text-xs text-muted-foreground self-center">Characters:</span>
            {CHAR_TAGS.map(tag => (
              <button key={tag} onClick={() => insertTag(`@${tag}`)} data-testid={`tag-${tag.toLowerCase()}`}
                className="text-xs px-2 py-1 bg-primary/10 border border-primary/20 text-primary rounded-full hover:bg-primary/20 transition-colors">
                @{tag}
              </button>
            ))}
            <span className="text-xs text-muted-foreground self-center ml-2">Emotions:</span>
            {EMOTION_TAGS.map(tag => (
              <button key={tag} onClick={() => insertTag(`[${tag}]`)}
                className="text-xs px-2 py-1 bg-accent/10 border border-accent/20 text-accent rounded-full hover:bg-accent/20 transition-colors">
                {tag}
              </button>
            ))}
          </div>

          <textarea
            data-testid="script-editor"
            value={script}
            onChange={e => setScript(e.target.value)}
            className="flex-1 bg-input/20 border border-border rounded-xl p-4 text-sm font-mono leading-relaxed resize-none focus:outline-none focus:ring-1 focus:ring-primary text-foreground"
            placeholder="Start writing your comic script here..."
            style={{ fontFamily: "Menlo, monospace" }}
          />

          {/* Export */}
          <div className="flex gap-2">
            <button onClick={exportScript} data-testid="btn-export-script" className="flex items-center gap-1.5 text-xs px-3 py-2 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-colors">
              <Download className="w-3.5 h-3.5" /> Export Script
            </button>
            <button className="flex items-center gap-1.5 text-xs px-3 py-2 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-colors">
              <FileText className="w-3.5 h-3.5" /> Export PNG
            </button>
            <button onClick={saveToComic} disabled={createComic.isPending}
              className="flex items-center gap-1.5 text-xs px-3 py-2 gradient-btn text-white rounded-lg ml-auto disabled:opacity-60">
              <Plus className="w-3.5 h-3.5" /> {createComic.isPending ? "Saving..." : "Save to Comics"}
            </button>
          </div>
        </div>

        {/* Right: Panel Previews */}
        <div className="w-44 shrink-0 glass-card p-4 space-y-3 overflow-y-auto">
          <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Panels</p>
          <p className="text-xs text-muted-foreground">Click a panel to jump to its script section.</p>
          {[...Array(6)].map((_, i) => (
            <div key={i} data-testid={`panel-thumb-${i}`}
              className="glass-card p-2 cursor-pointer hover:border-primary/50 transition-colors">
              <div className="h-20 bg-gradient-to-br from-primary/10 to-accent/10 rounded-lg mb-1.5 flex items-center justify-center">
                <span className="text-xs text-muted-foreground">Panel {i + 1}</span>
              </div>
              <p className="text-[10px] text-muted-foreground truncate">
                {i === 0 ? "City skyline, night" : i === 1 ? "ARIA on rooftop" : i === 2 ? "KEN approaches" : `Scene ${i + 1}`}
              </p>
            </div>
          ))}
        </div>
      </div>
    </AppLayout>
  );
}
