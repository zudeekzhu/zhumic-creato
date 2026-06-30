import { useState, useEffect } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Link } from "wouter";
import { User, CreditCard, HardDrive, Globe, Shield, LogOut, ChevronRight } from "lucide-react";

export default function Settings() {
  const [language, setLanguage] = useState("English");
  const [theme, setTheme] = useState("Purple Neon");
  const [twoFa, setTwoFa] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("zhumic-settings");
    if (saved) {
      const s = JSON.parse(saved);
      setLanguage(s.language ?? "English");
      setTheme(s.theme ?? "Purple Neon");
      setTwoFa(s.twoFa ?? false);
    }
  }, []);

  const save = (updates: Record<string, unknown>) => {
    const current = JSON.parse(localStorage.getItem("zhumic-settings") ?? "{}");
    localStorage.setItem("zhumic-settings", JSON.stringify({ ...current, ...updates }));
  };

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Settings</h1>
          <p className="text-muted-foreground text-sm mt-1">Manage your profile and preferences.</p>
        </div>

        {/* Profile */}
        <div className="glass-card p-6 space-y-4">
          <h2 className="font-semibold flex items-center gap-2"><User className="w-4 h-4 text-primary" /> Profile</h2>
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-primary/20 border border-primary/30 flex items-center justify-center text-xl font-bold text-primary">YK</div>
            <div className="flex-1">
              <p data-testid="profile-name" className="font-semibold">Yuki Kazama</p>
              <p data-testid="profile-email" className="text-sm text-muted-foreground">yuki.kazama@studio.com</p>
            </div>
            <button data-testid="btn-edit-profile" className="text-sm bg-white/5 border border-white/10 px-4 py-1.5 rounded-lg hover:bg-white/10 transition-colors">
              Edit Profile
            </button>
          </div>
        </div>

        {/* Subscription */}
        <div className="glass-card p-6 space-y-4">
          <h2 className="font-semibold flex items-center gap-2"><CreditCard className="w-4 h-4 text-primary" /> Subscription</h2>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Free Plan</p>
              <p className="text-sm text-muted-foreground">Renewal: N/A</p>
            </div>
            <Link href="/premium">
              <button data-testid="btn-upgrade" className="gradient-btn text-white text-sm px-4 py-2 rounded-lg">Upgrade to Premium</button>
            </Link>
          </div>
        </div>

        {/* Storage */}
        <div className="glass-card p-6 space-y-4">
          <h2 className="font-semibold flex items-center gap-2"><HardDrive className="w-4 h-4 text-primary" /> Storage</h2>
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span>2.3 GB used</span>
              <span className="text-muted-foreground">10 GB total</span>
            </div>
            <div className="h-2 bg-muted rounded-full overflow-hidden">
              <div className="h-full w-[23%] bg-gradient-to-r from-primary to-accent rounded-full" />
            </div>
            <p className="text-xs text-muted-foreground mt-1">7.7 GB remaining</p>
          </div>
          <button className="text-sm bg-white/5 border border-white/10 px-4 py-1.5 rounded-lg hover:bg-white/10 transition-colors">Manage Files</button>
        </div>

        {/* Preferences */}
        <div className="glass-card p-6 space-y-4">
          <h2 className="font-semibold flex items-center gap-2"><Globe className="w-4 h-4 text-primary" /> Preferences</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Language</label>
              <select data-testid="select-language" value={language} onChange={e => { setLanguage(e.target.value); save({ language: e.target.value }); }}
                className="w-full bg-input/30 border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary">
                {["English", "Japanese", "Korean", "Spanish", "French"].map(l => <option key={l}>{l}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Theme</label>
              <select data-testid="select-theme" value={theme} onChange={e => { setTheme(e.target.value); save({ theme: e.target.value }); }}
                className="w-full bg-input/30 border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary">
                {["Purple Neon", "Dark", "Light"].map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* Security */}
        <div className="glass-card p-6 space-y-4">
          <h2 className="font-semibold flex items-center gap-2"><Shield className="w-4 h-4 text-primary" /> Account Security</h2>
          <button className="w-full flex items-center justify-between text-sm hover:text-primary transition-colors">
            <div>
              <p className="font-medium">Change Password</p>
              <p className="text-xs text-muted-foreground">Last changed 3 months ago</p>
            </div>
            <ChevronRight className="w-4 h-4" />
          </button>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-sm">Two-Factor Authentication</p>
              <p className="text-xs text-muted-foreground">Add an extra layer of security</p>
            </div>
            <button data-testid="toggle-2fa" onClick={() => { setTwoFa(!twoFa); save({ twoFa: !twoFa }); }}
              className={`relative w-11 h-6 rounded-full transition-colors ${twoFa ? "bg-primary" : "bg-muted"}`}>
              <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${twoFa ? "translate-x-5" : "translate-x-0.5"}`} />
            </button>
          </div>
        </div>

        <button data-testid="btn-logout" className="w-full flex items-center justify-center gap-2 text-destructive border border-destructive/30 rounded-xl py-3 hover:bg-destructive/10 transition-colors font-medium">
          <LogOut className="w-4 h-4" /> Log Out
        </button>
      </div>
    </AppLayout>
  );
}
