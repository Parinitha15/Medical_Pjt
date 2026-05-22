import React, { useState, useRef, useCallback } from "react";
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  BackgroundVariant,
  useReactFlow,
  ReactFlowProvider,
} from "reactflow";
import "reactflow/dist/style.css";
import { PlusCircle, MousePointer, Info, RotateCcw, AlertTriangle, FileUp } from "lucide-react";
import { usePlannerStore } from "../store/plannerStore";
import { TravelCardNode, StickyNoteNode } from "./CustomNodes";

// Custom node type registry
const nodeTypes = {
  travelCard: TravelCardNode,
  stickyNote: StickyNoteNode,
};

function WhiteboardCanvas() {
  const reactFlowWrapper = useRef(null);
  const [reactFlowInstance, setReactFlowInstance] = useState(null);
  
  const {
    nodes,
    edges,
    onNodesChange,
    onEdgesChange,
    onConnect,
    addCardToWhiteboard,
    addStickyNote,
    theme,
  } = usePlannerStore();

  const { fitView } = useReactFlow();

  // Allow dragging items over the canvas
  const onDragOver = useCallback((event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  }, []);

  // Handle dropping cards from the pool onto the canvas
  const onDrop = useCallback(
    (event) => {
      event.preventDefault();

      if (!reactFlowInstance || !reactFlowWrapper.current) return;

      const reactFlowBounds = reactFlowWrapper.current.getBoundingClientRect();
      const rawData = event.dataTransfer.getData("application/reactflow");

      if (!rawData) return;

      try {
        const cardData = JSON.parse(rawData);
        
        // Calculate coordinate offset relative to the canvas bounding box
        const position = reactFlowInstance.screenToFlowPosition({
          x: event.clientX,
          y: event.clientY,
        });

        // Add to state
        addCardToWhiteboard(cardData, position);
      } catch (err) {
        console.error("Failed to parse dropped card data:", err);
      }
    },
    [reactFlowInstance, addCardToWhiteboard]
  );

  const handleAddSticky = (color) => {
    if (!reactFlowInstance) return;
    
    // Add sticky note to the center of the viewport
    const center = reactFlowInstance.screenToFlowPosition({
      x: window.innerWidth / 2,
      y: window.innerHeight / 2,
    });
    addStickyNote(color, center);
  };

  return (
    <div className="relative flex-grow h-full w-full bg-gradient-mesh" ref={reactFlowWrapper}>
      {/* Miro-like Canvas */}
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onInit={setReactFlowInstance}
        onDrop={onDrop}
        onDragOver={onDragOver}
        nodeTypes={nodeTypes}
        fitView
        className="h-full w-full"
      >
        <Background 
          variant={BackgroundVariant.Dots} 
          gap={16} 
          size={1} 
          color={theme === "dark" ? "rgba(255,255,255,0.07)" : "rgba(15,23,42,0.06)"} 
        />
        <MiniMap 
          nodeColor={(node) => {
            if (node.type === "stickyNote") return node.data?.color || "#fef08a";
            if (node.type === "travelCard") {
              if (node.data?.type === "hotel") return "#10b981";
              if (node.data?.type === "food") return "#f43f5e";
              return "#8b5cf6";
            }
            return "#cbd5e1";
          }}
          maskColor={theme === "dark" ? "rgba(15, 23, 42, 0.4)" : "rgba(255, 255, 255, 0.4)"}
          style={{ height: 100, width: 140 }}
          zoomable
          pannable
        />
        <Controls showInteractive={false} />
      </ReactFlow>

      {/* Floating Canvas Controls Header */}
      <div className="absolute top-4 left-4 z-10 flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg glass-panel text-xs text-slate-300 font-medium">
          <MousePointer className="w-3.5 h-3.5 text-violet-400" />
          <span>Whiteboard Canvas</span>
        </div>

        <button
          onClick={() => fitView({ duration: 800 })}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg glass-panel hover:bg-slate-800/80 text-xs text-slate-300 hover:text-white transition-all border border-slate-700/50"
          title="Zoom to Fit all elements"
        >
          <RotateCcw className="w-3.5 h-3.5 text-pink-400" />
          <span>Zoom to Fit</span>
        </button>

        {/* Add Sticky Note Selector */}
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-lg glass-panel border border-slate-700/50">
          <span className="text-xs text-slate-400 font-semibold mr-1">Add Sticky:</span>
          <button
            onClick={() => handleAddSticky("#fef08a")}
            className="w-5 h-5 rounded bg-yellow-200 border border-yellow-400 hover:scale-110 transition-transform"
            title="Yellow Sticky"
          />
          <button
            onClick={() => handleAddSticky("#e9d5ff")}
            className="w-5 h-5 rounded bg-purple-200 border border-purple-400 hover:scale-110 transition-transform"
            title="Purple Sticky"
          />
          <button
            onClick={() => handleAddSticky("#bbf7d0")}
            className="w-5 h-5 rounded bg-green-200 border border-green-400 hover:scale-110 transition-transform"
            title="Green Sticky"
          />
          <button
            onClick={() => handleAddSticky("#fbcfe8")}
            className="w-5 h-5 rounded bg-pink-200 border border-pink-400 hover:scale-110 transition-transform"
            title="Pink Sticky"
          />
          <button
            onClick={() => handleAddSticky("#bfdbfe")}
            className="w-5 h-5 rounded bg-blue-200 border border-blue-400 hover:scale-110 transition-transform"
            title="Blue Sticky"
          />
        </div>
      </div>

      {/* Guide/Instructions Footer Info */}
      <div className="absolute bottom-4 left-4 z-10 max-w-sm pointer-events-none">
        {nodes.length === 0 ? (
          <div className="px-4 py-3 rounded-xl glass-panel text-slate-300 text-xs flex gap-2 items-start border border-violet-500/20 bg-slate-950/65 backdrop-blur-md">
            <Info className="w-4 h-4 text-violet-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-slate-200">Empty Workspace Canvas</p>
              <p className="text-[11px] text-slate-400 mt-1">
                Drag travel cards from the left panel onto this infinite whiteboard, or use the sticky note buttons above to map out ideas.
              </p>
            </div>
          </div>
        ) : (
          <div className="px-3 py-2 rounded-lg glass-panel text-[10px] text-slate-400 border border-slate-800 bg-slate-950/40 pointer-events-auto select-none">
            💡 <span className="font-medium text-slate-300">Tip:</span> Drag dots on cards to connect them and create your route polyline!
          </div>
        )}
      </div>
    </div>
  );
}

export default function Whiteboard() {
  return (
    <ReactFlowProvider>
      <WhiteboardCanvas />
    </ReactFlowProvider>
  );
}
