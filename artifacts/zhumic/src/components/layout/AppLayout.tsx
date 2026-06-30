import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { 
  LayoutDashboard, 
  PenTool, 
  Library, 
  Sparkles, 
  BookOpen, 
  Settings, 
  Bot,
  Bell
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/panel-builder", label: "Create", icon: PenTool },
  { href: "/gallery", label: "My Works", icon: Library },
  { href: "/ai-studio", label: "AI Studio", icon: Bot },
  { href: "/premium", label: "Premium", icon: Sparkles },
  { href: "/tutorials", label: "Tutorials", icon: BookOpen },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function AppLayout({ children }: { children: ReactNode }) {
  const [location] = useLocation();

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden">
      {/* Sidebar */}
      <div className="w-[190px] border-r border-border bg-sidebar flex flex-col z-20">
        <div className="p-6">
          <Link href="/dashboard" className="flex items-center gap-2 cursor-pointer">
            <span className="font-bold text-xl gradient-text">ZHUMIC</span>
          </Link>
        </div>
        
        <nav className="flex-1 px-4 space-y-2 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = location === item.href;
            return (
              <Link key={item.href} href={item.href} className="block">
                <div className={`flex items-center gap-3 px-3 py-2 rounded-md transition-all ${
                  isActive 
                    ? "bg-primary/20 text-primary border-l-2 border-primary neon-glow" 
                    : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
                }`}>
                  <item.icon className="w-5 h-5" />
                  <span className="font-medium text-sm">{item.label}</span>
                </div>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        <header className="h-16 border-b border-border bg-background/80 backdrop-blur-md flex items-center justify-between px-6 z-10 shrink-0">
          <div className="flex-1 max-w-md">
            <input 
              type="search" 
              placeholder="Search comics, characters..." 
              className="w-full bg-input/50 border border-border rounded-full px-4 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
          <div className="flex items-center gap-4">
            <button className="relative p-2 text-muted-foreground hover:text-foreground">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-neon-pink rounded-full"></span>
            </button>
            <Avatar className="w-8 h-8 border border-primary/50 cursor-pointer">
              <AvatarFallback className="bg-primary/20 text-primary text-xs">YK</AvatarFallback>
            </Avatar>
          </div>
        </header>
        
        <main className="flex-1 overflow-auto bg-background p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
