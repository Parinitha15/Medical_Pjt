// Exporter utility for downloading planned trips from WanderFlow

export function exportTripPlanText(tripPlan, activeNodes = []) {
  if (!tripPlan) return;

  let text = `======================================================\n`;
  text += `✈️ WANDERFLOW TRAVEL PLAN SUMMARY: ${tripPlan.destination.toUpperCase()}\n`;
  text += `======================================================\n\n`;
  text += `Destination: ${tripPlan.destination}\n`;
  text += `Travel Crew: ${tripPlan.travelType.toUpperCase()}\n`;
  text += `Trip Duration: ${tripPlan.daysCount} Days\n`;
  text += `Original Budget: $${tripPlan.totalBudget}\n`;
  text += `Itinerary Theme: ${tripPlan.summary}\n\n`;

  // Parse items placed on the Whiteboard canvas
  const whiteboardCards = activeNodes.filter(n => n.type === "travelCard");
  const stickyNotes = activeNodes.filter(n => n.type === "stickyNote");

  text += `======================================================\n`;
  text += `🗺️ CANVAS PLAN DETAIL (${whiteboardCards.length} spots pinned)\n`;
  text += `======================================================\n\n`;

  if (whiteboardCards.length === 0) {
    text += `No travel cards have been dragged onto the whiteboard canvas yet.\n\n`;
  } else {
    // Group by day
    const grouped = {};
    whiteboardCards.forEach(node => {
      const day = node.data?.day || 1;
      if (!grouped[day]) grouped[day] = [];
      grouped[day].push(node.data);
    });

    // Sort and output days
    Object.keys(grouped).sort((a, b) => a - b).forEach(day => {
      text += `--- DAY ${day} ---\n`;
      grouped[day].forEach((item, idx) => {
        text += `${idx + 1}. [${item.type.toUpperCase()}] ${item.title}\n`;
        if (item.time) text += `   Time: ${item.time}\n`;
        text += `   Cost: $${item.cost}\n`;
        text += `   Description: ${item.description}\n`;
        if (item.location?.name) text += `   Location: ${item.location.name} (${item.location.lat}, ${item.location.lng})\n`;
        text += `\n`;
      });
    });
  }

  // Include Sticky Notes
  if (stickyNotes.length > 0) {
    text += `======================================================\n`;
    text += `📝 CANVAS STICKY NOTES\n`;
    text += `======================================================\n\n`;
    stickyNotes.forEach((note, idx) => {
      text += `Note #${idx + 1} (${note.data?.color || 'Yellow'}):\n`;
      text += `"${note.data?.text || 'No text'}"\n\n`;
    });
  }

  // Include Expense Summary
  let totalCost = 0;
  let hotels = 0;
  let activities = 0;
  let food = 0;

  whiteboardCards.forEach(node => {
    const cost = parseFloat(node.data?.cost) || 0;
    totalCost += cost;
    if (node.data?.type === "hotel") hotels += cost;
    else if (node.data?.type === "activity") activities += cost;
    else if (node.data?.type === "food") food += cost;
  });

  text += `======================================================\n`;
  text += `📊 TOTAL EXPENSES SUMMARY\n`;
  text += `======================================================\n`;
  text += `Hotels Expense:     $${hotels}\n`;
  text += `Activities Expense:  $${activities}\n`;
  text += `Food Expense:        $${food}\n`;
  text += `------------------------------------------------------\n`;
  text += `Total Plan Cost:     $${totalCost} (vs Budget $${tripPlan.totalBudget})\n`;
  text += `Savings/Deficit:     $${tripPlan.totalBudget - totalCost}\n`;
  text += `======================================================\n`;

  // Download browser trigger
  const element = document.createElement("a");
  const file = new Blob([text], { type: "text/plain;charset=utf-8" });
  element.href = URL.createObjectURL(file);
  element.download = `wanderflow-${tripPlan.destination.toLowerCase().replace(/\s+/g, '-')}-plan.txt`;
  document.body.appendChild(element);
  element.click();
  document.body.removeChild(element);
}

export function exportTripPlanJSON(tripPlan, activeNodes = [], activeEdges = []) {
  const payload = {
    tripMetadata: tripPlan,
    canvasState: {
      nodes: activeNodes,
      edges: activeEdges
    },
    exportedAt: new Date().toISOString()
  };

  const element = document.createElement("a");
  const file = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  element.href = URL.createObjectURL(file);
  element.download = `wanderflow-${tripPlan.destination.toLowerCase().replace(/\s+/g, '-')}-plan.json`;
  document.body.appendChild(element);
  element.click();
  document.body.removeChild(element);
}
