import React, { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Compass, DollarSign, Clock, MapPin, ZoomIn } from "lucide-react";
import { usePlannerStore } from "../store/plannerStore";

// Dynamic leaflet marker icon creator utilizing Tailwind classes
const createLeafletDivIcon = (type, isHighlighted, title) => {
  let color = "bg-violet-500";
  let border = "border-violet-300";
  let text = "A"; // Default for Activity

  if (type === "hotel") {
    color = "bg-emerald-500";
    border = "border-emerald-300";
    text = "H";
  } else if (type === "food") {
    color = "bg-rose-500";
    border = "border-rose-300";
    text = "F";
  }

  const highlightClass = isHighlighted 
    ? "scale-125 ring-4 ring-violet-500/50 shadow-violet-500/40 z-[999]" 
    : "hover:scale-115";

  const pulseClass = isHighlighted 
    ? `<span class="absolute inline-flex h-full w-full rounded-full bg-violet-400 opacity-75 animate-ping"></span>` 
    : "";

  return L.divIcon({
    className: "custom-marker-container",
    html: `
      <div class="relative flex items-center justify-center w-8 h-8">
        ${pulseClass}
        <div class="relative w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs text-white border-2 border-white shadow-xl ${color} ${border} ${highlightClass} transition-all duration-300 select-none">
          ${text}
        </div>
      </div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -16]
  });
};

// Map controller component to smoothly pan/zoom to coordinates
function MapController({ focusCoords }) {
  const map = useMap();
  
  useEffect(() => {
    if (focusCoords && focusCoords.lat && focusCoords.lng) {
      map.setView([focusCoords.lat, focusCoords.lng], 14, {
        animate: true,
        duration: 1.5
      });
    }
  }, [focusCoords, map]);

  return null;
}

export default function MapWidget() {
  const { nodes, edges, tripPlan, highlightedCardId, setHighlightedCardId } = usePlannerStore();
  const [mapCenter, setMapCenter] = useState([48.8566, 2.3522]); // Paris default
  const [focusCoords, setFocusCoords] = useState(null);

  // Extract travel card nodes that have coordinates
  const mapNodes = nodes.filter(
    (node) =>
      node.type === "travelCard" &&
      node.data?.location?.lat &&
      node.data?.location?.lng
  );

  // Set initial map center when tripPlan changes
  useEffect(() => {
    if (tripPlan && tripPlan.itinerary && tripPlan.itinerary.length > 0) {
      // Find the first item with lat/lng
      for (const day of tripPlan.itinerary) {
        const itemWithCoords = day.items.find(item => item.location?.lat && item.location?.lng);
        if (itemWithCoords) {
          const coords = [itemWithCoords.location.lat, itemWithCoords.location.lng];
          setMapCenter(coords);
          setFocusCoords({ lat: coords[0], lng: coords[1] });
          break;
        }
      }
    }
  }, [tripPlan]);

  // Adjust center when a card is highlighted
  useEffect(() => {
    if (highlightedCardId) {
      const activeNode = nodes.find((n) => n.id === highlightedCardId);
      if (activeNode && activeNode.data?.location?.lat) {
        setFocusCoords({
          lat: activeNode.data.location.lat,
          lng: activeNode.data.location.lng
        });
      }
    }
  }, [highlightedCardId, nodes]);

  // Extract polyline route paths
  // We draw a line for each edge connecting two travel cards
  const routeLines = [];
  edges.forEach((edge) => {
    const sourceNode = nodes.find((n) => n.id === edge.source);
    const targetNode = nodes.find((n) => n.id === edge.target);

    if (
      sourceNode &&
      targetNode &&
      sourceNode.type === "travelCard" &&
      targetNode.type === "travelCard" &&
      sourceNode.data?.location?.lat &&
      targetNode.data?.location?.lat
    ) {
      routeLines.push([
        [sourceNode.data.location.lat, sourceNode.data.location.lng],
        [targetNode.data.location.lat, targetNode.data.location.lng]
      ]);
    }
  });

  return (
    <div className="w-full h-full relative overflow-hidden rounded-xl border border-slate-800/80 bg-slate-900 shadow-inner">
      {/* Map Header Overlay */}
      <div className="absolute top-3 left-3 z-[1000] bg-slate-950/85 backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-800 text-[11px] font-semibold text-slate-300 flex items-center gap-1.5 shadow-md">
        <MapPin className="w-3.5 h-3.5 text-violet-400" />
        <span>
          {tripPlan ? `${tripPlan.destination} Map` : "Interactive Map"}
        </span>
        {mapNodes.length > 0 && (
          <span className="bg-violet-600/30 text-violet-300 px-1.5 py-0.2 rounded-full text-[9px]">
            {mapNodes.length} active spots
          </span>
        )}
      </div>

      <MapContainer
        center={mapCenter}
        zoom={13}
        zoomControl={true}
        className="w-full h-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />

        {/* Dynamic Map Markers */}
        {mapNodes.map((node) => {
          const isHighlighted = highlightedCardId === node.id;
          const { location, title, type, description, cost, time } = node.data;
          
          return (
            <Marker
              key={node.id}
              position={[location.lat, location.lng]}
              icon={createLeafletDivIcon(type, isHighlighted, title)}
              eventHandlers={{
                mouseover: () => setHighlightedCardId(node.id),
                mouseout: () => setHighlightedCardId(null),
                click: () => {
                  setHighlightedCardId(node.id);
                  setFocusCoords({ lat: location.lat, lng: location.lng });
                }
              }}
            >
              <Popup>
                <div className="p-1 min-w-48 text-slate-200">
                  <span className={`inline-block px-1.5 py-0.5 rounded text-[9px] uppercase font-bold tracking-wider mb-1.5 ${
                    type === 'hotel' ? 'bg-emerald-500/20 text-emerald-400' : type === 'food' ? 'bg-rose-500/20 text-rose-400' : 'bg-violet-500/20 text-violet-400'
                  }`}>
                    {type}
                  </span>
                  <h4 className="font-semibold text-xs text-white leading-tight mb-1">{title}</h4>
                  <p className="text-[10px] text-slate-400 mb-2 leading-relaxed">{description}</p>
                  
                  <div className="flex items-center justify-between text-[10px] text-slate-300 pt-1.5 border-t border-slate-800">
                    {time && <span className="flex items-center gap-0.5"><Clock className="w-2.5 h-2.5" />{time.split(' ')[0]}</span>}
                    <span className="flex items-center text-emerald-400 font-bold"><DollarSign className="w-2.5 h-2.5" />{cost}</span>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}

        {/* Polylines for Active Edges on Whiteboard */}
        {routeLines.map((line, idx) => (
          <Polyline
            key={idx}
            positions={line}
            color="#8b5cf6"
            weight={3}
            dashArray="8, 8"
            opacity={0.8}
          />
        ))}

        {/* Map Center Panner */}
        <MapController focusCoords={focusCoords} />
      </MapContainer>

      {/* Floating Instructions/Status when map is empty */}
      {mapNodes.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-950/40 backdrop-blur-[1px] pointer-events-none z-[1000] p-4 text-center">
          <div className="glass-panel p-4 rounded-xl border border-slate-800 max-w-xs shadow-xl">
            <Compass className="w-8 h-8 text-slate-500 mx-auto mb-2 animate-spin-slow" />
            <h5 className="font-bold text-xs text-slate-300">Map Visualizer Offline</h5>
            <p className="text-[10px] text-slate-400 mt-1">
              Add travel cards with coordinate metadata to the whiteboard canvas to activate markers and route lines.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
