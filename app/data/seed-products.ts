import type { SupabaseClient } from "@supabase/supabase-js";
export const SEED_PRODUCTS = [
  // Fish - Community Fish
  {
    name: "Neon Tetra",
    slug: "neon-tetra",
    price: 45,
    description: "Vibrant blue and red stripes. Peaceful schooling fish perfect for community tanks. Easy to care for and adds stunning color to any aquarium.",
    image_urls: ["https://placehold.co/600x600/00a9c9/ffffff?text=Neon+Tetra"],
    category: "Fish",
    subcategory: "Community Fish",
  },
  {
    name: "Harlequin Rasbora",
    slug: "harlequin-rasbora",
    price: 60,
    description: "Beautiful copper-orange body with a distinctive black triangle patch. Hardy and active swimmers that thrive in groups.",
    image_urls: ["https://placehold.co/600x600/008ca8/ffffff?text=Harlequin+Rasbora"],
    category: "Fish",
    subcategory: "Community Fish",
  },
  {
    name: "Corydoras Catfish",
    slug: "corydoras-catfish",
    price: 120,
    description: "Bottom-dwelling peaceful fish that keep your tank clean. Adorable little armored catfish perfect for community setups.",
    image_urls: ["https://placehold.co/600x600/127a8f/ffffff?text=Corydoras"],
    category: "Fish",
    subcategory: "Community Fish",
  },

  // Fish - Betta
  {
    name: "Halfmoon Betta (Red)",
    slug: "halfmoon-betta-red",
    price: 350,
    description: "Stunning halfmoon tail spread in deep crimson red. Each fin ray extends to 180 degrees. A living jewel for your aquarium.",
    image_urls: ["https://placehold.co/600x600/dc2626/ffffff?text=Halfmoon+Betta"],
    category: "Fish",
    subcategory: "Betta",
  },
  {
    name: "Crowntail Betta (Blue)",
    slug: "crowntail-betta-blue",
    price: 280,
    description: "Unique spiky fin rays that resemble a crown. Royal blue coloring with iridescent shimmer. Active and responsive fish.",
    image_urls: ["https://placehold.co/600x600/2563eb/ffffff?text=Crowntail+Betta"],
    category: "Fish",
    subcategory: "Betta",
  },
  {
    name: "Plakat Betta (Koi)",
    slug: "plakat-betta-koi",
    price: 420,
    description: "Short-finned and robust. Koi patterning with patches of red, white, and black. Active swimmers with big personality.",
    image_urls: ["https://placehold.co/600x600/ea580c/ffffff?text=Plakat+Betta"],
    category: "Fish",
    subcategory: "Betta",
  },

  // Fish - Cichlids
  {
    name: "Electric Yellow Cichlid",
    slug: "electric-yellow-cichlid",
    price: 180,
    description: "Bright lemon-yellow cichlid from Lake Malawi. Peaceful for a cichlid and easy to breed. Adds a pop of sunshine to your tank.",
    image_urls: ["https://placehold.co/600x600/facc15/333333?text=Electric+Yellow"],
    category: "Fish",
    subcategory: "Cichlids",
  },
  {
    name: "Red Zebra Cichlid",
    slug: "red-zebra-cichlid",
    price: 150,
    description: "Orange-red body with blue fin edges. Active and territorial mbuna species best kept in species-specific setups.",
    image_urls: ["https://placehold.co/600x600/f97316/ffffff?text=Red+Zebra"],
    category: "Fish",
    subcategory: "Cichlids",
  },

  // Fish - Others
  {
    name: "Zebra Danio",
    slug: "zebra-danio",
    price: 35,
    description: "Striped silver and blue torpedo-shaped fish. Extremely hardy, perfect for beginners. Active top-swimmers.",
    image_urls: ["https://placehold.co/600x600/94a3b8/ffffff?text=Zebra+Danio"],
    category: "Fish",
    subcategory: "Others",
  },

  // Plant - Low Tech
  {
    name: "Java Fern",
    slug: "java-fern",
    price: 120,
    description: "Iconic low-tech aquarium plant. Grows on wood and rocks without substrate. Thrives in low light with minimal maintenance.",
    image_urls: ["https://placehold.co/600x600/16a34a/ffffff?text=Java+Fern"],
    category: "Plant",
    subcategory: "Low Tech",
  },
  {
    name: "Anubias Nana",
    slug: "anubias-nana",
    price: 150,
    description: "Compact dark green leaves. One of the easiest aquarium plants. Attach to driftwood for an instant natural look.",
    image_urls: ["https://placehold.co/600x600/15803d/ffffff?text=Anubias+Nana"],
    category: "Plant",
    subcategory: "Low Tech",
  },
  {
    name: "Cryptocoryne Wendtii",
    slug: "cryptocoryne-wendtii",
    price: 180,
    description: "Beautiful bronze-green leaves that form a rosette. Adapts to any light. Perfect foreground to midground plant.",
    image_urls: ["https://placehold.co/600x600/3f6212/ffffff?text=Cryptocoryne"],
    category: "Plant",
    subcategory: "Low Tech",
  },

  // Plant - Mid Tech
  {
    name: "Vallisneria Spiralis",
    slug: "vallisneria-spiralis",
    price: 90,
    description: "Long ribbon-like leaves that sway in the current. Great background plant. Moderate light and nutrients needed.",
    image_urls: ["https://placehold.co/600x600/65a30d/ffffff?text=Vallisneria"],
    category: "Plant",
    subcategory: "Mid Tech",
  },
  {
    name: "Amazon Sword",
    slug: "amazon-sword",
    price: 250,
    description: "Large broad-leaf centerpiece plant. Creates a jungle feel. Needs root tabs and moderate light for best growth.",
    image_urls: ["https://placehold.co/600x600/22c55e/ffffff?text=Amazon+Sword"],
    category: "Plant",
    subcategory: "Mid Tech",
  },

  // Plant - High Tech
  {
    name: "Monte Carlo",
    slug: "monte-carlo",
    price: 350,
    description: "Premium carpeting plant that forms a lush green lawn. Requires CO2 injection and strong lighting for optimal growth.",
    image_urls: ["https://placehold.co/600x600/84cc16/333333?text=Monte+Carlo"],
    category: "Plant",
    subcategory: "High Tech",
  },
  {
    name: "Red Ludwigia",
    slug: "red-ludwigia",
    price: 200,
    description: "Stunning red-orange leaves under high light. Stem plant that creates a fiery contrast. Needs CO2 and strong lighting.",
    image_urls: ["https://placehold.co/600x600/dc2626/ffffff?text=Red+Ludwigia"],
    category: "Plant",
    subcategory: "High Tech",
  },

  // Food - Live food
  {
    name: "Live Brine Shrimp",
    slug: "live-brine-shrimp",
    price: 80,
    description: "Nutritious live food that triggers natural hunting instincts. Packed with protein and essential fatty acids.",
    image_urls: ["https://placehold.co/600x600/f59e0b/ffffff?text=Brine+Shrimp"],
    category: "Food",
    subcategory: "Live food",
  },
  {
    name: "Blackworm Culture",
    slug: "blackworm-culture",
    price: 150,
    description: "Premium live food for conditioning and breeding. High protein content. Fish absolutely love hunting these worms.",
    image_urls: ["https://placehold.co/600x600/7c3aed/ffffff?text=Blackworm"],
    category: "Food",
    subcategory: "Live food",
  },

  // Food - Others
  {
    name: "Premium Tropical Flakes",
    slug: "premium-tropical-flakes",
    price: 220,
    description: "Color-enhancing formula with spirulina and astaxanthin. Floating flakes for community fish. 50g pack.",
    image_urls: ["https://placehold.co/600x600/0d9488/ffffff?text=Premium+Flakes"],
    category: "Food",
    subcategory: "Others",
  },
  {
    name: "Betta Pellets (High Protein)",
    slug: "betta-pellets",
    price: 180,
    description: "Specially formulated for bettas with 40% protein. Floating pellets with added vitamins. 30g pack.",
    image_urls: ["https://placehold.co/600x600/c026d3/ffffff?text=Betta+Pellets"],
    category: "Food",
    subcategory: "Others",
  },

  // Accessories - Others
  {
    name: "Sponge Filter (Large)",
    slug: "sponge-filter-large",
    price: 350,
    description: "Air-driven biological filtration perfect for shrimp and fry. Safe, gentle flow with massive surface area for bacteria.",
    image_urls: ["https://placehold.co/600x600/475569/ffffff?text=Sponge+Filter"],
    category: "Accessories",
    subcategory: "Others",
  },
  {
    name: "Aquascaping Tool Set",
    slug: "aquascaping-tool-set",
    price: 850,
    description: "Stainless steel tweezers, scissors, and spatula. Essential for planting and maintaining aquascapes. Rust-resistant.",
    image_urls: ["https://placehold.co/600x600/64748b/ffffff?text=Tool+Set"],
    category: "Accessories",
    subcategory: "Others",
  },

  // Others - Others
  {
    name: "Indian Almond Leaves (10 pcs)",
    slug: "indian-almond-leaves",
    price: 130,
    description: "Natural tannins that lower pH and reduce stress. Perfect for bettas and shrimp. Creates blackwater conditions.",
    image_urls: ["https://placehold.co/600x600/92400e/ffffff?text=Almond+Leaves"],
    category: "Others",
    subcategory: "Others",
  },
  {
    name: "Water Test Kit (7-in-1)",
    slug: "water-test-kit",
    price: 650,
    description: "Complete test kit for pH, ammonia, nitrite, nitrate, and more. Essential for maintaining healthy water parameters.",
    image_urls: ["https://placehold.co/600x600/0891b2/ffffff?text=Test+Kit"],
    category: "Others",
    subcategory: "Others",
  },
];

export async function seedProducts(supabaseClient: SupabaseClient) {
  const { error } = await supabaseClient.from("products").insert(SEED_PRODUCTS);
  return { error };
}
