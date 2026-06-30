import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useLocation } from "wouter";
import { useListCharacters, useGeneratePose } from "@workspace/api-client-react";

const DEFAULT_CHARS = ["Aria", "Ken", "Luna"];
const POSES = ["Standing", "Running", "Fighting", "Crying", "Laughing", "Angry", "Sitting", "Falling"] as const;
const BG_THUMBNAILS = [
  { id: "city", label: "City", color: "from-slate-800 to-indigo-900" },
  { id: "forest", label: "Forest", color: "from-green-900 to-emerald-800" },
  { id: "school", label: "School", color: "from-amber-900 to-yellow-800" },
  { id: "rooftop", label: "Rooftop", color: "from-orange-900 to-rose-900" },
  { id: "dungeon", label: "Dungeon", color: "from-gray-950 to-stone-900" },
];
const ANGLES = ["Front", "Side", "3/4 View", "Back"] as const;
type Pose = typeof POSES[number];
type Angle = typeof ANGLES[number];

interface CharPos { name: string; x: number; y: number; pose: Pose }

export default function SceneBuilder() {
  const [, setLocation] = useLocation();
  const { data: apiChars } = useListCharacters();
  const [selectedChars, setSelectedChars] = useState<Set<string>>(new Set(["Aria"]));
  const [positions, setPositions] = useState<CharPos[]>([{ name: "Aria", x: 40, y: 40, pose: "Standing" }]);
  const [activeChar, setActiveChar] = useState("Aria");
  const [selectedBg, setSelectedBg] = useState("city");
  const [warm, setWarm] = useState(true);
  const [intensity, setIntensity] = useState(60);
  const [lightDir, setLightDir] = useState("Top");
  const [selectedAngle, setSelectedAngle] = useState<Angle>("Front");
  const [selectedPose, setSelectedPose] = useState<Pose>("Standing");
  const genPose = useGeneratePose();

  const allChars = [...DEFAULT_CHARS, ...(apiChars?.map(c => c.name) ?? [])].filter((v, i, a) => a.indexOf(v) === i);

  const toggleChar = (name: string) => {
    setSelectedChars(prev => {
      const next = new Set(prev);
      if (next.has(name)) { next.delete(name); setPositions(p => p.filter(c => c.name !== name)); }
      else { next.add(name); setPositions(p => [...p, { name, x: 30 + next.size * 15, y: 40, pose: "Standing" }]); }
      return next;
    });
  };

  const applyPose = () => {
    setPositions(prev => prev.map(c => c.name === activeChar ? { ...c, pose: selectedPose } : c));
  };

  const bg = BG_THUMBNAILS.find(b => b.id === selectedBg);

  return (
    <AppLayout>
      <div className="flex gap-4 h-[calc(100vh-8rem)]">
        {/* Left: Characters & Poses */}
        <div className="w-44 shrink-0 glass-card p-4 space-y-5 overflow-y-auto">
          <div>
            <p className="text-xs text-muted-foreground font-semibold mb-2 uppercase tracking-wider">Characters</p>
            {allChars.map(name => (
              <label key={name} className="flex items-center gap-2 text-sm py-1.5 cursor-pointer">
                <input type="checkbox" checked={selectedChars.has(name)} onChange={() => toggleChar(name)}
                  data-testid={`char-check-${name.toLowerCase()}`} className="accent-primary rounded" />
                {name}
              </label>
            ))}
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-semibold mb-2 uppercase tracking-wider">Pose</p>
            {POSES.map(p => (
              <button key={p} onClick={() => setSelectedPose(p)} data-testid={`pose-${p.toLowerCase()}`}
                className={`w-full text-left px-3 py-1.5 rounded text-xs mb-1 transition-colors ${selectedPose === p ? "bg-primary/20 text-primary" : "hover:bg-white/5 text-muted-foreground"}`}>
                {p}
              </button>
            ))}
            <button onClick={applyPose} className="w-full mt-2 gradient-btn text-white text-xs py-1.5 rounded-lg">Apply Pose</button>
          </div>
        </div>

        {/* Center: Scene Canvas */}
        <div className="flex-1 glass-card overflow-hidden relative">
          <div className={`w-full h-full bg-gradient-to-br ${bg?.color ?? "from-slate-800 to-indigo-900"} relative`}
            style={{ filter: `brightness(${0.5 + intensity / 200}) ${warm ? "saturate(1.2)" : "saturate(0.7) hue-rotate(180deg)"}` }}>
            <div className="absolute inset-0 bg-black/20" />
            <p className="absolute top-4 left-0 right-0 text-center text-xs text-white/40 pointer-events-none">Drag characters to position</p>
            {positions.map((char, i) => (
              <div key={i}
                style={{ left: `${char.x}%`, bottom: `${char.y}%`, position: "absolute", cursor: "grab" }}
                onClick={() => setActiveChar(char.name)}
                data-testid={`scene-char-${char.name.toLowerCase()}`}
                className={`select-none transition-all ${activeChar === char.name ? "ring-2 ring-primary ring-offset-2 ring-offset-transparent rounded-sm" : ""}`}
                onMouseMove={(e) => {
                  if (e.buttons !== 1) return;
                  const parent = e.currentTarget.parentElement!;
                  const rect = parent.getBoundingClientRect();
                  const newX = Math.max(5, Math.min(85, ((e.clientX - rect.left) / rect.width) * 100));
                  const newY = Math.max(5, Math.min(70, ((rect.bottom - e.clientY) / rect.height) * 100));
                  setPositions(prev => prev.map(c => c.name === char.name ? { ...c, x: newX, y: newY } : c));
                }}>
                <div className="flex flex-col items-center gap-1">
                  <div className="w-12 h-20 bg-white/10 border border-white/20 rounded-lg flex items-end justify-center pb-1">
                    <span className="text-white/60 text-[10px]">{char.pose.slice(0, 3)}</span>
                  </div>
                  <span className="text-white/80 text-xs font-medium">{char.name}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Background & Lighting */}
        <div className="w-48 shrink-0 glass-card p-4 space-y-5 overflow-y-auto">
          <div>
            <p className="text-xs text-muted-foreground font-semibold mb-2 uppercase tracking-wider">Background</p>
            <div className="grid grid-cols-2 gap-2 mb-2">
              {BG_THUMBNAILS.map(b => (
                <button key={b.id} onClick={() => setSelectedBg(b.id)} data-testid={`bg-${b.id}`}
                  className={`rounded-lg overflow-hidden border-2 transition-all ${selectedBg === b.id ? "border-primary" : "border-transparent"}`}>
                  <div className={`h-10 bg-gradient-to-br ${b.color}`} />
                  <p className="text-[10px] text-center py-0.5 text-muted-foreground">{b.label}</p>
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-semibold mb-2 uppercase tracking-wider">Lighting</p>
            <div className="flex gap-2 mb-3">
              <button onClick={() => setWarm(true)} className={`flex-1 text-xs py-1.5 rounded-lg border transition-colors ${warm ? "border-amber-500 text-amber-400 bg-amber-500/10" : "border-border text-muted-foreground"}`}>Warm</button>
              <button onClick={() => setWarm(false)} className={`flex-1 text-xs py-1.5 rounded-lg border transition-colors ${!warm ? "border-blue-500 text-blue-400 bg-blue-500/10" : "border-border text-muted-foreground"}`}>Cool</button>
            </div>
            <p className="text-xs text-muted-foreground mb-1">Intensity</p>
            <input type="range" min="0" max="100" value={intensity} onChange={e => setIntensity(Number(e.target.value))}
              className="w-full accent-primary mb-3" />
            <p className="text-xs text-muted-foreground mb-1">Direction</p>
            <div className="flex gap-1">
              {["Top", "Side", "Back"].map(d => (
                <button key={d} onClick={() => setLightDir(d)}
                  className={`flex-1 text-[10px] py-1 rounded border transition-colors ${lightDir === d ? "border-primary text-primary bg-primary/10" : "border-border text-muted-foreground"}`}>
                  {d}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-semibold mb-2 uppercase tracking-wider">AI Pose</p>
            <select value={selectedAngle} onChange={e => setSelectedAngle(e.target.value as Angle)}
              className="w-full bg-input/30 border border-border rounded-lg px-2 py-1.5 text-xs mb-2 focus:outline-none">
              {ANGLES.map(a => <option key={a}>{a}</option>)}
            </select>
            <button onClick={() => genPose.mutate({ data: { character: activeChar, poseType: selectedPose, angle: selectedAngle } })}
              disabled={genPose.isPending}
              className="w-full gradient-btn text-white text-xs py-1.5 rounded-lg disabled:opacity-60">
              {genPose.isPending ? "Generating..." : "Generate Pose"}
            </button>
            {genPose.data && (
              <img src={genPose.data.imageUrl} alt="Generated pose" className="w-full h-24 object-cover rounded-lg mt-2 border border-border" />
            )}
          </div>
          <button onClick={() => setLocation("/story-editor")}
            className="w-full gradient-btn text-white text-sm py-2.5 rounded-xl font-semibold">
            Send to Story Editor
          </button>
        </div>
      </div>
    </AppLayout>
  );
}
