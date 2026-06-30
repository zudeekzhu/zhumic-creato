import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Check, Zap, Star, Shield } from "lucide-react";
import { motion } from "framer-motion";

const FEATURES = [
  { icon: Zap, label: "Free Daily Generations", desc: "5 free AI generations every day" },
  { icon: Star, label: "Advanced AI Tools", desc: "Dress generator, scene AI, story polish" },
  { icon: Shield, label: "10,000 Points / Month", desc: "Spend on any generation type" },
  { icon: Zap, label: "Priority Rendering", desc: "Skip the queue, faster results" },
  { icon: Star, label: "Exclusive Styles", desc: "Unlock rare and premium art styles" },
  { icon: Shield, label: "Premium Templates", desc: "Curated professional panel layouts" },
];

const PLANS = [
  { id: "monthly", label: "Monthly", price: "$9.99", sub: "per month", badge: null, points: "10,000", extras: ["All premium features", "Priority support", "Cancel anytime"] },
  { id: "yearly", label: "Yearly", price: "$5.99", sub: "per month, billed annually", badge: "Best Value", points: "15,000", extras: ["All premium features", "2 bonus months free", "Save 40%"] },
];

export default function Premium() {
  const [selected, setSelected] = useState("yearly");

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-12">
        <div className="text-center">
          <h1 className="text-4xl font-bold gradient-text mb-3">Go Premium</h1>
          <p className="text-muted-foreground max-w-md mx-auto">Unlock the full power of Zhumic — professional AI tools, unlimited styles, and priority rendering.</p>
        </div>

        {/* Features */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {FEATURES.map((f, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
              className="glass-card p-5 flex items-start gap-3">
              <div className="p-2 rounded-xl bg-primary/10 text-primary shrink-0">
                <f.icon className="w-4 h-4" />
              </div>
              <div>
                <p className="font-semibold text-sm">{f.label}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{f.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Pricing */}
        <div className="grid grid-cols-2 gap-6">
          {PLANS.map(plan => (
            <motion.div key={plan.id}
              whileHover={{ scale: 1.02 }}
              onClick={() => setSelected(plan.id)}
              data-testid={`plan-${plan.id}`}
              className={`glass-card p-8 cursor-pointer transition-all relative ${selected === plan.id ? "border-primary neon-glow" : "border-border hover:border-primary/50"}`}>
              {plan.badge && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-primary to-accent text-white text-xs font-bold px-4 py-1 rounded-full">{plan.badge}</span>
              )}
              <div className={`w-5 h-5 rounded-full border-2 mb-6 transition-colors ${selected === plan.id ? "border-primary bg-primary" : "border-border"}`} />
              <h3 className="text-xl font-bold mb-1">{plan.label}</h3>
              <div className="flex items-baseline gap-1 mb-1">
                <span className="text-4xl font-extrabold gradient-text">{plan.price}</span>
              </div>
              <p className="text-xs text-muted-foreground mb-6">{plan.sub}</p>
              <ul className="space-y-2.5 mb-6">
                {plan.extras.map((e, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm">
                    <Check className="w-4 h-4 text-green-400 shrink-0" /> {e}
                  </li>
                ))}
                <li className="flex items-center gap-2 text-sm">
                  <Check className="w-4 h-4 text-green-400 shrink-0" /> {plan.points} points/month
                </li>
              </ul>
            </motion.div>
          ))}
        </div>

        <div className="text-center space-y-4">
          <button data-testid="btn-upgrade" className="gradient-btn text-white font-bold text-lg px-12 py-4 rounded-2xl neon-glow hover:scale-105 transition-transform">
            Upgrade to Premium
          </button>
          <div className="flex items-center justify-center gap-6 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5"><Shield className="w-3.5 h-3.5 text-green-400" /> Secure Payment</span>
            <span>Cancel anytime</span>
            <span>Instant activation</span>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
