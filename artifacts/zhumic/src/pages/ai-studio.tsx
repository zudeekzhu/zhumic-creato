import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useLocation } from "wouter";
import {
  useGenerateImage, useGenerateBackground, useGeneratePose,
  useGenerateStory, useGenerateVideo, useStyleTransfer,
  useGetHistory, useClearHistory, getGetHistoryQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient, useMutation } from "@tanstack/react-query";
import { Image as ImageIcon, Video, Wand2, User, Palette, BookText, Trash2, Download, Copy, Clock, Sparkles, Zap } from "lucide-react";

import {
  ImageGenInputSize, ImageGenInputStyle,
  VideoGenInputStyle,
  PoseGenInputPoseType, PoseGenInputAngle,
  StyleTransferInputTargetStyle,
  StoryGenInputGenre, StoryGenInputLength,
} from "@workspace/api-client-react";

type StyleOption = ImageGenInputStyle;
type BgStyle = "City" | "Forest" | "School" | "Rooftop" | "Dungeon" | "Space" | "Ocean";
type BgTime = "Day" | "Night" | "Sunset" | "Dawn";
type BgMood = "Dramatic" | "Romantic" | "Horror" | "Comedy" | "Action";
type PoseType = PoseGenInputPoseType;
type Angle = PoseGenInputAngle;
type TransferStyle = StyleTransferInputTargetStyle;
type StoryGenre = StoryGenInputGenre;
type StoryLength = StoryGenInputLength;

function ResultImg({ url, alt }: { url: string; alt: string }) {
  const download = () => {
    const a = document.createElement("a");
    a.href = url; a.download = "zhumic-result.png"; a.target = "_blank"; a.click();
  };
  return (
    <div className="relative rounded-xl overflow-hidden border border-border group">
      <img src={url} alt={alt} className="w-full h-48 object-cover" />
      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
        <button onClick={download} className="p-2 bg-white/10 rounded-lg hover:bg-white/20 transition-colors"><Download className="w-4 h-4 text-white" /></button>
      </div>
    </div>
  );
}

function GenCard({ icon: Icon, title, iconColor, children }: { icon: React.ElementType; title: string; iconColor: string; children: React.ReactNode }) {
  return (
    <div className="glass-card p-5 flex flex-col gap-3">
      <div className="flex items-center gap-2 mb-1">
        <Icon className={`w-4 h-4 ${iconColor}`} />
        <h2 className="font-semibold text-sm">{title}</h2>
      </div>
      {children}
    </div>
  );
}

function SelectEl({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: readonly string[] }) {
  return (
    <div>
      <label className="text-xs text-muted-foreground mb-1 block">{label}</label>
      <select value={value} onChange={e => onChange(e.target.value)}
        className="w-full bg-input/30 border border-border rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-primary">
        {options.map(o => <option key={o}>{o}</option>)}
      </select>
    </div>
  );
}

function GenBtn({ onClick, disabled, label, pendingLabel }: { onClick: () => void; disabled: boolean; label: string; pendingLabel: string }) {
  return (
    <button onClick={onClick} disabled={disabled}
      className="gradient-btn text-white text-sm font-medium py-2 rounded-xl disabled:opacity-60 hover:scale-[1.02] transition-transform">
      {disabled ? pendingLabel : label}
    </button>
  );
}

export default function AIStudio() {
  const qc = useQueryClient();
  const [, setLocation] = useLocation();
  const { data: history } = useGetHistory();
  const clearHistory = useClearHistory();

  // Image Generator
  const [imgPrompt, setImgPrompt] = useState("");
  const [imgStyle, setImgStyle] = useState<StyleOption>("Anime");
  const [imgNeg, setImgNeg] = useState("");
  const [imgSize, setImgSize] = useState("512x512");
  const genImg = useGenerateImage();

  // Background Generator
  const [bgStyle, setBgStyle] = useState<BgStyle>("City");
  const [bgTime, setBgTime] = useState<BgTime>("Day");
  const [bgMood, setBgMood] = useState<BgMood>("Dramatic");
  const genBg = useGenerateBackground();

  // Pose Generator
  const [poseChar, setPoseChar] = useState("Aria");
  const [poseType, setPoseType] = useState<PoseType>("Standing");
  const [poseAngle, setPoseAngle] = useState<Angle>("Front");
  const genPose = useGeneratePose();

  // Style Transfer
  const [transferStyle, setTransferStyle] = useState<TransferStyle>("Manhwa");
  const [fileBase64, setFileBase64] = useState<string | null>(null);
  const genTransfer = useStyleTransfer();

  // Story Generator
  const [storyGenre, setStoryGenre] = useState<StoryGenre>("Shonen");
  const [storyChars, setStoryChars] = useState("Aria, Ken");
  const [storyLength, setStoryLength] = useState<StoryLength>("Short");
  const genStory = useGenerateStory();

  // Video Generator
  const [videoPrompt, setVideoPrompt] = useState("");
  const [videoDuration, setVideoDuration] = useState(5);
  const [videoStyle, setVideoStyle] = useState<VideoGenInputStyle>("Anime");
  const genVideo = useGenerateVideo();

  // Groq prompt enhancer
  const enhancePrompt = useMutation({
    mutationFn: async ({ prompt, context }: { prompt: string; context?: string }) => {
      const res = await fetch("/api/enhance-prompt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, context }),
      });
      const data = await res.json() as { enhanced?: string; original?: string };
      return data.enhanced ?? prompt;
    },
  });

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => setFileBase64((ev.target?.result as string).split(",")[1] ?? null);
    reader.readAsDataURL(file);
  };

  const formatTime = (iso: string) => {
    try { return new Date(iso).toLocaleTimeString(); } catch { return "—"; }
  };

  const STYLE_OPTIONS: StyleOption[] = ["Anime", "Manhwa", "Realistic", "Chibi", "Manga"];
  const BG_STYLE_OPTIONS: BgStyle[] = ["City", "Forest", "School", "Rooftop", "Dungeon", "Space", "Ocean"];
  const BG_TIME_OPTIONS: BgTime[] = ["Day", "Night", "Sunset", "Dawn"];
  const BG_MOOD_OPTIONS: BgMood[] = ["Dramatic", "Romantic", "Horror", "Comedy", "Action"];
  const POSE_TYPE_OPTIONS: PoseType[] = ["Standing", "Running", "Fighting", "Sitting", "Angry", "Crying", "Laughing", "Falling"];
  const ANGLE_OPTIONS: Angle[] = ["Front", "Side", "3/4 View", "Back"];
  const TRANSFER_STYLE_OPTIONS: TransferStyle[] = ["Manhwa", "Shonen", "Shojo", "Chibi", "Moe", "Realistic"];
  const STORY_GENRE_OPTIONS: StoryGenre[] = ["Shonen", "Shojo", "Seinen", "Comedy", "Horror", "Fantasy"];
  const STORY_LENGTH_OPTIONS: StoryLength[] = ["Short", "Medium", "Long"];
  const VIDEO_STYLE_OPTIONS: VideoGenInputStyle[] = ["Anime", "Manhwa", "Realistic"];

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-1">AI Studio</h1>
          <p className="text-muted-foreground text-sm">Professional-grade AI generation tools for your comics.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">

          {/* 1. Image Generator */}
          <GenCard icon={ImageIcon} title="Image Generator" iconColor="text-primary">
            <div className="relative">
              <textarea data-testid="input-image-prompt" value={imgPrompt} onChange={e => setImgPrompt(e.target.value)}
                placeholder="A cyberpunk city alleyway with neon signs..."
                className="w-full bg-input/30 border border-border rounded-lg p-3 text-xs min-h-[80px] resize-none focus:ring-1 focus:ring-primary focus:outline-none pr-20" />
              <button
                onClick={() => enhancePrompt.mutate({ prompt: imgPrompt, context: `${imgStyle} manga art` }, { onSuccess: v => setImgPrompt(v) })}
                disabled={enhancePrompt.isPending || !imgPrompt.trim()}
                title="Enhance with Groq AI"
                className="absolute bottom-2 right-2 flex items-center gap-1 text-[10px] font-medium px-2 py-1 rounded-md bg-primary/20 text-primary border border-primary/30 hover:bg-primary/30 transition-colors disabled:opacity-50">
                <Zap className="w-3 h-3" />{enhancePrompt.isPending ? "..." : "Enhance"}
              </button>
            </div>
            <SelectEl label="Style" value={imgStyle} onChange={v => setImgStyle(v as StyleOption)} options={STYLE_OPTIONS} />
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Negative Prompt</label>
              <input type="text" value={imgNeg} onChange={e => setImgNeg(e.target.value)}
                placeholder="blurry, low quality..."
                className="w-full bg-input/30 border border-border rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-primary focus:outline-none" />
            </div>
            <SelectEl label="Size" value={imgSize} onChange={setImgSize} options={["512x512", "768x768", "1024x1024"]} />
            <GenBtn onClick={() => genImg.mutate({ data: { prompt: imgPrompt, style: imgStyle, negativePrompt: imgNeg, size: imgSize as ImageGenInputSize } })}
              disabled={genImg.isPending || !imgPrompt.trim()} label="Generate Image" pendingLabel="Generating..." />
            {genImg.data && <ResultImg url={genImg.data.imageUrl} alt="Generated image" />}
          </GenCard>

          {/* 2. Video Generator */}
          <GenCard icon={Video} title="Video Generator" iconColor="text-pink-400">
            <textarea data-testid="input-video-prompt" value={videoPrompt} onChange={e => setVideoPrompt(e.target.value)}
              placeholder="An epic battle scene between two manga characters..."
              className="w-full bg-input/30 border border-border rounded-lg p-3 text-xs min-h-[80px] resize-none focus:ring-1 focus:ring-primary focus:outline-none" />
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Duration: {videoDuration}s</label>
              <input type="range" min="3" max="15" value={videoDuration} onChange={e => setVideoDuration(Number(e.target.value))}
                className="w-full accent-primary" />
            </div>
            <SelectEl label="Style" value={videoStyle} onChange={v => setVideoStyle(v as VideoGenInputStyle)} options={VIDEO_STYLE_OPTIONS} />
            <GenBtn onClick={() => genVideo.mutate({ data: { prompt: videoPrompt, duration: videoDuration, style: videoStyle } })}
              disabled={genVideo.isPending || !videoPrompt.trim()} label="Generate Video" pendingLabel="Generating..." />
            {genVideo.data && (
              <div className="relative">
                <ResultImg url={genVideo.data.imageUrl} alt="Video preview" />
                <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-xl">
                  <div className="glass-card px-4 py-2 text-xs font-semibold text-primary border border-primary/30">Coming Soon</div>
                </div>
              </div>
            )}
          </GenCard>

          {/* 3. Background Generator */}
          <GenCard icon={Wand2} title="Background Generator" iconColor="text-cyan-400">
            <SelectEl label="Scene Style" value={bgStyle} onChange={v => setBgStyle(v as BgStyle)} options={BG_STYLE_OPTIONS} />
            <SelectEl label="Time of Day" value={bgTime} onChange={v => setBgTime(v as BgTime)} options={BG_TIME_OPTIONS} />
            <SelectEl label="Mood" value={bgMood} onChange={v => setBgMood(v as BgMood)} options={BG_MOOD_OPTIONS} />
            <GenBtn onClick={() => genBg.mutate({ data: { style: bgStyle, time: bgTime, mood: bgMood } })}
              disabled={genBg.isPending} label="Generate Background" pendingLabel="Generating..." />
            {genBg.data && (
              <>
                <ResultImg url={genBg.data.imageUrl} alt="Generated background" />
                <button onClick={() => setLocation("/panel-builder")}
                  className="text-xs text-primary hover:underline flex items-center gap-1">
                  Apply to Panel Builder →
                </button>
              </>
            )}
          </GenCard>

          {/* 4. Pose Generator */}
          <GenCard icon={User} title="Pose Generator" iconColor="text-violet-400">
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Character</label>
              <input type="text" value={poseChar} onChange={e => setPoseChar(e.target.value)}
                className="w-full bg-input/30 border border-border rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-primary focus:outline-none" />
            </div>
            <SelectEl label="Pose Type" value={poseType} onChange={v => setPoseType(v as PoseType)} options={POSE_TYPE_OPTIONS} />
            <SelectEl label="Angle" value={poseAngle} onChange={v => setPoseAngle(v as Angle)} options={ANGLE_OPTIONS} />
            <GenBtn onClick={() => genPose.mutate({ data: { character: poseChar, poseType, angle: poseAngle } })}
              disabled={genPose.isPending || !poseChar.trim()} label="Generate Pose" pendingLabel="Generating..." />
            {genPose.data && (
              <>
                <ResultImg url={genPose.data.imageUrl} alt="Generated pose" />
                <button className="text-xs text-primary hover:underline flex items-center gap-1">Apply to Character →</button>
              </>
            )}
          </GenCard>

          {/* 5. Style Transfer */}
          <GenCard icon={Palette} title="Style Transfer" iconColor="text-amber-400">
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Upload Image</label>
              <input type="file" accept="image/*" onChange={handleFileUpload} data-testid="upload-style-transfer"
                className="w-full text-xs text-muted-foreground file:mr-3 file:px-3 file:py-1.5 file:rounded-lg file:border-0 file:bg-primary/20 file:text-primary file:text-xs hover:file:bg-primary/30 transition-colors" />
              {fileBase64 && <p className="text-[10px] text-green-400 mt-1">Image loaded</p>}
            </div>
            <SelectEl label="Target Style" value={transferStyle} onChange={v => setTransferStyle(v as TransferStyle)} options={TRANSFER_STYLE_OPTIONS} />
            <GenBtn onClick={() => genTransfer.mutate({ data: { imageBase64: fileBase64 ?? "", targetStyle: transferStyle } })}
              disabled={genTransfer.isPending || !fileBase64} label="Transfer Style" pendingLabel="Processing..." />
            {genTransfer.data && <ResultImg url={genTransfer.data.imageUrl} alt="Style transfer result" />}
          </GenCard>

          {/* 6. Story Generator */}
          <GenCard icon={BookText} title="Story Generator" iconColor="text-emerald-400">
            <div className="flex items-center gap-1.5 mb-1">
              <Sparkles className="w-3 h-3 text-emerald-400" />
              <span className="text-[10px] font-semibold text-emerald-400 uppercase tracking-wider">Powered by Groq · Llama 3.3</span>
            </div>
            <SelectEl label="Genre" value={storyGenre} onChange={v => setStoryGenre(v as StoryGenre)} options={STORY_GENRE_OPTIONS} />
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Characters (comma-separated)</label>
              <input type="text" value={storyChars} onChange={e => setStoryChars(e.target.value)}
                className="w-full bg-input/30 border border-border rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-primary focus:outline-none" />
            </div>
            <SelectEl label="Length" value={storyLength} onChange={v => setStoryLength(v as StoryLength)} options={STORY_LENGTH_OPTIONS} />
            <GenBtn onClick={() => genStory.mutate({ data: { genre: storyGenre, characters: storyChars, length: storyLength } })}
              disabled={genStory.isPending} label="⚡ Generate Story" pendingLabel="Writing with Groq..." />
            {genStory.data && (
              <div className="relative">
                <div className="bg-input/20 border border-border rounded-xl p-3 text-xs font-mono leading-relaxed max-h-40 overflow-y-auto whitespace-pre-wrap">
                  {genStory.data.text}
                </div>
                <div className="flex gap-2 mt-2">
                  <button onClick={() => navigator.clipboard.writeText(genStory.data!.text ?? "")}
                    className="flex items-center gap-1 text-xs text-primary hover:underline">
                    <Copy className="w-3 h-3" /> Copy
                  </button>
                  <button onClick={() => setLocation("/story-editor")}
                    className="text-xs text-primary hover:underline">Copy to Editor →</button>
                </div>
              </div>
            )}
          </GenCard>
        </div>

        {/* Session Log */}
        <div className="glass-card p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-muted-foreground" />
              <h3 className="font-semibold text-sm">AI Session Log</h3>
              {history && <span className="text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded-full">{history.length}</span>}
            </div>
            <button data-testid="btn-clear-history"
              onClick={() => clearHistory.mutate(undefined, { onSuccess: () => qc.invalidateQueries({ queryKey: getGetHistoryQueryKey() }) })}
              disabled={clearHistory.isPending}
              className="flex items-center gap-1.5 text-xs text-destructive border border-destructive/20 px-3 py-1.5 rounded-lg hover:bg-destructive/10 transition-colors disabled:opacity-50">
              <Trash2 className="w-3 h-3" /> Clear
            </button>
          </div>
          <div className="space-y-1 max-h-48 overflow-y-auto">
            {history && history.length > 0 ? (
              [...history].reverse().map((entry, i) => (
                <div key={i} data-testid={`history-entry-${i}`} className="flex items-center gap-2 text-xs py-1 border-b border-border/50 last:border-0">
                  <span className="text-green-400 shrink-0">✓</span>
                  <span className="text-muted-foreground shrink-0">[{formatTime(entry.createdAt)}]</span>
                  <span className="text-primary font-medium shrink-0">{entry.type}</span>
                  <span className="text-foreground/70 truncate">{entry.prompt}</span>
                </div>
              ))
            ) : (
              <p className="text-xs text-muted-foreground text-center py-4">No generations yet — start creating.</p>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
