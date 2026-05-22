import { create } from "zustand";
import { persist } from "zustand/middleware";
import { addEdge, applyNodeChanges, applyEdgeChanges } from "reactflow";

// Dynamic ID generator
const generateId = () => `node_${Math.random().toString(36).substr(2, 9)}`;

export const usePlannerStore = create(
  persist(
    (set, get) => ({
      // State
      tripPlan: null,        // Contains { destination, totalBudget, daysCount, summary, itinerary, stats }
      nodes: [],             // React Flow whiteboard nodes
      edges: [],             // React Flow whiteboard edges
      highlightedCardId: null, // Shared focus across Map, Sidebar, and Whiteboard
      isGenerating: false,
      theme: "dark",
      errorMessage: null,

      // Actions
      setTheme: (theme) => set({ theme }),
      setGenerating: (isGenerating) => set({ isGenerating }),
      setError: (errorMessage) => set({ errorMessage }),
      
      setTripPlan: (plan) => {
        set({ 
          tripPlan: plan,
          // Reset canvas on a fresh trip plan generation
          nodes: [],
          edges: [],
          highlightedCardId: null
        });
      },

      setHighlightedCardId: (id) => set({ highlightedCardId: id }),

      // React Flow Canvas Actions
      setNodes: (nodes) => set({ nodes }),
      setEdges: (edges) => set({ edges }),

      onNodesChange: (changes) => {
        set({
          nodes: applyNodeChanges(changes, get().nodes),
        });
      },

      onEdgesChange: (changes) => {
        set({
          edges: applyEdgeChanges(changes, get().edges),
        });
      },

      onConnect: (connection) => {
        set({
          edges: addEdge(
            { 
              ...connection, 
              animated: true, 
              style: { stroke: "#8b5cf6", strokeWidth: 3, strokeDasharray: "5 5" } 
            }, 
            get().edges
          ),
        });
      },

      // Add a travel card to the whiteboard
      addCardToWhiteboard: (cardData, position) => {
        const newNode = {
          id: cardData.id || generateId(),
          type: "travelCard",
          position: position || { x: 100, y: 100 },
          dragHandle: ".drag-handle",
          data: { 
            ...cardData,
            onUpdate: (updatedData) => get().updateNodeData(newNode.id, updatedData),
            onDelete: () => get().deleteNode(newNode.id)
          },
        };

        set({
          nodes: [...get().nodes, newNode],
        });
      },

      // Add a sticky note to the whiteboard
      addStickyNote: (color = "#fef08a", position) => {
        const noteId = generateId();
        const newNode = {
          id: noteId,
          type: "stickyNote",
          position: position || { x: 250, y: 150 },
          data: {
            text: "Double click to edit note...",
            color: color,
            onUpdate: (updatedData) => get().updateNodeData(noteId, updatedData),
            onDelete: () => get().deleteNode(noteId)
          }
        };

        set({
          nodes: [...get().nodes, newNode],
        });
      },

      // Update Node Data
      updateNodeData: (nodeId, updatedData) => {
        set({
          nodes: get().nodes.map((node) => {
            if (node.id === nodeId) {
              return {
                ...node,
                data: {
                  ...node.data,
                  ...updatedData,
                },
              };
            }
            return node;
          }),
        });
      },

      // Delete Node
      deleteNode: (nodeId) => {
        set({
          nodes: get().nodes.filter((node) => node.id !== nodeId),
          edges: get().edges.filter(
            (edge) => edge.source !== nodeId && edge.target !== nodeId
          ),
        });
      },

      // Compute costs dynamically based on cards currently on the whiteboard
      getWhiteboardExpenses: () => {
        const nodes = get().nodes;
        let total = 0;
        let hotels = 0;
        let activities = 0;
        let food = 0;

        nodes.forEach((node) => {
          if (node.type === "travelCard" && node.data) {
            const cost = parseFloat(node.data.cost) || 0;
            total += cost;
            if (node.data.type === "hotel") hotels += cost;
            else if (node.data.type === "activity") activities += cost;
            else if (node.data.type === "food") food += cost;
          }
        });

        return {
          total,
          hotels,
          activities,
          food,
        };
      },

      // Clear whiteboard and reset plan
      resetPlan: () => {
        set({
          tripPlan: null,
          nodes: [],
          edges: [],
          highlightedCardId: null,
          errorMessage: null,
        });
      }
    }),
    {
      name: "wanderflow-plan", // LocalStorage storage key
      partialize: (state) => ({
        tripPlan: state.tripPlan,
        nodes: state.nodes.map(n => ({
          id: n.id,
          type: n.type,
          position: n.position,
          data: {
            id: n.data.id,
            title: n.data.title,
            type: n.data.type,
            description: n.data.description,
            cost: n.data.cost,
            time: n.data.time,
            location: n.data.location,
            tags: n.data.tags,
            image: n.data.image,
            text: n.data.text,
            color: n.data.color
          }
        })),
        edges: state.edges,
        theme: state.theme,
      }),
      // Rehydrate functions to bind event handlers back to loaded node data
      onRehydrateStorage: () => (state) => {
        if (!state) return;
        
        // Re-inject onUpdate & onDelete handlers into nodes
        state.nodes = state.nodes.map(node => ({
          ...node,
          dragHandle: node.type === "travelCard" ? ".drag-handle" : undefined,
          data: {
            ...node.data,
            onUpdate: (updatedData) => usePlannerStore.getState().updateNodeData(node.id, updatedData),
            onDelete: () => usePlannerStore.getState().deleteNode(node.id)
          }
        }));
      }
    }
  )
);
