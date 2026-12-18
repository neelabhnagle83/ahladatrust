export interface DayMealPlan {
  lunch: string[];
  dinner: string[];
}

export interface WeekdayTemplate {
  weekdayIndex: number; // 1 = Mon .. 6 = Sat, 0 = Sun
  lunch: string[];
  dinner: string[];
}

/**
 * Default rotating weekday meal plan templates for elders' daily Lunch & Dinner.
 * Any specific calendar date (YYYY-MM-DD) edited or imported overrides this template.
 */
export const DEFAULT_WEEKDAY_MEAL_TEMPLATES: Record<number, DayMealPlan> = {
  1: {
    lunch: ['Lemon Rice', 'Sambar', 'Cabbage Poriyal', 'Papad', 'Curd'],
    dinner: ['Phulka', 'Aloo Gobi', 'Moong Dal', 'Cucumber Salad'],
  },
  2: {
    lunch: ['Vegetable Pulao', 'Chana Masala', 'Boondi Raita', 'Carrot Salad'],
    dinner: ['Jowar Roti', 'Bhindi Masala', 'Toor Dal', 'Tomato Chutney'],
  },
  3: {
    lunch: ['Tamarind Rice', 'Avial', 'Beans Poriyal', 'Spiced Buttermilk'],
    dinner: ['Methi Thepla', 'Dum Aloo', 'Masoor Dal', 'Mango Pickle'],
  },
  4: {
    lunch: ['Jeera Rice', 'Rajma Masala', 'Onion Salad', 'Roasted Papad'],
    dinner: ['Bajra Roti', 'Baingan Bharta', 'Kadhi', 'Kachumber Salad'],
  },
  5: {
    lunch: ['Vegetable Biryani', 'Mirchi Salan', 'Mint Raita', 'Green Salad'],
    dinner: ['Idli', 'Vegetable Kurma', 'Coconut Chutney', 'Banana'],
  },
  6: {
    lunch: [
      'Chicken Curry or Kadai Paneer',
      'Lemon Rice',
      'Sambar',
      'Curd',
      'Papad',
    ],
    dinner: [
      'Chicken Tikka or Paneer Curry',
      'Roti',
      'Dal',
      'Mixed Veg',
      'Pickle',
      'Curd',
    ],
  },
  0: {
    lunch: ['Fish Curry or Paneer Masala', 'Lemon Rice', 'Papad', 'Pickle', 'Curd'],
    dinner: [
      'Chicken Korma or Palak Paneer',
      'Roti',
      'Dal',
      'Mixed Veg',
      'Pickle',
      'Curd',
    ],
  },
};

export function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getMondayOfWeek(date: Date): Date {
  const result = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = result.getDay(); // 0 = Sun, 1 = Mon .. 6 = Sat
  const diffToMonday = day === 0 ? -6 : 1 - day;
  result.setDate(result.getDate() + diffToMonday);
  return result;
}

export function getWeekDates(anchorDate: Date): Date[] {
  const monday = getMondayOfWeek(anchorDate);
  const days: Date[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    days.push(d);
  }
  return days;
}

export function getMealPlanForDate(
  date: Date,
  overrides: Record<string, DayMealPlan>
): DayMealPlan {
  const iso = toIsoDate(date);
  if (overrides[iso]) {
    return overrides[iso];
  }
  const template = DEFAULT_WEEKDAY_MEAL_TEMPLATES[date.getDay()];
  return {
    lunch: [...template.lunch],
    dinner: [...template.dinner],
  };
}
