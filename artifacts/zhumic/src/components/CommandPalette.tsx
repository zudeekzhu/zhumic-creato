import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, PenTool, Library, Bot, Sparkles, BookOpen,
  Settings, Users, Wand2, BookText, Palette, Search, ArrowRight,
} from "lucide-react";

const COMMANDS = [
  { label: "Dashboard", shortcut: "D", href: "/dashboard", icon: LayoutDashboard, group: "Pages" },
  { label: "Create Panel", shortcut: "P", href: "/panel-builder", icon: PenTool, group: "Pages" },
  { label: "My Works", shortcut: "W", href: "/gallery", icon: Library, group: "Pages" },
  { label: "AI Studio", shortcut: "A", href: "/ai-studio", icon: Bot, group: "Pages" },
  { label: "Character Creator", shortcut: "C", href: "/character-creator", icon: Users, group: "Pages" },
  { label: "Story Editor", shortcut: "S", href: "/story-editor", icon: BookText, group: "Pages" },
  { label: "Art Style", shortcut: "", href: "/art-style", icon: Palette, group: "Pages" },
  { label: "Scene Builder", shortcut: "", href: "/scene-builder", icon: Wand2, group: "Pages" },
  { label: "Premium", shortcut: "", href: "/premium", icon: Sparkles, group: "Pages" },
  { label: "Tutorials", shortcut: "", href: "/tutorials", icon: BookOpen, group: "Pages" },
  { label: "Settings", shortcut: "", href: "/settings", icon: Settings, group: "Pages" },
];

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);
  const [, setLocation] = useLocation();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen(o => !o);
        setQuery("");
        setCursor(0);
      }
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 50);
  }, [open]);

  const filtered = COMMANDS.filter(c =>
    c.label.toLowerCase().includes(query.toLowerCase())
  );

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setCursor(c => Math.min(c + 1, filtered.length - 1)); }
    if (e.key === "ArrowUp") { e.preventDefault(); setCursor(c => Math.max(c - 1, 0)); }
    if (e.key === "Enter" && filtered[cursor]) {
      setLocation(filtered[cursor].href);
      setOpen(false);
      setQuery("");
    }
  };

  const navigate = (href: string) => {
    setLocation(href);
    setOpen(false);
    setQuery("");
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-start justify-center pt-[20vh]"
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: -10 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: -10 }}
            transition={{ duration: 0.15 }}
            onClick={e => e.stopPropagation()}
            className="w-full max-w-lg glass-card overflow-hidden border border-primary/30 shadow-2xl"
            style={{ boxShadow: "0 0 60px rgba(124,58,237,0.25)" }}
          >
            {/* Search input */}
            <div className="flex items-center gap-3 px-4 py-3 border-b border-border">
              <Search className="w-4 h-4 text-muted-foreground shrink-0" />
              <input
                ref={inputRef}
                value={query}
                onChange={e => { setQuery(e.target.value); setCursor(0); }}
                onKeyDown={handleKeyDown}
                placeholder="Search pages and actions..."
                className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground text-foreground"
              />
              <kbd className="text-[10px] bg-muted text-muted-foreground px-1.5 py-0.5 rounded border border-border">ESC</kbd>
            </div>

            {/* Results */}
            <div className="max-h-80 overflow-y-auto py-2">
              {filtered.length === 0 ? (
                <p className="text-center text-sm text-muted-foreground py-8">No results for "{query}"</p>
              ) : (
                filtered.map((cmd, i) => (
                  <button
                    key={cmd.href}
                    onClick={() => navigate(cmd.href)}
                    onMouseEnter={() => setCursor(i)}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 transition-colors text-left ${
                      cursor === i ? "bg-primary/15 text-primary" : "text-foreground hover:bg-white/5"
                    }`}
                  >
                    <cmd.icon className={`w-4 h-4 shrink-0 ${cursor === i ? "text-primary" : "text-muted-foreground"}`} />
                    <span className="flex-1 text-sm font-medium">{cmd.label}</span>
                    {cmd.shortcut && (
                      <kbd className="text-[10px] bg-muted text-muted-foreground px-1.5 py-0.5 rounded border border-border">{cmd.shortcut}</kbd>
                    )}
                    <ArrowRight className={`w-3 h-3 shrink-0 transition-opacity ${cursor === i ? "opacity-100 text-primary" : "opacity-0"}`} />
                  </button>
                ))
              )}
            </div>

            {/* Footer hint */}
            <div className="px-4 py-2 border-t border-border flex items-center gap-3 text-[11px] text-muted-foreground">
              <span><kbd className="bg-muted px-1 rounded">↑↓</kbd> navigate</span>
              <span><kbd className="bg-muted px-1 rounded">↵</kbd> open</span>
              <span><kbd className="bg-muted px-1 rounded">⌘K</kbd> toggle</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
