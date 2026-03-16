export interface FoodEntry {
  id: string;
  timestamp: number;
  foods: string;
  notes: string;
  mood: number; // 1-5
  energy: number; // 1-5
}

export interface SymptomEntry {
  id: string;
  timestamp: number;
  symptom: string;
  severity: number; // 1-5
  notes: string;
}

export interface Correlation {
  food: string;
  symptom: string;
  occurrences: number;
  totalFoodEaten: number;
  confidence: number;
}

const FOOD_KEY = "tt_food_entries";
const SYMPTOM_KEY = "tt_symptom_entries";

export function getFoodEntries(): FoodEntry[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(FOOD_KEY) || "[]");
  } catch { return []; }
}

export function saveFoodEntry(entry: Omit<FoodEntry, "id">): FoodEntry {
  const entries = getFoodEntries();
  const newEntry = { ...entry, id: Date.now().toString() };
  entries.unshift(newEntry);
  localStorage.setItem(FOOD_KEY, JSON.stringify(entries));
  return newEntry;
}

export function getSymptomEntries(): SymptomEntry[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(SYMPTOM_KEY) || "[]");
  } catch { return []; }
}

export function saveSymptomEntry(entry: Omit<SymptomEntry, "id">): SymptomEntry {
  const entries = getSymptomEntries();
  const newEntry = { ...entry, id: Date.now().toString() };
  entries.unshift(newEntry);
  localStorage.setItem(SYMPTOM_KEY, JSON.stringify(entries));
  return newEntry;
}

export function computeCorrelations(
  foodEntries: FoodEntry[],
  symptomEntries: SymptomEntry[]
): Correlation[] {
  const WINDOW_MS = 8 * 60 * 60 * 1000; // 8 hours
  const MIN_WINDOW_MS = 30 * 60 * 1000; // 30 min

  const map: Record<string, { occurrences: number; foodCount: number }> = {};

  for (const food of foodEntries) {
    const foodWords = food.foods
      .toLowerCase()
      .split(/[\s,]+/)
      .filter((w) => w.length > 2);

    const nearbySymptoms = symptomEntries.filter(
      (s) =>
        s.timestamp > food.timestamp + MIN_WINDOW_MS &&
        s.timestamp < food.timestamp + WINDOW_MS
    );

    for (const word of foodWords) {
      const key_base = `${word}`;
      if (!map[key_base]) {
        // count total times this food word appeared
        const total = foodEntries.filter((f) =>
          f.foods.toLowerCase().includes(word)
        ).length;
        for (const s of nearbySymptoms) {
          const key = `${word}|||${s.symptom}`;
          if (!map[key]) map[key] = { occurrences: 0, foodCount: total };
          map[key].occurrences++;
        }
      }
    }
  }

  // rebuild properly
  const corrMap: Record<string, { occurrences: number; totalFoodEaten: number }> = {};
  for (const food of foodEntries) {
    const foodWords = food.foods
      .toLowerCase()
      .split(/[\s,]+/)
      .filter((w) => w.length > 2);
    const nearbySymptoms = symptomEntries.filter(
      (s) =>
        s.timestamp > food.timestamp + MIN_WINDOW_MS &&
        s.timestamp < food.timestamp + WINDOW_MS
    );
    for (const word of foodWords) {
      for (const s of nearbySymptoms) {
        const key = `${word}|||${s.symptom}`;
        if (!corrMap[key]) corrMap[key] = { occurrences: 0, totalFoodEaten: 0 };
        corrMap[key].occurrences++;
      }
    }
  }

  // count total food instances
  const foodCounts: Record<string, number> = {};
  for (const food of foodEntries) {
    const words = food.foods.toLowerCase().split(/[\s,]+/).filter((w) => w.length > 2);
    for (const w of words) {
      foodCounts[w] = (foodCounts[w] || 0) + 1;
    }
  }

  const results: Correlation[] = [];
  for (const [key, val] of Object.entries(corrMap)) {
    const [food, symptom] = key.split("|||");
    const total = foodCounts[food] || 1;
    const confidence = Math.round((val.occurrences / total) * 100);
    if (val.occurrences >= 2) {
      results.push({ food, symptom, occurrences: val.occurrences, totalFoodEaten: total, confidence });
    }
  }

  return results.sort((a, b) => b.confidence - a.confidence).slice(0, 20);
}

// Demo data
export const DEMO_FOOD_ENTRIES: FoodEntry[] = (() => {
  const now = Date.now();
  const day = 86400000;
  return [
    { id: "d1", timestamp: now - 13 * day + 8 * 3600000, foods: "Greek yogurt, granola, milk latte", notes: "Breakfast before work", mood: 4, energy: 4 },
    { id: "d2", timestamp: now - 13 * day + 13 * 3600000, foods: "Cheese sandwich, chips, diet coke", notes: "Lunch at desk", mood: 3, energy: 3 },
    { id: "d3", timestamp: now - 12 * day + 7 * 3600000, foods: "Oatmeal, banana, black coffee", notes: "Early start", mood: 4, energy: 5 },
    { id: "d4", timestamp: now - 12 * day + 12 * 3600000, foods: "Caesar salad, chicken, water", notes: "Good lunch", mood: 4, energy: 4 },
    { id: "d5", timestamp: now - 11 * day + 8 * 3600000, foods: "Dairy milk, cereal, orange juice", notes: "Quick breakfast", mood: 3, energy: 3 },
    { id: "d6", timestamp: now - 11 * day + 13 * 3600000, foods: "Pizza with extra cheese, garlic bread", notes: "Team lunch", mood: 3, energy: 2 },
    { id: "d7", timestamp: now - 10 * day + 7 * 3600000, foods: "Eggs, toast, black coffee, water", notes: "Good morning", mood: 5, energy: 5 },
    { id: "d8", timestamp: now - 10 * day + 12 * 3600000, foods: "Salmon salad, lemon water", notes: "Light lunch", mood: 5, energy: 5 },
    { id: "d9", timestamp: now - 9 * day + 8 * 3600000, foods: "Yogurt parfait, dairy milk, muffin", notes: "Cafe breakfast", mood: 3, energy: 3 },
    { id: "d10", timestamp: now - 9 * day + 19 * 3600000, foods: "Pasta with cream sauce, cheese, wine", notes: "Dinner out", mood: 3, energy: 2 },
    { id: "d11", timestamp: now - 8 * day + 7 * 3600000, foods: "Smoothie bowl, berries, almond milk", notes: "Healthy start", mood: 5, energy: 5 },
    { id: "d12", timestamp: now - 8 * day + 13 * 3600000, foods: "Sushi, miso soup, green tea", notes: "Japanese lunch", mood: 5, energy: 4 },
    { id: "d13", timestamp: now - 7 * day + 8 * 3600000, foods: "Sugary donut, milk coffee, pastry", notes: "Office treat", mood: 4, energy: 4 },
    { id: "d14", timestamp: now - 7 * day + 12 * 3600000, foods: "Burger, fries, diet coke", notes: "Lunch with team", mood: 3, energy: 2 },
    { id: "d15", timestamp: now - 6 * day + 7 * 3600000, foods: "Eggs scrambled, avocado, sparkling water", notes: "Weekend brunch", mood: 5, energy: 5 },
    { id: "d16", timestamp: now - 5 * day + 8 * 3600000, foods: "Cheese omelette, toast, milk latte", notes: "Slow morning", mood: 3, energy: 3 },
    { id: "d17", timestamp: now - 5 * day + 19 * 3600000, foods: "Ice cream, dairy milk, chocolate", notes: "Dessert night", mood: 3, energy: 3 },
    { id: "d18", timestamp: now - 4 * day + 7 * 3600000, foods: "Oatmeal, almond milk, banana, water", notes: "Clean breakfast", mood: 5, energy: 5 },
    { id: "d19", timestamp: now - 4 * day + 13 * 3600000, foods: "Quinoa bowl, roasted veggies, chicken", notes: "Meal prep", mood: 5, energy: 5 },
    { id: "d20", timestamp: now - 3 * day + 8 * 3600000, foods: "Sugar cereal, dairy milk, juice", notes: "Kids food", mood: 3, energy: 3 },
    { id: "d21", timestamp: now - 3 * day + 13 * 3600000, foods: "Cheese pizza, cookies, soda", notes: "Indulgent lunch", mood: 2, energy: 2 },
    { id: "d22", timestamp: now - 2 * day + 7 * 3600000, foods: "Protein smoothie, almond butter, banana", notes: "Gym day", mood: 5, energy: 5 },
    { id: "d23", timestamp: now - 2 * day + 13 * 3600000, foods: "Turkey wrap, sparkling water, apple", notes: "Balanced lunch", mood: 4, energy: 4 },
    { id: "d24", timestamp: now - 1 * day + 8 * 3600000, foods: "Dairy yogurt, honey, granola, coffee", notes: "Quick breakfast", mood: 3, energy: 3 },
    { id: "d25", timestamp: now - 1 * day + 19 * 3600000, foods: "Macaroni cheese, bread, milk", notes: "Kids dinner", mood: 3, energy: 2 },
  ];
})();

export const DEMO_SYMPTOM_ENTRIES: SymptomEntry[] = (() => {
  const now = Date.now();
  const day = 86400000;
  return [
    { id: "s1", timestamp: now - 13 * day + 13 * 3600000, symptom: "bloating", severity: 3, notes: "After lunch" },
    { id: "s2", timestamp: now - 11 * day + 15 * 3600000, symptom: "bloating", severity: 4, notes: "Really uncomfortable" },
    { id: "s3", timestamp: now - 11 * day + 17 * 3600000, symptom: "fatigue", severity: 3, notes: "Afternoon crash" },
    { id: "s4", timestamp: now - 9 * day + 14 * 3600000, symptom: "bloating", severity: 4, notes: "Moderate discomfort" },
    { id: "s5", timestamp: now - 9 * day + 22 * 3600000, symptom: "bloating", severity: 5, notes: "Worst one yet" },
    { id: "s6", timestamp: now - 9 * day + 23 * 3600000, symptom: "stomach pain", severity: 3, notes: "Cramping" },
    { id: "s7", timestamp: now - 7 * day + 13 * 3600000, symptom: "fatigue", severity: 4, notes: "Extreme energy crash" },
    { id: "s8", timestamp: now - 7 * day + 15 * 3600000, symptom: "brain fog", severity: 3, notes: "Couldn't focus" },
    { id: "s9", timestamp: now - 5 * day + 12 * 3600000, symptom: "bloating", severity: 3, notes: "Mild" },
    { id: "s10", timestamp: now - 5 * day + 22 * 3600000, symptom: "bloating", severity: 4, notes: "After ice cream" },
    { id: "s11", timestamp: now - 5 * day + 23 * 3600000, symptom: "headache", severity: 2, notes: "Dull headache" },
    { id: "s12", timestamp: now - 3 * day + 14 * 3600000, symptom: "fatigue", severity: 4, notes: "Big crash" },
    { id: "s13", timestamp: now - 3 * day + 15 * 3600000, symptom: "bloating", severity: 4, notes: "Uncomfortable" },
    { id: "s14", timestamp: now - 3 * day + 16 * 3600000, symptom: "brain fog", severity: 3, notes: "Couldn't think" },
    { id: "s15", timestamp: now - 1 * day + 12 * 3600000, symptom: "bloating", severity: 3, notes: "After yogurt" },
    { id: "s16", timestamp: now - 1 * day + 22 * 3600000, symptom: "bloating", severity: 4, notes: "After mac n cheese" },
    { id: "s17", timestamp: now - 1 * day + 23 * 3600000, symptom: "fatigue", severity: 3, notes: "Tired" },
  ];
})();
