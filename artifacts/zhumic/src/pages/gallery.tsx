import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Link } from "wouter";
import { useListCharacters, useListComics, useDeleteCharacter, useDeleteComic, getListCharactersQueryKey, getListComicsQueryKey } from "@workspace/api-client-react";
import { Plus, Edit, Trash2, Download, Copy } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

const TABS = ["All", "My Characters", "My Comics", "Drafts", "Completed"];
const GENRE_TABS = ["All", "Newest", "Shonen", "Shojo"];

export default function Gallery() {
  const [activeTab, setActiveTab] = useState("All");
  const [genreTab, setGenreTab] = useState("All");
  const { data: characters } = useListCharacters();
  const { data: comics } = useListComics();
  const deleteChar = useDeleteCharacter();
  const deleteComic = useDeleteComic();
  const qc = useQueryClient();

  const handleDeleteChar = (id: number) => {
    deleteChar.mutate({ id }, { onSuccess: () => qc.invalidateQueries({ queryKey: getListCharactersQueryKey() }) });
  };
  const handleDeleteComic = (id: number) => {
    deleteComic.mutate({ id }, { onSuccess: () => qc.invalidateQueries({ queryKey: getListComicsQueryKey() }) });
  };

  const showChars = activeTab === "All" || activeTab === "My Characters";
  const showComics = activeTab === "All" || activeTab === "My Comics" || activeTab === "Drafts" || activeTab === "Completed";

  const filteredComics = comics?.filter(c => {
    if (activeTab === "Drafts") return c.status === "draft";
    if (activeTab === "Completed") return c.status === "completed";
    if (genreTab !== "All") return c.genre?.toLowerCase() === genreTab.toLowerCase();
    return true;
  }) ?? [];

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">My Works</h1>
            <p className="text-muted-foreground text-sm mt-1">All your created characters, panels, and comics.</p>
          </div>
          <Link href="/character-creator">
            <button data-testid="btn-create-new" className="gradient-btn text-white font-semibold px-5 py-2.5 rounded-xl flex items-center gap-2 hover:scale-105 transition-transform">
              <Plus className="w-4 h-4" /> Create New
            </button>
          </Link>
        </div>

        {/* Genre tabs */}
        <div className="flex gap-2">
          {GENRE_TABS.map(tab => (
            <button key={tab} data-testid={`genre-tab-${tab.toLowerCase()}`} onClick={() => setGenreTab(tab)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${genreTab === tab ? "bg-primary text-white" : "bg-white/5 text-muted-foreground hover:text-foreground"}`}>
              {tab}
            </button>
          ))}
        </div>

        {/* Sub-tabs */}
        <div className="flex gap-1 border-b border-border">
          {TABS.map(tab => (
            <button key={tab} data-testid={`tab-${tab.toLowerCase().replace(/\s/g, "-")}`} onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 text-sm font-medium transition-colors border-b-2 ${activeTab === tab ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}>
              {tab}
            </button>
          ))}
        </div>

        {/* Characters Grid */}
        {showChars && characters && characters.length > 0 && (
          <section>
            <h2 className="text-lg font-semibold mb-3">Characters</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {characters.map(char => (
                <div key={char.id} data-testid={`card-character-${char.id}`} className="glass-card overflow-hidden group">
                  <div className="h-32 bg-gradient-to-br from-violet-900/60 to-purple-700/40 relative flex items-center justify-center">
                    <div className="w-12 h-20 bg-white/10 rounded-lg" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <button onClick={() => handleDeleteChar(char.id)} data-testid={`btn-delete-char-${char.id}`} className="p-1.5 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                      <button className="p-1.5 bg-white/10 text-white rounded-lg hover:bg-white/20">
                        <Download className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <span className="absolute top-2 left-2 text-[10px] font-bold bg-green-500/20 text-green-400 px-1.5 py-0.5 rounded-full">Saved</span>
                  </div>
                  <div className="p-3">
                    <p className="font-semibold text-sm truncate">{char.name}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{char.role ?? "Character"}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Comics Grid */}
        {showComics && (
          <section>
            <h2 className="text-lg font-semibold mb-3">Comics</h2>
            {filteredComics.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {filteredComics.map(comic => (
                  <div key={comic.id} data-testid={`card-comic-${comic.id}`} className="glass-card overflow-hidden group">
                    <div className="h-40 bg-gradient-to-br from-primary/25 to-accent/15 relative flex items-center justify-center">
                      <div className="grid grid-cols-2 gap-1 p-4 w-full h-full">
                        {[...Array(4)].map((_, i) => (
                          <div key={i} className="bg-white/5 rounded" />
                        ))}
                      </div>
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                        <Link href="/panel-builder">
                          <button className="p-1.5 bg-white/10 text-white rounded-lg hover:bg-white/20"><Edit className="w-3.5 h-3.5" /></button>
                        </Link>
                        <button className="p-1.5 bg-white/10 text-white rounded-lg hover:bg-white/20"><Copy className="w-3.5 h-3.5" /></button>
                        <button onClick={() => handleDeleteComic(comic.id)} data-testid={`btn-delete-comic-${comic.id}`} className="p-1.5 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <span className={`absolute top-2 right-2 text-[10px] font-bold px-1.5 py-0.5 rounded-full ${comic.status === "published" ? "bg-green-500/20 text-green-400" : comic.status === "completed" ? "bg-blue-500/20 text-blue-400" : "bg-amber-500/20 text-amber-400"}`}>
                        {(comic.status ?? "DRAFT").toUpperCase()}
                      </span>
                    </div>
                    <div className="p-3">
                      <p className="font-semibold text-sm truncate">{comic.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{comic.genre ?? "Manga"}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="glass-card p-12 text-center">
                <p className="text-muted-foreground">No comics here yet — start creating your story.</p>
                <Link href="/panel-builder">
                  <button className="mt-4 gradient-btn text-white px-5 py-2 rounded-xl text-sm">Build Your First Panel</button>
                </Link>
              </div>
            )}
          </section>
        )}
      </div>
    </AppLayout>
  );
}
