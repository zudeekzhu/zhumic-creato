import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useLocation } from "wouter";
import { useCreateCharacter, getListCharactersQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, Check } from "lucide-react";

const STEPS = ["Gender", "Body Type", "Face", "Hair", "Eyes", "Skin", "Outfit", "Accessories", "Save"];

const GENDER_OPTIONS = [
  { value: "male", label: "Male", symbol: "♂" },
  { value: "female", label: "Female", symbol: "♀" },
  { value: "nonbinary", label: "Non-binary", symbol: "⚧" },
];
const BODY_TYPES = ["Slim", "Athletic", "Heavy", "Stylized"];
const FACE_TYPES = ["Sharp", "Soft", "Round", "Anime", "Realistic"];
const HAIR_STYLES = ["Short", "Long", "Ponytail", "Spiky", "Twin Tails", "Bob", "None"];
const HAIR_COLORS = ["#1a1a2e", "#8B5CF6", "#EC4899", "#F59E0B", "#10B981", "#EF4444", "#FFFFFF", "#6B7280"];
const EYE_STYLES = ["Manhwa", "Shonen", "Shojo", "Moe", "Realistic"];
const EYE_COLORS = ["#1a1a2e", "#2563eb", "#7c3aed", "#10B981", "#EF4444", "#F59E0B"];
const OUTFIT_PRESETS = ["School", "Armor", "Casual", "Formal", "Ninja", "Sci-Fi", "None"];
const ACCESSORIES: Record<string, string[]> = {
  Head: ["Hat", "Hairpin", "Crown", "Cap"],
  Face: ["Glasses", "Mask", "Bandage"],
  Body: ["Bag", "Belt", "Shield"],
  Hands: ["Sword", "Staff", "Bow"],
};
const ROLES = ["Hero", "Villain", "Side Character", "Mentor"];
const ART_STYLES = ["Shonen", "Shojo", "Chibi", "Moe", "Manhwa"];

interface CharState {
  gender: string; bodyType: string; faceType: string;
  hairStyle: string; hairColor: string; eyeStyle: string; eyeColor: string;
  skinTone: string; outfit: string; accessories: string[];
  name: string; role: string; artStyle: string;
}

const DEFAULT_STATE: CharState = {
  gender: "female", bodyType: "Athletic", faceType: "Anime",
  hairStyle: "Long", hairColor: "#8B5CF6", eyeStyle: "Manhwa", eyeColor: "#1a1a2e",
  skinTone: "#FDDCB5", outfit: "School", accessories: [],
  name: "", role: "Hero", artStyle: "Shonen",
};

// Simple SVG mannequin that reflects character state
function Mannequin({ state }: { state: CharState }) {
  const skinFill = state.skinTone || "#FDDCB5";
  const hairFill = state.hairColor || "#8B5CF6";
  const eyeFill = state.eyeColor || "#1a1a2e";
  const outfitColors: Record<string, string> = {
    School: "#4F46E5", Armor: "#6B7280", Casual: "#7C3AED", Formal: "#1F2937", Ninja: "#111827", "Sci-Fi": "#0E7490", None: "transparent"
  };
  const outfitFill = outfitColors[state.outfit] ?? "#7C3AED";
  const isSlim = state.bodyType === "Slim";
  const isHeavy = state.bodyType === "Heavy";
  const bodyW = isHeavy ? 70 : isSlim ? 48 : 58;
  const bodyX = 110 - bodyW / 2;

  return (
    <svg viewBox="0 0 220 400" className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
      {/* Body */}
      <rect x={bodyX} y="160" width={bodyW} height="110" rx="8" fill={outfitFill} opacity={state.outfit === "None" ? 0 : 1} />
      {/* Torso skin underneath */}
      <rect x={bodyX + 8} y="160" width={bodyW - 16} height="50" rx="4" fill={skinFill} />
      {/* Head */}
      <ellipse cx="110" cy="110" rx={state.faceType === "Round" ? 42 : state.faceType === "Sharp" ? 34 : 38} ry={state.faceType === "Chibi" ? 44 : 40} fill={skinFill} />
      {/* Eyes */}
      {state.eyeStyle !== "Realistic" ? (
        <>
          <ellipse cx="96" cy="108" rx={state.eyeStyle === "Moe" ? 10 : 7} ry={state.eyeStyle === "Shojo" ? 12 : 8} fill={eyeFill} />
          <ellipse cx="124" cy="108" rx={state.eyeStyle === "Moe" ? 10 : 7} ry={state.eyeStyle === "Shojo" ? 12 : 8} fill={eyeFill} />
          <circle cx="93" cy="105" r="2" fill="white" />
          <circle cx="121" cy="105" r="2" fill="white" />
        </>
      ) : (
        <>
          <ellipse cx="96" cy="108" rx="8" ry="6" fill={eyeFill} />
          <ellipse cx="124" cy="108" rx="8" ry="6" fill={eyeFill} />
        </>
      )}
      {/* Mouth */}
      <path d="M100 130 Q110 137 120 130" stroke="#c08060" strokeWidth="2" fill="none" strokeLinecap="round" />
      {/* Hair */}
      {state.hairStyle !== "None" && (
        <>
          <ellipse cx="110" cy="82" rx={state.hairStyle === "Spiky" ? 44 : 40} ry={20} fill={hairFill} />
          {state.hairStyle === "Long" && <rect x="72" y="85" width="14" height="90" rx="7" fill={hairFill} />}
          {state.hairStyle === "Long" && <rect x="134" y="85" width="14" height="90" rx="7" fill={hairFill} />}
          {state.hairStyle === "Ponytail" && <rect x="128" y="80" width="10" height="80" rx="5" fill={hairFill} transform="rotate(15 130 90)" />}
          {state.hairStyle === "Twin Tails" && <>
            <rect x="68" y="100" width="10" height="70" rx="5" fill={hairFill} />
            <rect x="142" y="100" width="10" height="70" rx="5" fill={hairFill} />
          </>}
          {state.hairStyle === "Spiky" && <>
            <polygon points="80,80 90,40 100,80" fill={hairFill} />
            <polygon points="100,75 110,30 120,75" fill={hairFill} />
            <polygon points="120,80 130,40 140,80" fill={hairFill} />
          </>}
          {state.hairStyle === "Bob" && <>
            <rect x="72" y="85" width="14" height="45" rx="7" fill={hairFill} />
            <rect x="134" y="85" width="14" height="45" rx="7" fill={hairFill} />
          </>}
        </>
      )}
      {/* Arms */}
      <rect x={bodyX - 14} y="162" width="14" height="90" rx="7" fill={skinFill} />
      <rect x={bodyX + bodyW} y="162" width="14" height="90" rx="7" fill={skinFill} />
      {/* Legs */}
      <rect x="88" y="268" width="22" height="100" rx="11" fill={outfitFill !== "transparent" ? outfitFill : skinFill} opacity="0.8" />
      <rect x="110" y="268" width="22" height="100" rx="11" fill={outfitFill !== "transparent" ? outfitFill : skinFill} opacity="0.8" />
      {/* Accessories overlay */}
      {state.accessories.includes("Glasses") && <ellipse cx="110" cy="108" rx="38" ry="12" fill="none" stroke="#60A5FA" strokeWidth="2" />}
      {state.accessories.includes("Crown") && <path d="M88,70 L100,50 L110,60 L120,50 L132,70 Z" fill="#F59E0B" />}
      {state.accessories.includes("Hat") && <ellipse cx="110" cy="74" rx="45" ry="10" fill="#1F2937" />}
      {state.accessories.includes("Sword") && <rect x="145" y="180" width="6" height="80" rx="3" fill="#9CA3AF" />}
    </svg>
  );
}

function SelectCard({ value, label, current, onClick }: { value: string; label: string; current: string; onClick: () => void }) {
  const isActive = current === value;
  return (
    <button onClick={onClick} data-testid={`select-${value.toLowerCase().replace(/\s/g, "-")}`}
      className={`px-4 py-3 rounded-xl border text-sm font-medium transition-all ${isActive ? "border-primary bg-primary/20 text-primary neon-glow" : "border-border bg-white/5 hover:border-primary/50 hover:bg-white/10"}`}>
      {label}
    </button>
  );
}

export default function CharacterCreator() {
  const [step, setStep] = useState(0);
  const [char, setChar] = useState<CharState>(DEFAULT_STATE);
  const [, setLocation] = useLocation();
  const createChar = useCreateCharacter();
  const qc = useQueryClient();

  const set = (key: keyof CharState, val: string | string[]) => setChar(prev => ({ ...prev, [key]: val }));

  const toggleAcc = (acc: string) => {
    setChar(prev => ({
      ...prev,
      accessories: prev.accessories.includes(acc)
        ? prev.accessories.filter(a => a !== acc)
        : [...prev.accessories, acc],
    }));
  };

  const handleSave = () => {
    if (!char.name.trim()) return;
    createChar.mutate({
      data: {
        name: char.name,
        gender: char.gender, bodyType: char.bodyType, faceType: char.faceType,
        hairStyle: char.hairStyle, hairColor: char.hairColor,
        eyeStyle: char.eyeStyle, eyeColor: char.eyeColor,
        skinTone: char.skinTone, outfit: char.outfit,
        accessories: JSON.stringify(char.accessories),
        role: char.role, artStyle: char.artStyle,
        data: JSON.stringify(char),
      }
    }, {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getListCharactersQueryKey() });
        setLocation("/gallery");
      }
    });
  };

  return (
    <AppLayout>
      <div className="flex gap-6 h-full max-h-[calc(100vh-8rem)]">
        {/* Left: Steps */}
        <div className="w-44 shrink-0 glass-card p-4 flex flex-col gap-1">
          <p className="text-xs text-muted-foreground font-semibold mb-3 uppercase tracking-wider">Steps</p>
          {STEPS.map((s, i) => (
            <button key={i} onClick={() => setStep(i)} data-testid={`step-${i}`}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all ${step === i ? "bg-primary/20 text-primary font-semibold" : i < step ? "text-green-400" : "text-muted-foreground hover:text-foreground"}`}>
              <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${step === i ? "bg-primary text-white" : i < step ? "bg-green-500/20 text-green-400" : "bg-white/10"}`}>
                {i < step ? <Check className="w-3 h-3" /> : i + 1}
              </span>
              {s}
            </button>
          ))}
          <div className="mt-4">
            <div className="h-1.5 bg-muted rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-primary to-accent rounded-full transition-all" style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
            </div>
            <p className="text-xs text-muted-foreground mt-1 text-right">{step + 1}/{STEPS.length}</p>
          </div>
        </div>

        {/* Center: Preview */}
        <div className="w-56 shrink-0 glass-card p-4 flex flex-col items-center gap-4">
          <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider self-start">Preview</p>
          <div className="flex-1 w-full flex items-center justify-center">
            <Mannequin state={char} />
          </div>
          <div className="flex gap-2 w-full">
            <button onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0}
              className="flex-1 flex items-center justify-center gap-1 py-2 rounded-lg border border-border text-sm disabled:opacity-40 hover:bg-white/5 transition-colors">
              <ChevronLeft className="w-4 h-4" /> Back
            </button>
            {step < STEPS.length - 1 ? (
              <button onClick={() => setStep(step + 1)}
                className="flex-1 gradient-btn text-white flex items-center justify-center gap-1 py-2 rounded-lg text-sm">
                Next <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button onClick={handleSave} disabled={createChar.isPending || !char.name.trim()}
                className="flex-1 gradient-btn text-white py-2 rounded-lg text-sm disabled:opacity-50">
                {createChar.isPending ? "Saving..." : "Save"}
              </button>
            )}
          </div>
        </div>

        {/* Right: Step Content */}
        <div className="flex-1 glass-card p-6 overflow-auto">
          {step === 0 && (
            <div>
              <h2 className="text-xl font-bold mb-4">Gender</h2>
              <div className="flex gap-4">
                {GENDER_OPTIONS.map(g => (
                  <SelectCard key={g.value} value={g.value} label={`${g.symbol} ${g.label}`} current={char.gender} onClick={() => set("gender", g.value)} />
                ))}
              </div>
            </div>
          )}
          {step === 1 && (
            <div>
              <h2 className="text-xl font-bold mb-4">Body Type</h2>
              <div className="grid grid-cols-2 gap-3">
                {BODY_TYPES.map(b => <SelectCard key={b} value={b} label={b} current={char.bodyType} onClick={() => set("bodyType", b)} />)}
              </div>
            </div>
          )}
          {step === 2 && (
            <div>
              <h2 className="text-xl font-bold mb-4">Face Type</h2>
              <div className="grid grid-cols-3 gap-3">
                {FACE_TYPES.map(f => <SelectCard key={f} value={f} label={f} current={char.faceType} onClick={() => set("faceType", f)} />)}
              </div>
            </div>
          )}
          {step === 3 && (
            <div>
              <h2 className="text-xl font-bold mb-4">Hair</h2>
              <p className="text-sm text-muted-foreground mb-2">Style</p>
              <div className="flex flex-wrap gap-2 mb-5">
                {HAIR_STYLES.map(h => <SelectCard key={h} value={h} label={h} current={char.hairStyle} onClick={() => set("hairStyle", h)} />)}
              </div>
              <p className="text-sm text-muted-foreground mb-2">Color</p>
              <div className="flex flex-wrap gap-2">
                {HAIR_COLORS.map(c => (
                  <button key={c} onClick={() => set("hairColor", c)} data-testid={`hair-color-${c}`}
                    style={{ backgroundColor: c }}
                    className={`w-8 h-8 rounded-full border-2 transition-transform hover:scale-110 ${char.hairColor === c ? "border-white scale-110" : "border-transparent"}`} />
                ))}
                <input type="color" value={char.hairColor} onChange={e => set("hairColor", e.target.value)}
                  className="w-8 h-8 rounded-full border-2 border-border cursor-pointer" title="Custom color" />
              </div>
            </div>
          )}
          {step === 4 && (
            <div>
              <h2 className="text-xl font-bold mb-4">Eyes</h2>
              <p className="text-sm text-muted-foreground mb-2">Style</p>
              <div className="flex flex-wrap gap-2 mb-5">
                {EYE_STYLES.map(e => <SelectCard key={e} value={e} label={e} current={char.eyeStyle} onClick={() => set("eyeStyle", e)} />)}
              </div>
              <p className="text-sm text-muted-foreground mb-2">Color</p>
              <div className="flex flex-wrap gap-2">
                {EYE_COLORS.map(c => (
                  <button key={c} onClick={() => set("eyeColor", c)} style={{ backgroundColor: c }}
                    className={`w-8 h-8 rounded-full border-2 transition-transform hover:scale-110 ${char.eyeColor === c ? "border-white scale-110" : "border-transparent"}`} />
                ))}
                <input type="color" value={char.eyeColor} onChange={e => set("eyeColor", e.target.value)}
                  className="w-8 h-8 rounded-full border-2 border-border cursor-pointer" title="Custom color" />
              </div>
            </div>
          )}
          {step === 5 && (
            <div>
              <h2 className="text-xl font-bold mb-4">Skin Tone</h2>
              <div className="flex flex-wrap gap-2 mb-4">
                {["#FDDCB5", "#E8C99A", "#C8A880", "#A0785A", "#7A5135", "#5C3D25", "#3D2314", "#F5E6D3"].map(c => (
                  <button key={c} onClick={() => set("skinTone", c)} style={{ backgroundColor: c }}
                    className={`w-10 h-10 rounded-full border-2 transition-transform hover:scale-110 ${char.skinTone === c ? "border-white scale-110" : "border-transparent"}`} />
                ))}
              </div>
              <div className="flex gap-2 flex-wrap">
                {["Warm", "Neutral", "Cool", "Deep"].map(p => {
                  const pMap: Record<string, string> = { Warm: "#E8C99A", Neutral: "#FDDCB5", Cool: "#F5E6D3", Deep: "#5C3D25" };
                  return <SelectCard key={p} value={pMap[p]!} label={p} current={char.skinTone} onClick={() => set("skinTone", pMap[p]!)} />;
                })}
              </div>
            </div>
          )}
          {step === 6 && (
            <div>
              <h2 className="text-xl font-bold mb-4">Outfit</h2>
              <div className="grid grid-cols-3 gap-3">
                {OUTFIT_PRESETS.map(o => <SelectCard key={o} value={o} label={o} current={char.outfit} onClick={() => set("outfit", o)} />)}
              </div>
            </div>
          )}
          {step === 7 && (
            <div>
              <h2 className="text-xl font-bold mb-4">Accessories</h2>
              {Object.entries(ACCESSORIES).map(([cat, items]) => (
                <div key={cat} className="mb-4">
                  <p className="text-sm font-semibold text-muted-foreground mb-2">{cat}</p>
                  <div className="flex flex-wrap gap-2">
                    {items.map(acc => (
                      <button key={acc} onClick={() => toggleAcc(acc)} data-testid={`acc-${acc.toLowerCase()}`}
                        className={`px-3 py-1.5 rounded-lg border text-sm transition-all ${char.accessories.includes(acc) ? "border-primary bg-primary/20 text-primary" : "border-border bg-white/5 hover:border-primary/50"}`}>
                        {acc}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
          {step === 8 && (
            <div>
              <h2 className="text-xl font-bold mb-4">Save Character</h2>
              <div className="space-y-4 max-w-sm">
                <div>
                  <label className="text-sm text-muted-foreground mb-1 block">Character Name *</label>
                  <input data-testid="input-character-name" type="text" value={char.name} onChange={e => set("name", e.target.value)}
                    placeholder="e.g. Aria Nakamura"
                    className="w-full bg-input/30 border border-border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-primary" />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground mb-1 block">Role</label>
                  <select data-testid="select-role" value={char.role} onChange={e => set("role", e.target.value)}
                    className="w-full bg-input/30 border border-border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-primary">
                    {ROLES.map(r => <option key={r}>{r}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-sm text-muted-foreground mb-1 block">Art Style</label>
                  <select data-testid="select-art-style" value={char.artStyle} onChange={e => set("artStyle", e.target.value)}
                    className="w-full bg-input/30 border border-border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-primary">
                    {ART_STYLES.map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <button onClick={handleSave} disabled={createChar.isPending || !char.name.trim()} data-testid="btn-save-character"
                  className="w-full gradient-btn text-white py-3 rounded-xl font-semibold disabled:opacity-50 hover:scale-105 transition-transform">
                  {createChar.isPending ? "Saving..." : "Save Character"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
