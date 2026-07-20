import { AppLayout } from "@/components/layout/AppLayout";
import { Link } from "wouter";
import { useGetStats, useListComics, useListCharacters } from "@workspace/api-client-react";
import { PenTool, Users, Wand2, BookOpen, Sparkles, ArrowRight, Plus } from "lucide-react";
import { motion } from "framer-motion";

const GENRES = ["Manga", "Shonen", "Shojo", "Chibi", "Realistic", "Horror", "Moe", "CGI"];

const TRENDING = [
  { title: "Blade of Eternity", genre: "Shonen", color: "from-violet-900 to-purple-700" },
  { title: "Starfall Academy", genre: "Shojo", color: "from-pink-900 to-rose-700" },
  { title: "Iron Protocol", genre: "Seinen", color: "from-slate-900 to-indigo-800" },
  { title: "Chibi Warriors", genre: "Chibi", color: "from-cyan-900 to-teal-700" },
];

const QUICK_ACTIONS = [
  { label: "Create Character", icon: Users, href: "/character-creator", color: "text-violet-400" },
  { label: "Build Panel", icon: PenTool, href: "/panel-builder", color: "text-pink-400" },
  { label: "Write Story", icon: BookOpen, href: "/story-editor", color: "text-cyan-400" },
  { label: "AI Polish", icon: Wand2, href: "/ai-studio", color: "text-amber-400" },
];

export default function Dashboard() {
  const { data: stats } = useGetStats();
  const { data: comics } = useListComics();
  const { data: characters } = useListCharacters();

  const recentComics = Array.isArray(comics) ? comics.slice(0, 3) : [];
  const totalChars = stats?.totalCharacters ?? characters?.length ?? 0;

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto space-y-8">

        {/* Hero Banner */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-2xl p-8 bg-gradient-to-br from-primary/30 via-card to-accent/20 border border-border"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-primary/20 text-primary border border-primary/30 rounded-full px-3 py-1 mb-4">
              <Sparkles className="w-3 h-3" /> NEW — AI Panel Generator
            </span>
            <h1 className="text-4xl font-bold mb-2 text-foreground">Start Creating Your Comic</h1>
            <p className="text-muted-foreground mb-6 max-w-lg">Choose a template or begin from scratch. Your story awaits.</p>
            <div className="flex flex-wrap gap-3">
              <Link href="/panel-builder">
                <button data-testid="btn-create-comic" className="gradient-btn text-white font-semibold px-6 py-2.5 rounded-xl hover:scale-105 transition-transform">
                  Create New Comic
                </button>
              </Link>
              <Link href="/character-creator">
                <button data-testid="btn-create-character" className="bg-white/10 border border-white/20 text-foreground font-semibold px-6 py-2.5 rounded-xl hover:bg-white/15 transition-colors">
                  Create Character
                </button>
              </Link>
            </div>
          </div>
          {/* Mini panel previews */}
          <div className="absolute right-8 bottom-4 flex items-end gap-2 opacity-60">
            {[80, 65, 60].map((h, i) => (
              <div key={i} style={{ height: h }} className="w-14 rounded-lg bg-white/5 border border-white/10 backdrop-blur-sm" />
            ))}
          </div>
        </motion.div>

        {/* Stats Row */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Characters", value: totalChars, icon: Users, color: "text-violet-400" },
            { label: "Comics", value: stats?.totalComics ?? comics?.length ?? 0, icon: BookOpen, color: "text-pink-400" },
            { label: "AI Generations", value: stats?.totalGenerations ?? 0, icon: Wand2, color: "text-cyan-400" },
          ].map((stat) => (
            <div key={stat.label} data-testid={`stat-${stat.label.toLowerCase()}`} className="glass-card p-5 flex items-center gap-4">
              <div className={`p-2 rounded-xl bg-white/5 ${stat.color}`}>
                <stat.icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-2xl font-bold">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Trending Comics */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold">Trending Comics</h2>
            <Link href="/gallery" className="text-sm text-primary hover:underline flex items-center gap-1">See All <ArrowRight className="w-3 h-3" /></Link>
          </div>
          <div className="flex gap-4 overflow-x-auto pb-2">
            {TRENDING.map((comic, i) => (
              <div key={i} data-testid={`card-trending-${i}`} className="flex-shrink-0 w-40 glass-card overflow-hidden group cursor-pointer hover:scale-105 transition-transform">
                <div className={`h-24 bg-gradient-to-br ${comic.color}`} />
                <div className="p-3">
                  <p className="font-semibold text-sm truncate">{comic.title}</p>
                  <span className="text-[11px] text-primary bg-primary/10 rounded-full px-2 py-0.5 mt-1 inline-block">{comic.genre}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Latest Creations */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold">My Latest Works</h2>
            <Link href="/gallery" className="text-sm text-primary hover:underline flex items-center gap-1">View All <ArrowRight className="w-3 h-3" /></Link>
          </div>
          <div className="grid grid-cols-3 gap-4">
            {recentComics.length > 0 ? recentComics.map((comic, i) => (
              <div key={comic.id} data-testid={`card-comic-${comic.id}`} className="glass-card overflow-hidden group cursor-pointer hover:border-primary/50 transition-colors">
                <div className="h-32 bg-gradient-to-br from-primary/20 to-accent/20 relative">
                  <span className={`absolute top-2 right-2 text-[10px] font-bold px-2 py-0.5 rounded-full ${comic.status === "published" ? "bg-green-500/20 text-green-400" : "bg-amber-500/20 text-amber-400"}`}>
                    {(comic.status ?? "draft").toUpperCase()}
                  </span>
                </div>
                <div className="p-3">
                  <p className="font-semibold text-sm truncate">{comic.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{comic.genre ?? "Manga"}</p>
                </div>
              </div>
            )) : (
              <div className="col-span-3 glass-card p-8 text-center">
                <p className="text-muted-foreground text-sm">No comics yet — let's create your first one.</p>
                <Link href="/panel-builder">
                  <button className="mt-3 gradient-btn text-white text-sm px-4 py-2 rounded-lg">
                    <Plus className="w-4 h-4 inline mr-1" /> Create Comic
                  </button>
                </Link>
              </div>
            )}
          </div>
        </section>

        {/* Templates Library */}
        <section>
          <h2 className="text-xl font-bold mb-4">Templates Library</h2>
          <div className="flex flex-wrap gap-2 mb-4">
            {GENRES.map((genre) => (
              <button key={genre} data-testid={`filter-${genre.toLowerCase()}`} className="text-sm px-3 py-1.5 rounded-full bg-white/5 border border-white/10 hover:border-primary/50 hover:text-primary transition-colors">
                {genre}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-4 gap-3">
            {GENRES.slice(0, 4).map((genre, i) => (
              <div key={i} className="glass-card p-4 text-center cursor-pointer hover:border-primary/50 hover:scale-105 transition-all">
                <div className="w-full h-20 rounded-lg bg-gradient-to-br from-primary/20 to-accent/10 mb-2" />
                <p className="text-sm font-medium">{genre} Template</p>
              </div>
            ))}
          </div>
        </section>

        {/* Quick Actions */}
        <section>
          <h2 className="text-xl font-bold mb-4">Quick Actions</h2>
          <div className="grid grid-cols-4 gap-4">
            {QUICK_ACTIONS.map((action) => (
              <Link key={action.href} href={action.href}>
                <div data-testid={`quick-action-${action.label.toLowerCase().replace(/\s/g, "-")}`} className="glass-card p-6 text-center cursor-pointer hover:border-primary/50 hover:scale-105 transition-all group">
                  <div className={`inline-flex p-3 rounded-xl bg-white/5 mb-3 group-hover:bg-primary/10 transition-colors ${action.color}`}>
                    <action.icon className="w-6 h-6" />
                  </div>
                  <p className="font-semibold text-sm">{action.label}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </AppLayout>
  );
}
