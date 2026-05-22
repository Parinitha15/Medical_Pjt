import React, { useState } from "react";
import { Compass, Sparkles, ChevronRight, ChevronDown, RotateCcw, Download, Info, Move, Star } from "lucide-react";
import { usePlannerStore } from "../store/plannerStore";
import PlanForm from "./PlanForm";
import ExpenseSummary from "./ExpenseSummary";
import { exportTripPlanJSON, exportTripPlanText } from "../utils/exporter";

export default function Sidebar() {
  const { tripPlan, resetPlan, isGenerating, errorMessage, nodes } = usePlannerStore();
  const [expandedDay, setExpandedDay] = useState(1);

  const handleDragStart = (event, item, dayNum) => {
    const payload = {
      ...item,
      day: dayNum
    };
    event.dataTransfer.setData("application/reactflow", JSON.stringify(payload));
    event.dataTransfer.effectAllowed = "move";
  };

  const getBadgeStyle = (type) => {
    switch (type) {
      case "hotel":
        return "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30";
      case "food":
        return "bg-rose-500/20 text-rose-400 border border-rose-500/30";
      case "activity":
      default:
        return "bg-violet-500/20 text-violet-400 border border-violet-500/30";
    }
  };

  const handleExport = () => {
    if (!tripPlan) return;
    // Export raw JSON file and structured text summary
    exportTripPlanText(tripPlan, nodes);
  };

  return (
    <aside className="w-96 h-full flex flex-col glass-panel border-r border-slate-800/80 z-20 flex-shrink-0">
      {/* Brand Header */}
      <div className="px-6 py-5 border-b border-slate-800/80 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-violet-600 to-pink-600 flex items-center justify-center shadow-lg shadow-violet-950/50">
            <Compass className="w-5 h-5 text-white animate-pulse-slow" />
          </div>
          <div>
            <h1 className="font-extrabold text-base tracking-tight text-white leading-none">WanderFlow</h1>
            <span className="text-[10px] text-violet-400 font-semibold tracking-wider uppercase">AI Canvas Planner</span>
          </div>
        </div>
        {tripPlan && (
          <button
            onClick={resetPlan}
            className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-all"
            title="Reset and start new plan"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Main Sidebar Panels */}
      <div className="flex-grow overflow-y-auto px-5 py-4 flex flex-col gap-4">
        {/* Loading / Error States */}
        {isGenerating && (
          <div className="flex-grow flex flex-col items-center justify-center text-center p-6 gap-3">
            <div className="relative w-16 h-16 flex items-center justify-center">
              <div className="absolute inset-0 rounded-full border-4 border-violet-900/30 border-t-violet-500 animate-spin" />
              <Sparkles className="w-6 h-6 text-violet-400 animate-pulse" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-slate-200">Consulting AI Travel Expert</h4>
              <p className="text-xs text-slate-400 mt-1 max-w-[200px] mx-auto leading-relaxed">
                Assembling hotels, mapping markers, and parsing local recommendations...
              </p>
            </div>
          </div>
        )}

        {errorMessage && !isGenerating && (
          <div className="bg-rose-950/20 border border-rose-500/20 rounded-xl p-4 text-xs text-rose-300 flex flex-col gap-2">
            <span className="font-bold">Error Occurred:</span>
            <span>{errorMessage}</span>
          </div>
        )}

        {/* 1. If NO tripPlan generated: show the Form */}
        {!tripPlan && !isGenerating && (
          <div className="flex flex-col gap-2">
            <div className="bg-gradient-to-tr from-violet-600/10 to-pink-600/10 border border-violet-500/20 rounded-xl p-4 mb-2">
              <h2 className="font-bold text-xs text-slate-200 flex items-center gap-1.5 mb-1">
                <Sparkles className="w-4 h-4 text-violet-400" />
                Intelligent Planning
              </h2>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Provide destination and details, and our AI will instantly produce custom hotels, food places, daily schedules, and map positions.
              </p>
            </div>
            <PlanForm />
          </div>
        )}

        {/* 2. If tripPlan generated: show itinerary details & draggable cards */}
        {tripPlan && !isGenerating && (
          <div className="flex flex-col gap-4 flex-grow">
            {/* Summary details */}
            <div className="bg-slate-900/40 rounded-xl border border-slate-900 p-3 flex flex-col gap-1.5">
              <h3 className="font-bold text-sm text-white flex items-center gap-1.5">
                📍 {tripPlan.destination}
              </h3>
              <p className="text-[11px] text-slate-400 leading-relaxed italic">
                "{tripPlan.summary}"
              </p>
            </div>

            {/* Expenses tracker */}
            <ExpenseSummary />

            {/* Draggable Cards Section */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs text-slate-400 font-semibold mb-1">
                <span>AI SUGGESTED PLACES</span>
                <span className="flex items-center gap-1 text-[10px] text-violet-400 font-medium">
                  <Move className="w-3 h-3" /> Drag cards to canvas
                </span>
              </div>

              {/* Day-by-Day Accordion list */}
              {tripPlan.itinerary.map((dayPlan) => {
                const isExpanded = expandedDay === dayPlan.day;
                return (
                  <div key={dayPlan.day} className="border border-slate-800/80 rounded-lg overflow-hidden bg-slate-950/20">
                    <button
                      onClick={() => setExpandedDay(isExpanded ? null : dayPlan.day)}
                      className="w-full px-3 py-2 flex items-center justify-between bg-slate-900/40 hover:bg-slate-900/80 text-left text-xs font-semibold text-slate-300 transition-colors"
                    >
                      <span className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-violet-600/20 text-violet-400 flex items-center justify-center text-[10px] font-bold">
                          {dayPlan.day}
                        </span>
                        {dayPlan.title}
                      </span>
                      {isExpanded ? <ChevronDown className="w-4 h-4 text-slate-400" /> : <ChevronRight className="w-4 h-4 text-slate-400" />}
                    </button>

                    {isExpanded && (
                      <div className="p-2 flex flex-col gap-2 bg-slate-950/40">
                        {dayPlan.items.map((item) => {
                          const isOnWhiteboard = nodes.some(n => n.id === item.id);
                          return (
                            <div
                              key={item.id}
                              draggable
                              onDragStart={(e) => handleDragStart(e, item, dayPlan.day)}
                              className={`p-3 rounded-lg border cursor-grab active:cursor-grabbing transition-all ${
                                isOnWhiteboard
                                  ? "bg-slate-900/20 border-slate-900 opacity-50"
                                  : "bg-slate-900/80 hover:bg-slate-800 border-slate-800 hover:border-slate-700 shadow-md"
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2 mb-1.5">
                                <span className={`text-[9px] px-1.5 py-0.2 rounded font-bold uppercase tracking-wider ${getBadgeStyle(item.type)}`}>
                                  {item.type}
                                </span>
                                {isOnWhiteboard && (
                                  <span className="text-[9px] text-violet-400 font-bold bg-violet-500/10 px-1.5 py-0.2 rounded border border-violet-500/20 flex items-center gap-0.5">
                                    <Star className="w-2.5 h-2.5 fill-violet-400" /> Added
                                  </span>
                                )}
                              </div>
                              <h4 className="text-xs font-bold text-slate-200 mb-0.5 line-clamp-1">{item.title}</h4>
                              <p className="text-[10px] text-slate-400 line-clamp-2 mb-1.5 leading-normal">{item.description}</p>
                              
                              <div className="flex items-center justify-between text-[9px] text-slate-400 border-t border-slate-800/40 pt-1.5">
                                <span>{item.time?.split(" - ")[0]}</span>
                                <span className="font-semibold text-slate-300">${item.cost}</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Exporter Footer */}
      {tripPlan && (
        <div className="px-5 py-4 border-t border-slate-800/80 bg-slate-950/60 nodrag flex gap-2">
          <button
            onClick={handleExport}
            className="flex-grow py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-violet-950/50 transition-all"
          >
            <Download className="w-3.5 h-3.5" />
            Export Plan Summary
          </button>
        </div>
      )}
    </aside>
  );
}
