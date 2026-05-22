import React, { useState } from "react";
import { Compass, Calendar, DollarSign, Users, Award, Sparkles } from "lucide-react";
import { usePlannerStore } from "../store/plannerStore";
import confetti from "canvas-confetti";

export default function PlanForm() {
  const { setTripPlan, setGenerating, setError, isGenerating } = usePlannerStore();
  
  const [destination, setDestination] = useState("");
  const [days, setDays] = useState(3);
  const [budget, setBudget] = useState(1500);
  const [interests, setInterests] = useState("Sightseeing, Food");
  const [travelType, setTravelType] = useState("solo");

  const interestPresets = [
    "Sightseeing", "Food", "Adventure", "Nature", "Art & History", "Shopping", "Relaxation"
  ];

  const toggleInterestPreset = (preset) => {
    const list = interests.split(",").map(i => i.trim()).filter(Boolean);
    if (list.includes(preset)) {
      setInterests(list.filter(i => i !== preset).join(", "));
    } else {
      setInterests([...list, preset].join(", "));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!destination.trim()) return;

    setGenerating(true);
    setError(null);

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          destination: destination.trim(),
          days,
          budget,
          interests,
          travelType,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to generate plan. Please try again.");
      }

      const data = await response.json();
      setTripPlan(data);
      
      // Fire premium victory confetti!
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 },
        colors: ["#8b5cf6", "#ec4899", "#3b82f6", "#10b981"]
      });
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 text-slate-200">
      {/* Destination Input */}
      <div className="flex flex-col gap-1">
        <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
          <Compass className="w-3.5 h-3.5 text-violet-400" />
          Where to?
        </label>
        <input
          type="text"
          required
          value={destination}
          onChange={(e) => setDestination(e.target.value)}
          placeholder="e.g. Paris, Tokyo, Bali..."
          className="w-full bg-slate-900/60 border border-slate-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-all font-medium placeholder-slate-500 text-slate-100"
          disabled={isGenerating}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        {/* Days Count */}
        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-violet-400" />
            Days
          </label>
          <input
            type="number"
            min={1}
            max={14}
            required
            value={days}
            onChange={(e) => setDays(Math.max(1, parseInt(e.target.value) || 1))}
            className="w-full bg-slate-900/60 border border-slate-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-all text-slate-100"
            disabled={isGenerating}
          />
        </div>

        {/* Total Budget */}
        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <DollarSign className="w-3.5 h-3.5 text-violet-400" />
            Budget ($)
          </label>
          <input
            type="number"
            min={100}
            required
            value={budget}
            onChange={(e) => setBudget(Math.max(100, parseFloat(e.target.value) || 100))}
            className="w-full bg-slate-900/60 border border-slate-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-all text-slate-100"
            disabled={isGenerating}
          />
        </div>
      </div>

      {/* Travel Type Select */}
      <div className="flex flex-col gap-1">
        <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
          <Users className="w-3.5 h-3.5 text-violet-400" />
          Travel Crew
        </label>
        <select
          value={travelType}
          onChange={(e) => setTravelType(e.target.value)}
          className="w-full bg-slate-900/60 border border-slate-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-all text-slate-100"
          disabled={isGenerating}
        >
          <option value="solo">Solo Journey</option>
          <option value="couple">Couple Trip</option>
          <option value="friends">Friends Reunion</option>
          <option value="family">Family Vacation</option>
        </select>
      </div>

      {/* Interests Field */}
      <div className="flex flex-col gap-1">
        <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
          <Award className="w-3.5 h-3.5 text-violet-400" />
          Trip Interests
        </label>
        <input
          type="text"
          value={interests}
          onChange={(e) => setInterests(e.target.value)}
          placeholder="e.g. Hiking, Museums, Fine Dining..."
          className="w-full bg-slate-900/60 border border-slate-800 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-all text-slate-100 placeholder-slate-500 mb-2"
          disabled={isGenerating}
        />
        {/* Preset chips */}
        <div className="flex flex-wrap gap-1">
          {interestPresets.map((preset) => {
            const list = interests.split(",").map(i => i.trim()).filter(Boolean);
            const isSelected = list.includes(preset);
            return (
              <button
                type="button"
                key={preset}
                onClick={() => toggleInterestPreset(preset)}
                disabled={isGenerating}
                className={`text-[10px] px-2 py-0.5 rounded-full border transition-all ${
                  isSelected
                    ? "bg-violet-600 border-violet-500 text-white shadow-md shadow-violet-900/30"
                    : "bg-slate-900/80 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800"
                }`}
              >
                {preset}
              </button>
            );
          })}
        </div>
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={isGenerating || !destination.trim()}
        className="w-full py-2.5 rounded-lg bg-gradient-to-r from-violet-600 to-pink-600 hover:from-violet-500 hover:to-pink-500 font-bold text-sm text-white transition-all shadow-lg hover:shadow-violet-500/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-2"
      >
        <Sparkles className="w-4 h-4 animate-pulse" />
        {isGenerating ? "Generating Magic..." : "Generate AI Plan"}
      </button>
    </form>
  );
}
