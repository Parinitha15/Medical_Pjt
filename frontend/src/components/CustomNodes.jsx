import React, { useState } from "react";
import { Handle, Position } from "reactflow";
import { Hotel, Utensils, Compass, Trash2, Edit2, Check, Clock, DollarSign, Tag, Plane } from "lucide-react";
import { usePlannerStore } from "../store/plannerStore";

// ==========================================
// 1. TRAVEL CARD NODE COMPONENT
// ==========================================
export const TravelCardNode = ({ data, selected }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(data.title || "");
  const [editDesc, setEditDesc] = useState(data.description || "");
  const [editCost, setEditCost] = useState(data.cost || 0);
  const [editTime, setEditTime] = useState(data.time || "");

  const highlightedCardId = usePlannerStore((state) => state.highlightedCardId);
  const setHighlighted = usePlannerStore((state) => state.setHighlightedCardId);
  const isFocused = highlightedCardId === data.id || selected;

  const getIcon = (type) => {
    switch (type) {
      case "hotel":
        return <Hotel className="w-4 h-4 text-emerald-400" />;
      case "food":
        return <Utensils className="w-4 h-4 text-rose-400" />;
      case "activity":
      default:
        return <Compass className="w-4 h-4 text-violet-400" />;
    }
  };

  const getHeaderColor = (type) => {
    switch (type) {
      case "hotel":
        return "border-l-4 border-emerald-500 bg-emerald-500/10";
      case "food":
        return "border-l-4 border-rose-500 bg-rose-500/10";
      case "activity":
      default:
        return "border-l-4 border-violet-500 bg-violet-500/10";
    }
  };

  const handleSave = () => {
    data.onUpdate?.({
      title: editTitle,
      description: editDesc,
      cost: parseFloat(editCost) || 0,
      time: editTime,
    });
    setIsEditing(false);
  };

  return (
    <div
      onMouseEnter={() => setHighlighted(data.id)}
      onMouseLeave={() => setHighlighted(null)}
      className={`w-80 rounded-xl glass-panel shadow-2xl transition-all duration-300 ${
        isFocused ? "ring-2 ring-violet-500 glow-purple" : ""
      } overflow-hidden`}
    >
      {/* React Flow Connection Handles */}
      <Handle
        type="target"
        position={Position.Left}
        id="left"
        className="w-3 h-3 bg-violet-500"
      />
      <Handle
        type="source"
        position={Position.Right}
        id="right"
        className="w-3 h-3 bg-violet-500"
      />
      
      {/* Top Handle for vertical flow option */}
      <Handle
        type="target"
        position={Position.Top}
        id="top"
        className="w-3 h-3 bg-violet-500"
      />
      <Handle
        type="source"
        position={Position.Bottom}
        id="bottom"
        className="w-3 h-3 bg-violet-500"
      />

      {/* Card Header / Drag Handle */}
      <div className={`drag-handle flex items-center justify-between px-4 py-2 cursor-grab active:cursor-grabbing ${getHeaderColor(data.type)}`}>
        <div className="flex items-center gap-2">
          {getIcon(data.type)}
          <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
            {data.type}
          </span>
        </div>
        <div className="flex items-center gap-1.5 nodrag">
          <button
            onClick={() => setIsEditing(!isEditing)}
            className="p-1 rounded bg-slate-800/80 hover:bg-slate-700 text-slate-300 transition-colors"
          >
            {isEditing ? <Check className="w-3 h-3" onClick={handleSave} /> : <Edit2 className="w-3 h-3" />}
          </button>
          <button
            onClick={data.onDelete}
            className="p-1 rounded bg-rose-950/80 hover:bg-rose-900 text-rose-300 transition-colors"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Card Body */}
      {isEditing ? (
        <div className="p-4 flex flex-col gap-3 nodrag text-slate-200">
          <div>
            <label className="text-[10px] text-slate-400 uppercase font-semibold">Title</label>
            <input
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              className="w-full bg-slate-800/80 border border-slate-700 rounded px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-violet-500"
            />
          </div>
          <div>
            <label className="text-[10px] text-slate-400 uppercase font-semibold">Time</label>
            <input
              type="text"
              value={editTime}
              onChange={(e) => setEditTime(e.target.value)}
              className="w-full bg-slate-800/80 border border-slate-700 rounded px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-violet-500"
            />
          </div>
          <div>
            <label className="text-[10px] text-slate-400 uppercase font-semibold">Cost ($)</label>
            <input
              type="number"
              value={editCost}
              onChange={(e) => setEditCost(e.target.value)}
              className="w-full bg-slate-800/80 border border-slate-700 rounded px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-violet-500"
            />
          </div>
          <div>
            <label className="text-[10px] text-slate-400 uppercase font-semibold">Description</label>
            <textarea
              value={editDesc}
              onChange={(e) => setEditDesc(e.target.value)}
              rows={2}
              className="w-full bg-slate-800/80 border border-slate-700 rounded px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-violet-500"
            />
          </div>
          <button
            onClick={handleSave}
            className="w-full py-1.5 rounded bg-violet-600 hover:bg-violet-500 font-semibold text-xs text-white transition-all shadow-md shadow-violet-900/20"
          >
            Save Changes
          </button>
        </div>
      ) : (
        <div>
          {data.image && (
            <div className="relative h-28 w-full overflow-hidden bg-slate-800">
              <img
                src={data.image}
                alt={data.title}
                className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                onError={(e) => {
                  e.target.src = "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=500&auto=format&fit=crop&q=60";
                }}
              />
              <div className="absolute top-2 right-2 bg-slate-900/80 backdrop-blur-md px-2 py-0.5 rounded text-[10px] font-bold text-slate-200">
                Day {data.day || 1}
              </div>
            </div>
          )}

          <div className="p-4 flex flex-col gap-2">
            <h3 className="font-semibold text-sm leading-snug text-slate-100 group-hover:text-violet-400">
              {data.title}
            </h3>
            
            <p className="text-xs text-slate-400 line-clamp-2">
              {data.description}
            </p>

            <div className="flex flex-wrap items-center justify-between gap-2 mt-1 pt-2 border-t border-slate-800/60">
              {data.time && (
                <div className="flex items-center gap-1 text-[11px] text-slate-400">
                  <Clock className="w-3.5 h-3.5 text-violet-400/80" />
                  <span>{data.time}</span>
                </div>
              )}
              <div className="flex items-center gap-0.5 text-xs font-semibold text-slate-200">
                <DollarSign className="w-3 h-3 text-emerald-400" />
                <span className="text-emerald-400">{data.cost || 0}</span>
              </div>
            </div>

            {data.tags && data.tags.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-1">
                {data.tags.slice(0, 3).map((tag, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[9px] font-medium bg-slate-800 text-slate-300 border border-slate-700/50"
                  >
                    <Tag className="w-2.5 h-2.5 text-violet-400" />
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// ==========================================
// 2. STICKY NOTE NODE COMPONENT
// ==========================================
const PRESET_COLORS = [
  { name: "Yellow", value: "#fef08a", border: "#facc15", text: "#713f12" },
  { name: "Purple", value: "#e9d5ff", border: "#c084fc", text: "#581c87" },
  { name: "Green", value: "#bbf7d0", border: "#4ade80", text: "#14532d" },
  { name: "Pink", value: "#fbcfe8", border: "#f472b6", text: "#4c0519" },
  { name: "Blue", value: "#bfdbfe", border: "#60a5fa", text: "#1e3a8a" },
];

export const StickyNoteNode = ({ data, selected }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [noteText, setNoteText] = useState(data.text || "");
  const activeColor = PRESET_COLORS.find(c => c.value === data.color) || PRESET_COLORS[0];

  const handleBlur = () => {
    setIsEditing(false);
    data.onUpdate?.({ text: noteText });
  };

  const handleColorChange = (colorValue) => {
    data.onUpdate?.({ color: colorValue });
  };

  return (
    <div
      style={{
        backgroundColor: activeColor.value,
        borderColor: selected ? "#8b5cf6" : activeColor.border,
        color: activeColor.text,
      }}
      className={`w-64 min-h-64 rounded-lg shadow-xl border-2 p-4 flex flex-col justify-between transition-all duration-200 ${
        selected ? "ring-2 ring-violet-500 shadow-violet-500/20" : ""
      }`}
    >
      {/* Handles */}
      <Handle type="target" position={Position.Left} className="w-2 h-2 opacity-50" />
      <Handle type="source" position={Position.Right} className="w-2 h-2 opacity-50" />
      <Handle type="target" position={Position.Top} className="w-2 h-2 opacity-50" />
      <Handle type="source" position={Position.Bottom} className="w-2 h-2 opacity-50" />

      {/* Edit Header Controls */}
      <div className="flex items-center justify-between mb-2 nodrag border-b border-black/10 pb-1.5">
        <div className="flex items-center gap-1">
          {PRESET_COLORS.map((col) => (
            <button
              key={col.value}
              onClick={() => handleColorChange(col.value)}
              style={{ backgroundColor: col.value, borderColor: col.border }}
              className={`w-3.5 h-3.5 rounded-full border transition-transform hover:scale-125 ${
                data.color === col.value ? "scale-110 ring-1 ring-black/40" : ""
              }`}
              title={col.name}
            />
          ))}
        </div>
        <button
          onClick={data.onDelete}
          className="p-1 rounded hover:bg-black/10 text-black/50 hover:text-black/80 transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Note Area */}
      <div className="flex-grow nodrag flex items-stretch">
        {isEditing ? (
          <textarea
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            onBlur={handleBlur}
            autoFocus
            style={{ color: activeColor.text }}
            className="w-full h-full bg-transparent resize-none focus:outline-none text-sm font-medium"
          />
        ) : (
          <div
            onDoubleClick={() => setIsEditing(true)}
            className="w-full h-full cursor-text text-sm font-medium whitespace-pre-wrap select-none"
          >
            {noteText || "Double click to edit note..."}
          </div>
        )}
      </div>
      
      <div className="text-[9px] opacity-40 text-right mt-2 select-none">
        Double-click to write
      </div>
    </div>
  );
};
