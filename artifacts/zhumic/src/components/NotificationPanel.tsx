import { useState, useRef, useEffect } from "react";
import { Bell, X, Wand2, BookOpen, Star } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Notification {
  id: number;
  icon: React.ElementType;
  iconColor: string;
  title: string;
  desc: string;
  time: string;
  read: boolean;
}

const INITIAL: Notification[] = [
  { id: 1, icon: Wand2, iconColor: "text-violet-400", title: "AI Generation Ready", desc: "Your background for Chapter 3 is complete.", time: "2m ago", read: false },
  { id: 2, icon: BookOpen, iconColor: "text-pink-400", title: "New Tutorial Available", desc: "Advanced AI Pose Generation — watch now.", time: "1h ago", read: false },
  { id: 3, icon: Star, iconColor: "text-amber-400", title: "Upgrade to Premium", desc: "Unlock 10,000 AI points per month.", time: "3h ago", read: true },
];

export function NotificationPanel() {
  const [open, setOpen] = useState(false);
  const [notes, setNotes] = useState(INITIAL);
  const ref = useRef<HTMLDivElement>(null);

  const unread = notes.filter(n => !n.read).length;

  const markAll = () => setNotes(prev => prev.map(n => ({ ...n, read: true })));
  const dismiss = (id: number) => setNotes(prev => prev.filter(n => n.id !== id));

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => { setOpen(o => !o); if (!open && unread > 0) markAll(); }}
        className="relative p-2 text-muted-foreground hover:text-foreground transition-colors"
        aria-label="Notifications"
      >
        <Bell className="w-5 h-5" />
        {unread > 0 && (
          <span className="absolute top-1 right-1 w-4 h-4 bg-pink-500 rounded-full flex items-center justify-center text-[9px] font-bold text-white">
            {unread}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -8 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-full mt-2 w-80 glass-card border border-border shadow-2xl z-50"
            style={{ boxShadow: "0 0 40px rgba(124,58,237,0.2)" }}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-border">
              <h3 className="font-semibold text-sm">Notifications</h3>
              <button onClick={markAll} className="text-xs text-primary hover:underline">Mark all read</button>
            </div>
            <div className="max-h-72 overflow-y-auto">
              {notes.length === 0 ? (
                <p className="text-center text-xs text-muted-foreground py-8">All caught up!</p>
              ) : notes.map(n => (
                <div key={n.id} className={`flex items-start gap-3 px-4 py-3 border-b border-border/50 last:border-0 transition-colors ${!n.read ? "bg-primary/5" : ""}`}>
                  <div className={`p-1.5 rounded-lg bg-white/5 shrink-0 ${n.iconColor}`}>
                    <n.icon className="w-3.5 h-3.5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold truncate">{n.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{n.desc}</p>
                    <p className="text-[10px] text-muted-foreground/60 mt-1">{n.time}</p>
                  </div>
                  <button onClick={() => dismiss(n.id)} className="shrink-0 p-1 text-muted-foreground hover:text-foreground transition-colors">
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
