import { useRef, useState, useEffect } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Brush, Eraser, PaintBucket, Layers, Eye, EyeOff } from "lucide-react";

const TOOLS = [
  { id: "brush", label: "Brush", icon: Brush },
  { id: "eraser", label: "Eraser", icon: Eraser },
  { id: "fill", label: "Fill", icon: PaintBucket },
];

const PALETTE = ["#7C3AED", "#EC4899", "#22D3EE", "#F59E0B", "#10B981", "#EF4444", "#FFFFFF", "#1a1a2e"];

const LAYERS = ["Base", "Highlights", "Shadows", "Accessories"];

const STYLES_AI = ["Shonen", "Shojo", "Chibi", "Realistic"];

export default function DressEditor() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [tool, setTool] = useState("brush");
  const [brushSize, setBrushSize] = useState(8);
  const [opacity, setOpacity] = useState(100);
  const [color, setColor] = useState("#7C3AED");
  const [drawing, setDrawing] = useState(false);
  const [visibleLayers, setVisibleLayers] = useState(new Set(LAYERS));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    // Draw grid
    ctx.fillStyle = "#1A0D38";
    ctx.fillRect(0, 0, 300, 480);
    for (let x = 0; x <= 300; x += 20) {
      ctx.strokeStyle = "rgba(255,255,255,0.05)";
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 480); ctx.stroke();
    }
    for (let y = 0; y <= 480; y += 20) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(300, y); ctx.stroke();
    }
    // Draw mannequin outline
    ctx.strokeStyle = "rgba(255,255,255,0.2)";
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(150, 80, 35, 40, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeRect(115, 118, 70, 100);
    ctx.strokeRect(90, 218, 30, 100); ctx.strokeRect(180, 218, 30, 100);
    ctx.strokeRect(112, 115, 18, 100); ctx.strokeRect(170, 115, 18, 100);
  }, []);

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!drawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (canvas.width / rect.width);
    const y = (e.clientY - rect.top) * (canvas.height / rect.height);

    ctx.globalAlpha = opacity / 100;
    if (tool === "eraser") {
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = "rgba(0,0,0,1)";
    } else {
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = color;
    }
    ctx.beginPath();
    ctx.arc(x, y, brushSize / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  };

  const toggleLayer = (layer: string) => {
    setVisibleLayers(prev => {
      const next = new Set(prev);
      next.has(layer) ? next.delete(layer) : next.add(layer);
      return next;
    });
  };

  return (
    <AppLayout>
      <div className="flex gap-4 h-[calc(100vh-8rem)]">
        {/* Left: Tools */}
        <div className="w-40 shrink-0 glass-card p-4 space-y-5">
          <div>
            <p className="text-xs text-muted-foreground font-semibold mb-2 uppercase tracking-wider">Tools</p>
            <div className="space-y-1">
              {TOOLS.map(t => (
                <button key={t.id} onClick={() => setTool(t.id)} data-testid={`tool-${t.id}`}
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${tool === t.id ? "bg-primary/20 text-primary" : "hover:bg-white/5 text-muted-foreground"}`}>
                  <t.icon className="w-4 h-4" /> {t.label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-semibold mb-2 uppercase tracking-wider">Brush Size</p>
            <input type="range" min="2" max="40" value={brushSize} onChange={e => setBrushSize(Number(e.target.value))}
              data-testid="slider-brush-size" className="w-full accent-primary" />
            <p className="text-xs text-muted-foreground text-right">{brushSize}px</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-semibold mb-2 uppercase tracking-wider">Opacity</p>
            <input type="range" min="10" max="100" value={opacity} onChange={e => setOpacity(Number(e.target.value))}
              data-testid="slider-opacity" className="w-full accent-primary" />
            <p className="text-xs text-muted-foreground text-right">{opacity}%</p>
          </div>
        </div>

        {/* Center: Canvas */}
        <div className="flex-1 flex flex-col glass-card p-4 gap-3">
          <div className="flex items-center gap-2">
            <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Canvas</p>
          </div>
          <div className="flex-1 flex items-center justify-center overflow-hidden">
            <canvas ref={canvasRef} width={300} height={480}
              className="rounded-xl cursor-crosshair border border-border"
              style={{ maxHeight: "100%", objectFit: "contain" }}
              onMouseDown={() => setDrawing(true)}
              onMouseUp={() => setDrawing(false)}
              onMouseLeave={() => setDrawing(false)}
              onMouseMove={draw}
            />
          </div>
          <div className="flex items-center gap-2">
            <p className="text-xs text-muted-foreground flex items-center gap-1"><Layers className="w-3 h-3" /> Layers:</p>
            {LAYERS.map(l => (
              <button key={l} onClick={() => toggleLayer(l)} data-testid={`layer-${l.toLowerCase()}`}
                className={`flex items-center gap-1 text-xs px-2 py-1 rounded transition-colors ${visibleLayers.has(l) ? "bg-primary/20 text-primary" : "bg-white/5 text-muted-foreground"}`}>
                {visibleLayers.has(l) ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />} {l}
              </button>
            ))}
          </div>
        </div>

        {/* Right: AI & Colors */}
        <div className="w-48 shrink-0 glass-card p-4 space-y-5">
          <div>
            <p className="text-xs text-muted-foreground font-semibold mb-2 uppercase tracking-wider">AI Assist</p>
            <button data-testid="btn-generate-dress" className="w-full gradient-btn text-white text-xs py-2 rounded-lg mb-2">Generate Variation</button>
            <div className="flex flex-wrap gap-1">
              {STYLES_AI.map(s => (
                <button key={s} className="text-xs px-2 py-1 bg-white/5 border border-white/10 rounded hover:border-primary/50 transition-colors">{s}</button>
              ))}
            </div>
          </div>
          <div>
            <p className="text-xs text-muted-foreground font-semibold mb-2 uppercase tracking-wider">Color</p>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {PALETTE.map(c => (
                <button key={c} onClick={() => setColor(c)} style={{ backgroundColor: c }}
                  className={`w-7 h-7 rounded-full border-2 transition-transform hover:scale-110 ${color === c ? "border-white scale-110" : "border-transparent"}`} />
              ))}
              <input type="color" value={color} onChange={e => setColor(e.target.value)}
                className="w-7 h-7 rounded-full border-2 border-border cursor-pointer" />
            </div>
          </div>
          <div className="space-y-2 pt-2">
            <button data-testid="btn-save-outfit" className="w-full gradient-btn text-white text-sm py-2 rounded-lg">Save Outfit</button>
            <button className="w-full bg-white/5 border border-white/10 text-sm py-2 rounded-lg hover:bg-white/10 transition-colors">Apply to Character</button>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
