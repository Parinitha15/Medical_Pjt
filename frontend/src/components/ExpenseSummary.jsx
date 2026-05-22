import React from "react";
import { DollarSign, PieChart, Sparkles, TrendingUp, AlertTriangle } from "lucide-react";
import { usePlannerStore } from "../store/plannerStore";

export default function ExpenseSummary() {
  const { tripPlan, getWhiteboardExpenses } = usePlannerStore();
  
  if (!tripPlan) return null;

  const targetBudget = tripPlan.totalBudget || 1000;
  const whiteboardCosts = getWhiteboardExpenses();
  const currentTotal = whiteboardCosts.total;
  
  // Percent calculated
  const percentSpent = Math.min(100, Math.round((currentTotal / targetBudget) * 100));
  const isOverBudget = currentTotal > targetBudget;
  const difference = Math.abs(targetBudget - currentTotal);

  return (
    <div className="rounded-xl glass-card border border-slate-800 p-4 flex flex-col gap-3">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
          <PieChart className="w-3.5 h-3.5 text-violet-400" />
          Budget Analyzer
        </h4>
        <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
          isOverBudget 
            ? "bg-rose-500/20 text-rose-400 border border-rose-500/30" 
            : "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
        }`}>
          {isOverBudget ? "Over Budget" : "Under Control"}
        </span>
      </div>

      {/* Main Stats Display */}
      <div className="grid grid-cols-2 gap-2 text-center">
        <div className="bg-slate-950/40 border border-slate-900 rounded-lg p-2">
          <p className="text-[10px] text-slate-400 font-semibold uppercase">Total Budget</p>
          <p className="text-lg font-extrabold text-slate-200">${targetBudget}</p>
        </div>
        <div className="bg-slate-950/40 border border-slate-900 rounded-lg p-2">
          <p className="text-[10px] text-slate-400 font-semibold uppercase">Whiteboard Cost</p>
          <p className={`text-lg font-extrabold ${isOverBudget ? "text-rose-400" : "text-emerald-400"}`}>
            ${currentTotal}
          </p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="flex flex-col gap-1.5 mt-1">
        <div className="flex items-center justify-between text-[11px]">
          <span className="text-slate-400 font-medium">Budget Consumption</span>
          <span className={`font-bold ${isOverBudget ? "text-rose-400" : "text-violet-400"}`}>
            {percentSpent}%
          </span>
        </div>
        <div className="w-full bg-slate-950 rounded-full h-2.5 overflow-hidden border border-slate-900">
          <div
            style={{ width: `${percentSpent}%` }}
            className={`h-full rounded-full transition-all duration-500 ${
              isOverBudget 
                ? "bg-gradient-to-r from-rose-600 to-pink-500" 
                : "bg-gradient-to-r from-violet-600 to-emerald-500"
            }`}
          />
        </div>
      </div>

      {/* Categories breakdown */}
      <div className="flex flex-col gap-2 mt-1">
        <div className="flex items-center justify-between text-xs text-slate-300">
          <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-emerald-500" />Hotels</span>
          <span className="font-semibold text-slate-200">${whiteboardCosts.hotels}</span>
        </div>
        <div className="flex items-center justify-between text-xs text-slate-300">
          <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-violet-500" />Activities</span>
          <span className="font-semibold text-slate-200">${whiteboardCosts.activities}</span>
        </div>
        <div className="flex items-center justify-between text-xs text-slate-300">
          <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-rose-500" />Food & Drinks</span>
          <span className="font-semibold text-slate-200">${whiteboardCosts.food}</span>
        </div>
      </div>

      {/* Smart Alerts */}
      <div className="mt-1 pt-2.5 border-t border-slate-800">
        {isOverBudget ? (
          <div className="flex gap-2 items-start bg-rose-950/20 border border-rose-500/10 rounded-lg p-2.5 text-[11px] text-rose-300">
            <AlertTriangle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Over limit by ${difference}!</span> You can decrease costs by double-clicking nodes on the whiteboard to reduce their estimated prices or deleting optional activities.
            </div>
          </div>
        ) : (
          <div className="flex gap-2 items-start bg-emerald-950/20 border border-emerald-500/10 rounded-lg p-2.5 text-[11px] text-emerald-300">
            <TrendingUp className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Under limit by ${difference}!</span> You have plenty of budget left. Feel free to add more premium experiences, high-tier dining or luxury hotels.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
