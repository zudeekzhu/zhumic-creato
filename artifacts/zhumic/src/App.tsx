import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { CommandPalette } from "@/components/CommandPalette";
import NotFound from "@/pages/not-found";

// Page Imports
import Splash from "@/pages/splash";
import Dashboard from "@/pages/dashboard";
import CharacterCreator from "@/pages/character-creator";
import DressEditor from "@/pages/dress-editor";
import ArtStyle from "@/pages/art-style";
import PanelBuilder from "@/pages/panel-builder";
import SceneBuilder from "@/pages/scene-builder";
import StoryEditor from "@/pages/story-editor";
import Gallery from "@/pages/gallery";
import Premium from "@/pages/premium";
import Tutorials from "@/pages/tutorials";
import Settings from "@/pages/settings";
import AIStudio from "@/pages/ai-studio";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={() => <Redirect to="/splash" />} />
      <Route path="/splash" component={Splash} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/character-creator" component={CharacterCreator} />
      <Route path="/dress-editor" component={DressEditor} />
      <Route path="/art-style" component={ArtStyle} />
      <Route path="/panel-builder" component={PanelBuilder} />
      <Route path="/scene-builder" component={SceneBuilder} />
      <Route path="/story-editor" component={StoryEditor} />
      <Route path="/gallery" component={Gallery} />
      <Route path="/premium" component={Premium} />
      <Route path="/tutorials" component={Tutorials} />
      <Route path="/settings" component={Settings} />
      <Route path="/ai-studio" component={AIStudio} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
            <CommandPalette />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
