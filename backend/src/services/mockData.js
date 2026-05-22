// Custom Mock Data Generator for WanderFlow
// Automatically generates high-fidelity tailored plans when OpenAI is not available.

const DESTINATIONS = {
  paris: {
    lat: 48.8566,
    lng: 2.3522,
    hotels: [
      { name: "Hôtel Plaza Athénée", desc: "Palace hotel with elegant rooms, courtyard, and view of the Eiffel Tower.", costMult: 1.5, tags: ["Luxury", "Romantic"] },
      { name: "Les Jardins du Marais", desc: "Charming rooms surrounding a central courtyard in the heart of Le Marais.", costMult: 0.8, tags: ["Boutique", "Trendy"] },
      { name: "Generator Paris", desc: "Vibrant design hostel with a rooftop terrace overlooking Sacré-Cœur.", costMult: 0.3, tags: ["Budget", "Social"] }
    ],
    activities: [
      { name: "Eiffel Tower Summit Tour", desc: "Ascend to the highest accessible deck for stunning panoramic views.", costMult: 0.8, tags: ["Sightseeing", "Iconic"] },
      { name: "Louvre Museum Guided Walk", desc: "Skip-the-line tour exploring masterworks like Mona Lisa and Winged Victory.", costMult: 0.6, tags: ["Art", "History"] },
      { name: "Seine River Dinner Cruise", desc: "Enjoy a three-course French meal while sailing past illuminated monuments.", costMult: 1.1, tags: ["Romantic", "Dining"] },
      { name: "Palace of Versailles Day Trip", desc: "Explore the glittering Hall of Mirrors and magnificent Royal Gardens.", costMult: 0.9, tags: ["History", "Architecture"] },
      { name: "Montmartre Artist Crawl", desc: "Walk through winding streets, visit Sacré-Cœur, and see local portrait artists.", costMult: 0.2, tags: ["Art", "Local Culture"] }
    ],
    food: [
      { name: "Le Jules Verne", desc: "Fine dining restaurant inside the Eiffel Tower, curated by a Michelin chef.", costMult: 1.8, tags: ["Michelin", "Fine Dining"] },
      { name: "Angelina Paris", desc: "Famous Belle Époque tearoom renowned for its decadent hot chocolate and pastries.", costMult: 0.4, tags: ["Bakery", "Famous"] },
      { name: "L'As du Fallafel", desc: "Legendary counter-serve spot in Le Marais serving world-class falafel pitas.", costMult: 0.15, tags: ["Street Food", "Local Favorite"] }
    ]
  },
  tokyo: {
    lat: 35.6762,
    lng: 139.6503,
    hotels: [
      { name: "Park Hyatt Tokyo", desc: "Sleek luxury hotel high above Shinjuku, famous for its views and New York Bar.", costMult: 1.6, tags: ["Luxury", "Skyline Views"] },
      { name: "Hotel Gracery Shinjuku", desc: "Modern hotel featuring the iconic Godzilla head peering over the building.", costMult: 0.75, tags: ["Mid-Range", "Pop Culture"] },
      { name: "Nine Hours Capsule Hotel", desc: "Minimalist, futuristic sleeping capsules in the heart of Akihabara.", costMult: 0.25, tags: ["Budget", "Futuristic"] }
    ],
    activities: [
      { name: "teamLab Borderless Digital Art", desc: "Immerse yourself in three-dimensional projection-mapped digital artworks.", costMult: 0.5, tags: ["Digital Art", "Trendy"] },
      { name: "Shibuya Crossing & Hachiko Statue", desc: "Walk the world's busiest pedestrian intersection and explore the area.", costMult: 0.1, tags: ["Iconic", "Sightseeing"] },
      { name: "Senso-ji Temple in Asakusa", desc: "Tokyo's oldest and most iconic Buddhist temple, flanked by market stalls.", costMult: 0.2, tags: ["Culture", "History"] },
      { name: "Akihabara Anime & Gaming Tour", desc: "Explore retro arcade centers, maid cafes, and electronics megastores.", costMult: 0.35, tags: ["Gaming", "Pop Culture"] },
      { name: "Mount Fuji Day Tour", desc: "Travel to Lake Kawaguchiko and Fifth Station for breathtaking mountain sights.", costMult: 1.2, tags: ["Nature", "Day Trip"] }
    ],
    food: [
      { name: "Sukiyabashi Jiro Roppongi", desc: "Exquisite multi-course omakase sushi prepared by master chefs.", costMult: 2.0, tags: ["Michelin", "Sushi"] },
      { name: "Ichiran Ramen Shibuya", desc: "Famous tonkotsu ramen served in private individual dining booths.", costMult: 0.2, tags: ["Ramen", "Popular"] },
      { name: "Robot Restaurant Cabaret Dinner", desc: "An eccentric dinner show featuring giant neon robots and dancers.", costMult: 0.9, tags: ["Dinner Show", "Wacky"] }
    ]
  },
  newyork: {
    lat: 40.7128,
    lng: -74.0060,
    hotels: [
      { name: "The Plaza Hotel", desc: "Historic luxury hotel at Central Park South with world-renowned service.", costMult: 1.7, tags: ["Historic", "Luxury"] },
      { name: "Arlo NoMad", desc: "Micro-hotel with boutique design, glass walls, and a spectacular rooftop bar.", costMult: 0.8, tags: ["Boutique", "Rooftop"] },
      { name: "Freehand New York", desc: "Artistic hostel/hotel in Flatiron with chic shared spaces and lively bars.", costMult: 0.4, tags: ["Budget Friendly", "Artistic"] }
    ],
    activities: [
      { name: "Summit One Vanderbilt", desc: "Multi-sensory observatory with glass ledges and mirror rooms.", costMult: 0.6, tags: ["Views", "Modern"] },
      { name: "Metropolitan Museum of Art", desc: "Explore 5,000 years of global art in one of the world's largest museums.", costMult: 0.35, tags: ["Art", "Museum"] },
      { name: "Broadway Show Experience", desc: "Watch an award-winning musical in the heart of the Theatre District.", costMult: 1.3, tags: ["Entertainment", "Iconic"] },
      { name: "Statue of Liberty & Ellis Island", desc: "Ferry cruise to the iconic monuments of American freedom.", costMult: 0.4, tags: ["History", "Sightseeing"] },
      { name: "High Line & Chelsea Market Walk", desc: "Stroll along an elevated train track garden and taste local treats.", costMult: 0.15, tags: ["Park", "Food Crawl"] }
    ],
    food: [
      { name: "Per Se", desc: "Stunning French-American fine dining overlooking Central Park.", costMult: 2.2, tags: ["Michelin", "Fine Dining"] },
      { name: "Katz's Delicatessen", desc: "Historic Lower East Side diner famous for its legendary pastrami sandwiches.", costMult: 0.3, tags: ["Deli", "Historic"] },
      { name: "Joe's Pizza Greenwich Village", desc: "Classic New York slice shop, thin crust, beloved by locals and celebs.", costMult: 0.1, tags: ["Pizza", "Late Night"] }
    ]
  }
};

const GENERIC_DESTINATION = {
  lat: 37.7749,
  lng: -122.4194,
  hotels: [
    { name: "Grand Meridian Palace", desc: "Splendid grand hotel with fine spa amenities and premium concierge services.", costMult: 1.4, tags: ["Luxury", "Classic"] },
    { name: "EcoBoutique Suites", desc: "Chic design lodge focused on sustainability, local art, and smart comfort.", costMult: 0.8, tags: ["Boutique", "Sustainable"] },
    { name: "Nomad Loft Hostel", desc: "Urban co-working hostel with shared kitchens and regular local meetups.", costMult: 0.35, tags: ["Budget", "Social"] }
  ],
  activities: [
    { name: "Historic Center Discovery", desc: "Walk past classical architecture, key plazas, and landmark statues.", costMult: 0.25, tags: ["Sightseeing", "Culture"] },
    { name: "Art & Science Museum", desc: "Fascinating collections showcasing regional creators and modern tech exhibits.", costMult: 0.4, tags: ["Art", "Education"] },
    { name: "Panoramic Sunset Viewpoint", desc: "Take a scenic ride to the highest point in town for outstanding views.", costMult: 0.3, tags: ["Views", "Nature"] },
    { name: "Local Crafts Workshop", desc: "Learn traditional design techniques from certified master artisans.", costMult: 0.6, tags: ["Workshop", "Handmade"] },
    { name: "Adventure Outdoor Hike", desc: "Fabulous trail overlooking the coastal or mountain peaks nearby.", costMult: 0.2, tags: ["Hiking", "Nature"] }
  ],
  food: [
    { name: "The Alchemist Table", desc: "Avant-garde culinary project blending local gastronomy and modern science.", costMult: 1.6, tags: ["Fine Dining", "Gastronomy"] },
    { name: "Green Garden Café", desc: "Healthy brunch cafe offering craft coffees and organic local bowls.", costMult: 0.3, tags: ["Brunch", "Casual"] },
    { name: "Street Food Market", desc: "Bustling street market with dozens of stalls serving hot regional delights.", costMult: 0.15, tags: ["Street Food", "Local Eats"] }
  ]
};

// Returns a random float between min and max
function randomRange(min, max) {
  return Math.random() * (max - min) + min;
}

export function generateMockPlan(destination, days, budget, interests, travelType) {
  const normDest = destination.toLowerCase().replace(/[^a-z]/g, "");
  
  // Try to find matching predefined destination info, otherwise use generic data
  let details = GENERIC_DESTINATION;
  let targetLat = GENERIC_DESTINATION.lat;
  let targetLng = GENERIC_DESTINATION.lng;

  for (const [key, val] of Object.entries(DESTINATIONS)) {
    if (normDest.includes(key) || key.includes(normDest)) {
      details = val;
      targetLat = val.lat;
      targetLng = val.lng;
      break;
    }
  }

  // Calculate scales based on user budget
  // Standard budget is roughly $150 per person per day
  const dailyBudget = budget / days;
  let budgetTier = "moderate";
  let costScale = 1.0;

  if (dailyBudget < 100) {
    budgetTier = "budget";
    costScale = 0.55;
  } else if (dailyBudget > 300) {
    budgetTier = "luxury";
    costScale = 1.8;
  }

  const capitalizedDestination = destination.charAt(0).toUpperCase() + destination.slice(1);
  const tripSummary = `A magnificent ${days}-day ${travelType} adventure in ${capitalizedDestination} designed for the ultimate ${interests.split(',')[0] || 'sightseeing'} experience. This itinerary is custom-tailored for a ${budgetTier} budget, ensuring a perfect balance between unforgettable highlights and local secrets.`;

  const itinerary = [];
  let hotelIndex = 0;
  
  // Pick hotel based on budget tier
  if (budgetTier === "budget") hotelIndex = 2;
  else if (budgetTier === "luxury") hotelIndex = 0;
  else hotelIndex = 1;

  const baseHotel = details.hotels[hotelIndex];
  const hotelPrice = Math.round(150 * baseHotel.costMult * costScale);

  // Generate day-wise activities
  for (let d = 1; d <= days; d++) {
    const dayItems = [];
    
    // Add Hotel (Check-in/Stay)
    dayItems.push({
      id: `day-${d}-item-1`,
      title: `${baseHotel.name} (Stay)`,
      type: "hotel",
      description: baseHotel.desc,
      cost: hotelPrice,
      time: "08:00 AM - Check-out/stay standard",
      location: {
        lat: targetLat + randomRange(-0.008, 0.008),
        lng: targetLng + randomRange(-0.008, 0.008),
        name: baseHotel.name
      },
      tags: baseHotel.tags,
      image: `https://images.unsplash.com/photo-1566073771259-6a8506099945?w=500&auto=format&fit=crop&q=60`
    });

    // Pick activity based on day index
    const actData = details.activities[(d - 1) % details.activities.length];
    const actPrice = Math.round(50 * actData.costMult * costScale);
    dayItems.push({
      id: `day-${d}-item-2`,
      title: actData.name,
      type: "activity",
      description: actData.desc,
      cost: actPrice,
      time: "10:00 AM - 01:00 PM",
      location: {
        lat: targetLat + randomRange(-0.015, 0.015),
        lng: targetLng + randomRange(-0.015, 0.015),
        name: actData.name
      },
      tags: actData.tags,
      image: `https://images.unsplash.com/photo-1533105079780-92b9be482077?w=500&auto=format&fit=crop&q=60`
    });

    // Add Lunch or Cafe
    const foodData1 = details.food[(d * 2) % details.food.length];
    const foodPrice1 = Math.round(25 * foodData1.costMult * costScale);
    dayItems.push({
      id: `day-${d}-item-3`,
      title: foodData1.name,
      type: "food",
      description: foodData1.desc,
      cost: foodPrice1,
      time: "01:30 PM - 02:45 PM",
      location: {
        lat: targetLat + randomRange(-0.012, 0.012),
        lng: targetLng + randomRange(-0.012, 0.012),
        name: foodData1.name
      },
      tags: foodData1.tags,
      image: `https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=500&auto=format&fit=crop&q=60`
    });

    // Afternoon Activity
    const actData2 = details.activities[(d * 2) % details.activities.length];
    const actPrice2 = Math.round(35 * actData2.costMult * costScale);
    dayItems.push({
      id: `day-${d}-item-4`,
      title: actData2.name,
      type: "activity",
      description: actData2.desc,
      cost: actPrice2,
      time: "03:30 PM - 06:30 PM",
      location: {
        lat: targetLat + randomRange(-0.02, 0.02),
        lng: targetLng + randomRange(-0.02, 0.02),
        name: actData2.name
      },
      tags: actData2.tags,
      image: `https://images.unsplash.com/photo-1527631746610-bca00a040d60?w=500&auto=format&fit=crop&q=60`
    });

    // Dinner
    const foodData2 = details.food[(d * 2 + 1) % details.food.length];
    const foodPrice2 = Math.round(45 * foodData2.costMult * costScale);
    dayItems.push({
      id: `day-${d}-item-5`,
      title: foodData2.name,
      type: "food",
      description: foodData2.desc,
      cost: foodPrice2,
      time: "07:30 PM - 09:30 PM",
      location: {
        lat: targetLat + randomRange(-0.01, 0.01),
        lng: targetLng + randomRange(-0.01, 0.01),
        name: foodData2.name
      },
      tags: foodData2.tags,
      image: `https://images.unsplash.com/photo-1544025162-d76694265947?w=500&auto=format&fit=crop&q=60`
    });

    itinerary.push({
      day: d,
      title: `Day ${d}: Discovering ${capitalizedDestination}`,
      items: dayItems
    });
  }

  // Aggregate stats
  let totalCalculated = 0;
  let hCost = 0;
  let aCost = 0;
  let fCost = 0;
  let tCost = 0;

  itinerary.forEach(day => {
    day.items.forEach(item => {
      totalCalculated += item.cost;
      if (item.type === "hotel") hCost += item.cost;
      else if (item.type === "activity") aCost += item.cost;
      else if (item.type === "food") fCost += item.cost;
      else tCost += item.cost;
    });
  });

  // Add random transit costs
  tCost = Math.round(20 * days * costScale);
  totalCalculated += tCost;

  return {
    destination: capitalizedDestination,
    totalBudget: budget,
    daysCount: days,
    travelType: travelType,
    budgetCategory: budgetTier,
    summary: tripSummary,
    itinerary: itinerary,
    stats: {
      estimatedTotal: totalCalculated,
      hotelCost: hCost,
      activityCost: aCost,
      foodCost: fCost,
      transportCost: tCost
    }
  };
}
