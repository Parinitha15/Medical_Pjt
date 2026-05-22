import React, { useState } from "react";
import Sidebar from "./components/Sidebar";
import Whiteboard from "./components/Whiteboard";
import MapWidget from "./components/MapWidget";
import { usePlannerStore } from "./store/plannerStore";
import { Map, LayoutGrid, Sun, Moon, Info, HelpCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function App() {
  const { theme, setTheme, tripPlan } = usePlannerStore();
  const [showMap, setShowMap] = useState(true);
  const [showGuide, setShowGuide] = useState(false);

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    if (nextTheme === "light") {
      document.documentElement.classList.remove("dark");
    } else {
      document.documentElement.classList.add("dark");
    }
  };

  return (
    <div className={`h-screen w-screen flex overflow-hidden bg-slate-950 text-slate-100 ${theme === "light" ? "light bg-slate-50 text-slate-900" : ""}`}>
      {/* 1. Left Control Panel Sidebar */}
      <Sidebar />

      {/* 2. Main Workspace Layout */}
      <div className="flex-grow h-full flex flex-col relative overflow-hidden">
        
        {/* Top Control Navbar */}
        <header className="h-14 border-b border-slate-800/80 px-6 flex items-center justify-between z-10 glass-panel">
          <div className="flex items-center gap-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Interactive Planning Canvas
            </h2>
            {tripPlan && (
              <div className="hidden md:flex items-center gap-1 text-[11px] text-violet-400 bg-violet-500/10 border border-violet-500/20 px-2 py-0.5 rounded-full font-semibold">
                ✨ Active Trip: {tripPlan.destination}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            {/* Guide Button */}
            <button
              onClick={() => setShowGuide(!showGuide)}
              className="p-2 rounded-lg bg-slate-900 border border-slate-800 hover:bg-slate-800 hover:text-white text-slate-400 transition-all flex items-center gap-1.5 text-xs font-semibold"
            >
              <HelpCircle className="w-4 h-4" />
              <span className="hidden sm:inline">Guide</span>
            </button>

            {/* Toggle Map View */}
            <button
              onClick={() => setShowMap(!showMap)}
              className={`p-2 rounded-lg border transition-all flex items-center gap-1.5 text-xs font-semibold ${
                showMap 
                  ? "bg-violet-600 border-violet-500 text-white shadow-md shadow-violet-900/30" 
                  : "bg-slate-900 border-slate-800 hover:bg-slate-800 hover:text-white text-slate-400"
              }`}
            >
              <Map className="w-4 h-4" />
              <span className="hidden sm:inline">{showMap ? "Hide Map" : "Show Map"}</span>
            </button>

            {/* Dark/Light mode toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-400 hover:text-white transition-all"
              title="Toggle color theme"
            >
              {theme === "dark" ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-400" />}
            </button>
          </div>
        </header>

        {/* Workspace Canvas (React Flow Center Panel) */}
        <div className="flex-grow flex h-[calc(100vh-3.5rem)] relative overflow-hidden">
          <div className="flex-grow h-full relative">
            <Whiteboard />
          </div>

          {/* Collapsible Sliding Map Widget (Right Sidebar Container) */}
          <AnimatePresence>
            {showMap && (
              <motion.div
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: "24rem", opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                className="h-full border-l border-slate-800/80 bg-slate-950 flex-shrink-0 relative overflow-hidden p-4"
              >
                <MapWidget />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Guide Overlay Modal */}
      {showGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="glass-panel max-w-md w-full border border-slate-800 rounded-2xl p-6 shadow-2xl relative text-slate-200">
            <h3 className="text-base font-extrabold text-white flex items-center gap-2 mb-3">
              🚀 Quick Welcome Guide
            </h3>
            
            <div className="flex flex-col gap-3 text-xs leading-relaxed text-slate-300">
              <div className="flex gap-2">
                <div className="w-5 h-5 rounded-full bg-violet-600/30 text-violet-400 font-bold flex items-center justify-center flex-shrink-0 text-[10px]">1</div>
                <div>
                  <span className="font-bold text-white">Generate Plan</span>: Fill in destination details on the left side form to query recommendations.
                </div>
              </div>
              <div className="flex gap-2">
                <div className="w-5 h-5 rounded-full bg-violet-600/30 text-violet-400 font-bold flex items-center justify-center flex-shrink-0 text-[10px]">2</div>
                <div>
                  <span className="font-bold text-white">Assemble Whiteboard</span>: Drag travel cards from the accordion days onto the whiteboard canvas.
                </div>
              </div>
              <div className="flex gap-2">
                <div className="w-5 h-5 rounded-full bg-violet-600/30 text-violet-400 font-bold flex items-center justify-center flex-shrink-0 text-[10px]">3</div>
                <div>
                  <span className="font-bold text-white">Map Out Iteration</span>: Drag handles on card sides to connect cards sequentially. This draws custom routes on the map!
                </div>
              </div>
              <div className="flex gap-2">
                <div className="w-5 h-5 rounded-full bg-violet-600/30 text-violet-400 font-bold flex items-center justify-center flex-shrink-0 text-[10px]">4</div>
                <div>
                  <span className="font-bold text-white">Tune Expenses</span>: Add sticky notes, or double-click cards to adjust time schedules and prices. The budget analyzer tracks costs in real-time.
                </div>
              </div>
            </div>

            <button
              onClick={() => setShowGuide(false)}
              className="w-full mt-5 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 font-bold text-xs text-white shadow-md shadow-violet-900/30 transition-all"
            >
              Get Started
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
