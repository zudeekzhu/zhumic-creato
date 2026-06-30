import { ReactNode, useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { 
  LayoutDashboard, 
  PenTool, 
  Library, 
  Sparkles, 
  BookOpen, 
  Settings, 
  Bot,
  Keyboard,
  Search,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { NotificationPanel } from "@/components/NotificationPanel";
import { useHealthCheck } from "@workspace/api-client-react";
import { useLocation as useWouterLocation } from "wouter";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/panel-builder", label: "Create", icon: PenTool },
  { href: "/gallery", label: "My Works", icon: Library },
  { href: "/ai-studio", label: "AI Studio", icon: Bot },
  { href: "/premium", label: "Premium", icon: Sparkles },
  { href: "/tutorials", label: "Tutorials", icon: BookOpen },
  { href: "/settings", label: "Settings", icon: Settings },
];

function ApiHealthDot() {
  const { data, isError } = useHealthCheck();
  const ok = !isError && data != null;
  return (
    <div className="flex items-center gap-1.5 text-[10px] font-medium px-2 py-1 rounded-full bg-white/5 border border-white/10">
      <span className={`w-1.5 h-1.5 rounded-full ${ok ? "bg-green-400 animate-pulse" : "bg-red-400"}`} />
      <span className={ok ? "text-green-400" : "text-red-400"}>API {ok ? "Live" : "Down"}</span>
    </div>
  );
}

export function AppLayout({ children }: { children: ReactNode }) {
  const [location, setLocation] = useWouterLocation();
  const [searchVal, setSearchVal] = useState("");

  const handleSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && searchVal.trim()) {
      setLocation("/gallery");
      setSearchVal("");
    }
    if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      // CommandPalette handles this via global keydown
    }
  };

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden">
      {/* Sidebar */}
      <div className="w-[190px] border-r border-border bg-sidebar flex flex-col z-20">
        <div className="px-5 pt-5 pb-3">
          <Link href="/dashboard" className="flex items-center gap-2 cursor-pointer">
            <span className="font-bold text-xl gradient-text">ZHUMIC</span>
          </Link>
          <div className="mt-3">
            <ApiHealthDot />
          </div>
        </div>
        
        <nav className="flex-1 px-3 space-y-0.5 overflow-y-auto pb-2">
          {navItems.map((item) => {
            const isActive = location === item.href || location.startsWith(item.href + "/");
            return (
              <Link key={item.href} href={item.href} className="block">
                <div className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
                  isActive 
                    ? "bg-primary/20 text-primary border-l-2 border-primary" 
                    : "text-muted-foreground hover:bg-white/5 hover:text-foreground border-l-2 border-transparent"
                }`}
                style={isActive ? { boxShadow: "inset 0 0 20px rgba(124,58,237,0.15)" } : undefined}>
                  <item.icon className="w-4 h-4 shrink-0" />
                  <span className="font-medium text-sm">{item.label}</span>
                </div>
              </Link>
            );
          })}
        </nav>

        {/* Keyboard shortcut hint */}
        <div className="p-3 border-t border-border">
          <button
            onClick={() => {
              window.dispatchEvent(new KeyboardEvent("keydown", { key: "k", metaKey: true, bubbles: true }));
            }}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-muted-foreground hover:bg-white/5 hover:text-foreground transition-colors">
            <Keyboard className="w-3.5 h-3.5" />
            <span>Quick Nav</span>
            <kbd className="ml-auto text-[10px] bg-muted px-1.5 py-0.5 rounded border border-border">⌘K</kbd>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        <header className="h-14 border-b border-border bg-background/80 backdrop-blur-md flex items-center justify-between px-5 z-10 shrink-0 gap-4">
          <div className="flex items-center gap-2 flex-1 max-w-sm bg-input/30 border border-border rounded-full px-4 py-1.5 focus-within:border-primary/50 transition-colors">
            <Search className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
            <input 
              type="search"
              value={searchVal}
              onChange={e => setSearchVal(e.target.value)}
              onKeyDown={handleSearch}
              placeholder="Search or press ⌘K..."
              className="flex-1 bg-transparent text-sm focus:outline-none text-foreground placeholder:text-muted-foreground"
            />
          </div>
          <div className="flex items-center gap-2">
            <NotificationPanel />
            <Link href="/settings">
              <Avatar className="w-8 h-8 border border-primary/40 cursor-pointer hover:border-primary transition-colors">
                <AvatarFallback className="bg-primary/20 text-primary text-xs font-semibold">YK</AvatarFallback>
              </Avatar>
            </Link>
          </div>
        </header>
        
        <main className="flex-1 overflow-auto bg-background p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
