import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Play, Bookmark, Lock, Clock } from "lucide-react";

const CATEGORIES = [
  {
    name: "Getting Started",
    count: 4,
    tutorials: [
      { title: "Welcome to Zhumic Studio", difficulty: "Beginner", duration: "5:24", progress: null, bookmarked: false, locked: false },
      { title: "Setting Up Your First Project", difficulty: "Beginner", duration: "8:12", progress: null, bookmarked: false, locked: false },
    ],
  },
  {
    name: "Character Design",
    count: 6,
    tutorials: [
      { title: "Creating Your First Anime Character", difficulty: "Beginner", duration: "12:45", progress: null, bookmarked: true, locked: false },
      { title: "Advanced Dress and Outfit Design", difficulty: "Intermediate", duration: "18:30", progress: null, bookmarked: false, locked: false },
    ],
  },
  {
    name: "Panel Layout",
    count: 5,
    tutorials: [
      { title: "Mastering Manga Panel Composition", difficulty: "Advanced", duration: "22:10", progress: null, bookmarked: false, locked: false },
    ],
  },
  {
    name: "Advanced AI Tools",
    count: 3,
    tutorials: [
      { title: "AI Scene Generation Masterclass", difficulty: "Advanced", duration: "35:00", progress: null, bookmarked: false, locked: true },
    ],
  },
];

const DIFFICULTY_COLORS: Record<string, string> = {
  Beginner: "bg-green-500/20 text-green-400",
  Intermediate: "bg-amber-500/20 text-amber-400",
  Advanced: "bg-red-500/20 text-red-400",
};

export default function Tutorials() {
  const [bookmarks, setBookmarks] = useState<Set<string>>(new Set(["Creating Your First Anime Character"]));

  const toggleBookmark = (title: string) => {
    setBookmarks(prev => {
      const next = new Set(prev);
      next.has(title) ? next.delete(title) : next.add(title);
      return next;
    });
  };

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Tutorials</h1>
            <p className="text-muted-foreground text-sm mt-1">Learn everything from character design to AI generation.</p>
          </div>
          <span className="glass-card px-4 py-2 text-sm font-medium text-primary">3 of 10 Completed</span>
        </div>

        {/* Progress */}
        <div className="glass-card p-2 mb-2">
          <div className="h-1.5 bg-muted rounded-full overflow-hidden">
            <div className="h-full w-[30%] bg-gradient-to-r from-primary to-accent rounded-full" />
          </div>
        </div>

        {/* Continue Watching */}
        <section>
          <h2 className="text-lg font-semibold mb-3">Continue Watching</h2>
          <div className="glass-card p-4 flex items-center gap-4">
            <div className="w-32 h-20 rounded-xl bg-gradient-to-br from-primary/30 to-accent/20 flex items-center justify-center flex-shrink-0 relative">
              <Play className="w-8 h-8 text-white/80 fill-white/80" />
            </div>
            <div className="flex-1 min-w-0">
              <span className="text-xs bg-amber-500/20 text-amber-400 rounded-full px-2 py-0.5 font-medium">Intermediate</span>
              <p className="font-semibold mt-1 truncate">Panel Composition Fundamentals</p>
              <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                <Clock className="w-3 h-3" /> 18:30 • 62% complete
              </div>
              <div className="h-1 bg-muted rounded-full mt-2 overflow-hidden">
                <div className="h-full w-[62%] bg-gradient-to-r from-primary to-accent rounded-full" />
              </div>
            </div>
            <button className="gradient-btn text-white text-sm px-4 py-2 rounded-xl shrink-0">Resume</button>
          </div>
        </section>

        {/* Tutorial Categories */}
        {CATEGORIES.map((cat) => (
          <section key={cat.name}>
            <div className="flex items-center gap-2 mb-3">
              <h2 className="text-lg font-semibold">{cat.name}</h2>
              <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">{cat.count}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {cat.tutorials.map((tut) => (
                <div key={tut.title} data-testid={`tutorial-${tut.title.replace(/\s/g,"-").toLowerCase()}`} className="glass-card p-4 flex gap-3 group cursor-pointer hover:border-primary/50 transition-colors">
                  <div className="w-20 h-16 rounded-xl bg-gradient-to-br from-primary/20 to-accent/10 flex items-center justify-center flex-shrink-0 relative">
                    {tut.locked ? (
                      <Lock className="w-5 h-5 text-muted-foreground" />
                    ) : (
                      <Play className="w-5 h-5 text-white/60 fill-white/60 group-hover:scale-110 transition-transform" />
                    )}
                    {tut.locked && (
                      <span className="absolute -top-1 -right-1 text-[9px] bg-amber-500 text-white px-1 py-0.5 rounded-full font-bold">PRO</span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-1">
                      <p className={`font-medium text-sm truncate ${tut.locked ? "text-muted-foreground" : ""}`}>{tut.title}</p>
                      <button onClick={(e) => { e.stopPropagation(); toggleBookmark(tut.title); }}
                        className={`shrink-0 p-1 rounded transition-colors ${bookmarks.has(tut.title) ? "text-primary" : "text-muted-foreground hover:text-foreground"}`}>
                        <Bookmark className="w-3.5 h-3.5" fill={bookmarks.has(tut.title) ? "currentColor" : "none"} />
                      </button>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${DIFFICULTY_COLORS[tut.difficulty]}`}>{tut.difficulty}</span>
                      <span className="text-xs text-muted-foreground flex items-center gap-1"><Clock className="w-3 h-3" />{tut.duration}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </AppLayout>
  );
}
