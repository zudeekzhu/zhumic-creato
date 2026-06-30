import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { motion } from "framer-motion";

const STYLES = [
  { id: "chibi", name: "Chibi", desc: "Cute, super-deformed with big heads and soft colors. Perfect for lighthearted stories.", color: "from-pink-900/60 to-rose-700/40" },
  { id: "shonen", name: "Shonen", desc: "Bold lines, dynamic action and sharp angles. Built for intense battle scenes.", color: "from-orange-900/60 to-red-700/40" },
  { id: "shojo", name: "Shojo", desc: "Soft, sparkly and romantic with gentle lines and delicate features.", color: "from-violet-900/60 to-pink-700/40" },
  { id: "josei", name: "Josei", desc: "Mature, realistic emotions with detailed shading and refined aesthetics.", color: "from-slate-900/60 to-purple-800/40" },
  { id: "realistic", name: "Realistic", desc: "True-to-life proportions with textures and cinematic shading.", color: "from-gray-900/60 to-slate-700/40" },
  { id: "moe", name: "Moe", desc: "Kawaii and soft-featured with round shapes and warm pastel colors.", color: "from-cyan-900/60 to-teal-700/40" },
  { id: "horror", name: "Horror", desc: "Dark and intense with dramatic shadow play and unsettling compositions.", color: "from-red-950/80 to-red-900/60" },
  { id: "cgi", name: "CGI", desc: "3D render aesthetic with photorealistic smooth gradients and dynamic lighting.", color: "from-indigo-900/60 to-blue-700/40" },
];

export default function ArtStyle() {
  const [selected, setSelected] = useState(STYLES[0]);
  const [applyToComic, setApplyToComic] = useState(false);

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto flex gap-6">
        {/* Grid */}
        <div className="flex-1">
          <h1 className="text-3xl font-bold mb-2">Art Style</h1>
          <p className="text-muted-foreground text-sm mb-6">Choose the visual style for your characters and comics.</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {STYLES.map((style, i) => (
              <motion.div key={style.id}
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                onClick={() => setSelected(style)}
                data-testid={`style-card-${style.id}`}
                className={`glass-card overflow-hidden cursor-pointer transition-all hover:scale-105 ${selected.id === style.id ? "border-primary neon-glow" : "hover:border-primary/50"}`}>
                <div className={`h-24 bg-gradient-to-br ${style.color} relative`}>
                  {/* Decorative shape */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-30">
                    <div className="w-10 h-16 bg-white rounded-lg" />
                  </div>
                  {selected.id === style.id && (
                    <div className="absolute top-2 right-2 w-4 h-4 bg-primary rounded-full flex items-center justify-center">
                      <div className="w-2 h-2 bg-white rounded-full" />
                    </div>
                  )}
                </div>
                <div className="p-3">
                  <p className="font-semibold text-sm">{style.name}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Preview Panel */}
        <div className="w-64 shrink-0 space-y-4">
          <div className="glass-card p-5">
            <motion.div key={selected.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div className={`w-full h-40 rounded-xl bg-gradient-to-br ${selected.color} mb-4 flex items-center justify-center`}>
                <div className="w-16 h-24 bg-white/10 rounded-lg" />
              </div>
              <h2 className="text-xl font-bold mb-1">{selected.name}</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">{selected.desc}</p>
            </motion.div>
          </div>
          <div className="glass-card p-4 space-y-3">
            <button data-testid="btn-apply-style" className="w-full gradient-btn text-white font-semibold py-2.5 rounded-xl hover:scale-105 transition-transform text-sm">
              Apply to Character
            </button>
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <div onClick={() => setApplyToComic(!applyToComic)}
                className={`w-10 h-5 rounded-full transition-colors relative ${applyToComic ? "bg-primary" : "bg-muted"}`}>
                <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${applyToComic ? "translate-x-5" : "translate-x-0.5"}`} />
              </div>
              Apply to Comic Panels
            </label>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
