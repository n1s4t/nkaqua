export const CATEGORIES: Record<string, string[]> = {
  Fish: ["Community Fish", "Betta", "Cichlids", "Others"],
  Plant: ["Low Tech", "Mid Tech", "High Tech"],
  Food: ["Live food", "Others"],
  Accessories: ["Others"],
  Others: ["Others"],
};

export const CATEGORY_SLUGS: Record<string, string> = {
  Fish: "fish",
  Plant: "plant",
  Food: "food",
  Accessories: "accessories",
  Others: "others",
};

export const SUBCATEGORY_SLUGS: Record<string, string> = {
  "Community Fish": "community-fish",
  Betta: "betta",
  Cichlids: "cichlids",
  "Low Tech": "low-tech",
  "Mid Tech": "mid-tech",
  "High Tech": "high-tech",
  "Live food": "live-food",
  Others: "others",
};

// Display names are separate from the existing catalog values and URL slugs.
export const CATEGORY_LABELS: Record<string, string> = {
  Fish: "Live Fish",
  Plant: "Aquatic Plants",
  Food: "Fish Food",
  Accessories: "Aquarium Supplies",
  Others: "Other Products",
};

export function categoryLabel(value: string) {
  return CATEGORY_LABELS[value] ?? value;
}

export function subcategoryLabel(value: string) {
  const names: Record<string, string> = {
    "Low Tech": "Low-tech Plants",
    "Mid Tech": "Medium-tech Plants",
    "High Tech": "High-tech Plants",
    "Live food": "Live Food",
    "Others": "Other",
  };
  return names[value] ?? value;
}

export function subcategorySlug(value: string) {
  return SUBCATEGORY_SLUGS[value] ?? value.toLowerCase().replace(/\s+/g, "-");
}
