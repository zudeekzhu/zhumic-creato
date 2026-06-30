import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useLocation } from "wouter";
import { useGenerateBackground, useListCharacters } from "@workspace/api-client-react";
import { Undo2, Redo2, ZoomOut, ZoomIn, Maximize2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const TEMPLATES = [
  { id: "full", label: "Full Page", panels: [{ x: 0, y: 0, w: 100, h: 100 }] },
  { id: "two", label: "2-Panel", panels: [{ x: 0, y: 0, w: 100, h: 48 }, { x: 0, y: 52, w: 100, h: 48 }] },
  { id: "three-v", label: "3-Vertical", panels: [{ x: 0, y: 0, w: 31, h: 100 }, { x: 34, y: 0, w: 31, h: 100 }, { x: 68, y: 0, w: 32, h: 100 }] },
  { id: "four", label: "4-Grid", panels: [{ x: 0, y: 0, w: 48, h: 48 }, { x: 52, y: 0, w: 48, h: 48 }, { x: 0, y: 52, w: 48, h: 48 }, { x: 52, y: 52, w: 48, h: 48 }] },
  { id: "six", label: "6-Manga", panels: [{ x: 0, y: 0, w: 65, h: 45 }, { x: 68, y: 0, w: 32, h: 22 }, { x: 68, y: 23, w: 32, h: 22 }, { x: 0, y: 48, w: 32, h: 52 }, { x: 34, y: 48, w: 32, h: 52 }, { x: 68, y: 48, w: 32, h: 52 }] },
];

const BUBBLES = ["Standard", "Shout", "Whisper", "Thought"];
const BG_STYLES = ["City", "Forest", "School", "Rooftop", "Dungeon", "Space", "Ocean"] as const;
const BG_TIMES = ["Day", "Night", "Sunset", "Dawn"] as const;
const BG_MOODS = ["Dramatic", "Romantic", "Horror", "Comedy", "Action"] as const;
const SCENE_TONES = ["Dramatic", "Romantic", "Horror", "Comedy"];
const BORDER_STYLES = ["Solid", "Dashed", "Double"];

type BgStyle = typeof BG_STYLES[number];
type BgTime = typeof BG_TIMES[number];
type BgMood = typeof BG_MOODS[number];

export default function PanelBuilder() {
  const [, setLocation] = useLocation();
  const [template, setTemplate] = useState(TEMPLATES[3]);
  const [activePanel, setActivePanel] = useState(0);
  const [zoom, setZoom] = useState(100);
  const [borderThickness, setBorderThickness] = useState(2);
  const [borderStyle, setBorderStyle] = useState("Solid");
  const [showBgModal, setShowBgModal] = useState(false);
  const [bgStyle, setBgStyle] = useState<BgStyle>("City");
  const [bgTime, setBgTime] = useState<BgTime>("Day");
  const [bgMood, setBgMood] = useState<BgMood>("Dramatic");
  const [panelBgs, setPanelBgs] = useState<Record<number, string>>({});
  const genBg = useGenerateBackground();
  const { data: characters } = useListCharacters();

  const handleGenerate = () => {
    genBg.mutate({ data: { style: bgStyle, time: bgTime, mood: bgMood } }, {
      onSuccess: (res) => {
        setPanelBgs(prev => ({ ...prev, [activePanel]: res.imageUrl }));
        setShowBgModal(false);
      }
    });
  };

  const applyBgToPanel = () => {
    const lastGenUrl = genBg.data?.imageUrl;
    if (lastGenUrl) setPanelBgs(prev => ({ ...prev, [activePanel]: lastGenUrl }));
  };

  const canvasW = 380 * (zoom / 100);
  const canvasH = 520 * (zoom / 100);

  return (
    <AppLayout>
      <div className="flex flex-col gap-3 h-[calc(100vh-8rem)]">
        {/* Toolbar */}
        <div className="flex items-center gap-3 glass-card px-4 py-2.5 shrink-0">
          <button className="p-1.5 hover:text-primary transition-colors"><Undo2 className="w-4 h-4" /></button>
          <button className="p-1.5 hover:text-primary transition-colors"><Redo2 className="w-4 h-4" /></button>
          <div className="h-4 w-px bg-border mx-1" />
          <button onClick={() => setZoom(z => Math.max(50, z - 25))} className="p-1.5 hover:text-primary transition-colors"><ZoomOut className="w-4 h-4" /></button>
          <span className="text-sm text-muted-foreground w-12 text-center">{zoom}%</span>
          <button onClick={() => setZoom(z => Math.min(200, z + 25))} className="p-1.5 hover:text-primary transition-colors"><ZoomIn className="w-4 h-4" /></button>
          <button className="p-1.5 hover:text-primary transition-colors"><Maximize2 className="w-4 h-4" /></button>
          <div className="ml-auto flex gap-2">
            <button onClick={() => setLocation("/scene-builder")} className="gradient-btn text-white text-sm px-4 py-1.5 rounded-lg">Next: Scene Builder</button>
          </div>
        </div>

        <div className="flex gap-4 flex-1 min-h-0">
          {/* Left Panel */}
          <div className="w-44 shrink-0 glass-card p-4 overflow-y-auto space-y-5">
            <div>
              <p className="text-xs text-muted-foreground font-semibold mb-2 uppercase tracking-wider">Templates</p>
              <div className="space-y-1">
                {TEMPLATES.map(t => (
                  <button key={t.id} onClick={() => { setTemplate(t); setActivePanel(0); }} data-testid={`template-${t.id}`}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${template.id === t.id ? "bg-primary/20 text-primary" : "hover:bg-white/5 text-muted-foreground"}`}>
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-semibold mb-2 uppercase tracking-wider">Speech Bubbles</p>
              <div className="space-y-1">
                {BUBBLES.map(b => (
                  <div key={b} className="px-3 py-2 rounded-lg text-sm border border-border hover:border-primary/50 cursor-grab text-muted-foreground hover:text-foreground transition-colors">
                    {b}
                  </div>
                ))}
              </div>
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-semibold mb-2 uppercase tracking-wider">Characters</p>
              {["Aria", "Ken", "Luna", ...(characters?.map(c => c.name) ?? [])].filter((v, i, a) => a.indexOf(v) === i).map(name => (
                <div key={name} className="px-3 py-2 rounded-lg text-sm border border-border hover:border-primary/50 cursor-grab text-muted-foreground hover:text-foreground transition-colors mb-1">
                  {name}
                </div>
              ))}
            </div>
            <button onClick={() => setShowBgModal(true)} data-testid="btn-gen-background" className="w-full gradient-btn text-white text-xs py-2 rounded-lg">
              Generate AI Background
            </button>
            {genBg.data && (
              <button onClick={applyBgToPanel} className="w-full bg-white/5 border border-white/10 text-xs py-2 rounded-lg hover:bg-white/10 transition-colors">
                Apply Background
              </button>
            )}
          </div>

          {/* Center: Canvas */}
          <div className="flex-1 glass-card flex items-center justify-center overflow-auto p-4 relative">
            <div style={{ width: canvasW, height: canvasH, transition: "width 0.2s, height 0.2s" }}
              className="bg-white rounded-lg relative overflow-hidden border border-border shadow-2xl">
              {template.panels.map((panel, i) => (
                <div key={i}
                  onClick={() => setActivePanel(i)}
                  data-testid={`panel-${i}`}
                  style={{
                    position: "absolute",
                    left: `${panel.x}%`, top: `${panel.y}%`,
                    width: `${panel.w}%`, height: `${panel.h}%`,
                    border: `${borderThickness}px ${borderStyle.toLowerCase()} ${activePanel === i ? "#7C3AED" : "#333"}`,
                    backgroundImage: panelBgs[i] ? `url(${panelBgs[i]})` : undefined,
                    backgroundSize: "cover", backgroundPosition: "center",
                  }}
                  className={`cursor-pointer transition-all ${activePanel === i ? "ring-2 ring-primary ring-inset" : ""} ${!panelBgs[i] ? "bg-gray-100" : ""}`}>
                  {!panelBgs[i] && (
                    <div className="w-full h-full flex items-center justify-center text-gray-300 text-xs">
                      Panel {i + 1}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Right: Properties */}
          <div className="w-48 shrink-0 glass-card p-4 space-y-5 overflow-y-auto">
            <p className="text-sm font-semibold">Panel {activePanel + 1} Properties</p>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Border Thickness</p>
              <input type="range" min="0" max="8" value={borderThickness} onChange={e => setBorderThickness(Number(e.target.value))}
                className="w-full accent-primary" />
              <p className="text-xs text-right text-muted-foreground">{borderThickness}px</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-2">Border Style</p>
              {BORDER_STYLES.map(s => (
                <button key={s} onClick={() => setBorderStyle(s)}
                  className={`w-full text-left px-3 py-1.5 rounded text-xs mb-1 transition-colors ${borderStyle === s ? "bg-primary/20 text-primary" : "hover:bg-white/5 text-muted-foreground"}`}>
                  {s}
                </button>
              ))}
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-2">Scene Tone</p>
              <div className="flex flex-wrap gap-1">
                {SCENE_TONES.map(t => (
                  <button key={t} className="text-xs px-2 py-1 bg-white/5 border border-white/10 rounded hover:border-primary/50 transition-colors">{t}</button>
                ))}
              </div>
            </div>
            {panelBgs[activePanel] && (
              <div>
                <p className="text-xs text-muted-foreground mb-1">Background</p>
                <img src={panelBgs[activePanel]} alt="bg" className="w-full h-20 object-cover rounded-lg border border-border" />
                <button onClick={() => setPanelBgs(p => { const n = { ...p }; delete n[activePanel]; return n; })}
                  className="text-xs text-destructive mt-1 hover:underline">Remove</button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Background Generator Modal */}
      <AnimatePresence>
        {showBgModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
              className="glass-card p-6 w-full max-w-sm space-y-4">
              <h3 className="text-lg font-bold">AI Background Generator</h3>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Scene Style</label>
                <select value={bgStyle} onChange={e => setBgStyle(e.target.value as BgStyle)}
                  className="w-full bg-input/30 border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary">
                  {BG_STYLES.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Time of Day</label>
                <select value={bgTime} onChange={e => setBgTime(e.target.value as BgTime)}
                  className="w-full bg-input/30 border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary">
                  {BG_TIMES.map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Mood</label>
                <select value={bgMood} onChange={e => setBgMood(e.target.value as BgMood)}
                  className="w-full bg-input/30 border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary">
                  {BG_MOODS.map(m => <option key={m}>{m}</option>)}
                </select>
              </div>
              {genBg.data && (
                <div>
                  <img src={genBg.data.imageUrl} alt="Generated background" className="w-full h-32 object-cover rounded-xl border border-border" />
                  <button onClick={() => { setPanelBgs(prev => ({ ...prev, [activePanel]: genBg.data!.imageUrl })); setShowBgModal(false); }}
                    className="w-full mt-2 gradient-btn text-white text-sm py-2 rounded-lg">
                    Apply to Panel {activePanel + 1}
                  </button>
                </div>
              )}
              <div className="flex gap-2">
                <button onClick={() => setShowBgModal(false)}
                  className="flex-1 bg-white/5 border border-white/10 text-sm py-2 rounded-lg hover:bg-white/10 transition-colors">
                  Cancel
                </button>
                <button onClick={handleGenerate} disabled={genBg.isPending} data-testid="btn-generate-bg-submit"
                  className="flex-1 gradient-btn text-white text-sm py-2 rounded-lg disabled:opacity-60">
                  {genBg.isPending ? "Generating..." : "Generate"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </AppLayout>
  );
}
