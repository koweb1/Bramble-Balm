import type { Product } from "@/types/product";

// Concept content. All products, prices and ingredients are fictional.
// Prices are integer kobo (₦9,500 = 950000).
export const products: Product[] = [
  {
    id: "gentle-gel-cleanser",
    name: "Gentle Gel Cleanser",
    slug: "gentle-gel-cleanser",
    category: "Cleanse & Tone",
    shortDescription:
      "A soft, low-foam gel that lifts the day away and leaves skin feeling clean and comfortable.",
    longDescription:
      "Gentle Gel Cleanser turns into a light, silky lather with water and rinses away cleanly. Glycerin and oat extract keep the feel soft, so skin never feels tight afterwards. The pump bottle makes it easy to use with one hand, morning or night.",
    ingredients: [
      "Water",
      "Glycerin",
      "Coco-Glucoside",
      "Sodium Cocoyl Glycinate",
      "Oat (Avena Sativa) Kernel Extract",
      "Sodium Chloride",
      "Citric Acid",
      "Phenoxyethanol",
    ],
    directions:
      "Morning and night: massage onto damp skin, then rinse off with water.",
    size: "150 ml pump",
    price: 950000,
    stock: 40,
    images: {
      front: "/products/gentle-gel-cleanser/front.webp",
      angled: "/products/gentle-gel-cleanser/angled.webp",
      texture: "/products/gentle-gel-cleanser/texture.webp",
      alt: "Bramble & Balm Gentle Gel Cleanser in a 150 ml pump bottle",
    },
    model: null,
    active: true,
  },
  {
    id: "hydrating-toner",
    name: "Hydrating Toner",
    slug: "hydrating-toner",
    category: "Cleanse & Tone",
    shortDescription:
      "A light rose water toner that refreshes skin after cleansing.",
    longDescription:
      "Hydrating Toner is a weightless mist-like liquid made with rose water and panthenol. Use it right after cleansing to leave skin feeling fresh and ready for the next step. The tall, slim bottle sits neatly on any shelf.",
    ingredients: [
      "Water",
      "Rosa Damascena Flower Water",
      "Glycerin",
      "Panthenol",
      "Butylene Glycol",
      "Citric Acid",
      "Phenoxyethanol",
    ],
    directions:
      "After cleansing: smooth over face and neck with clean hands or a cotton pad.",
    size: "200 ml tall slim",
    price: 850000,
    stock: 40,
    images: {
      front: "/products/hydrating-toner/front.webp",
      angled: "/products/hydrating-toner/angled.webp",
      texture: "/products/hydrating-toner/texture.webp",
      alt: "Bramble & Balm Hydrating Toner in a tall slim 200 ml bottle",
    },
    model: null,
    active: true,
  },
  {
    id: "blackberry-dew-serum",
    name: "Blackberry Dew Serum",
    slug: "blackberry-dew-serum",
    category: "Serums & Oils",
    shortDescription:
      "Our hero serum: a silky blackberry-tinted dew with hyaluronic acid and niacinamide.",
    longDescription:
      "Blackberry Dew Serum is the heart of the Bramble & Balm line. A lightweight, silky texture made with blackberry extract, hyaluronic acid and niacinamide sinks in quickly and layers easily under moisturiser. It comes in a 30 ml glass bottle with a champagne-gold dropper cap.",
    ingredients: [
      "Water",
      "Glycerin",
      "Niacinamide",
      "Sodium Hyaluronate",
      "Rubus Fruticosus (Blackberry) Fruit Extract",
      "Panthenol",
      "Xanthan Gum",
      "Citric Acid",
      "Phenoxyethanol",
    ],
    directions: "Use 2–3 drops before moisturiser.",
    size: "30 ml glass dropper",
    price: 1800000,
    stock: 25,
    images: {
      front: "/products/blackberry-dew-serum/front.webp",
      angled: "/products/blackberry-dew-serum/angled.webp",
      texture: "/products/blackberry-dew-serum/texture.webp",
      alt: "Bramble & Balm Blackberry Dew Serum in a 30 ml glass dropper bottle with a gold cap",
    },
    model: "/models/serum.glb",
    active: true,
  },
  {
    id: "glow-face-oil",
    name: "Glow Face Oil",
    slug: "glow-face-oil",
    category: "Serums & Oils",
    shortDescription:
      "A nourishing night oil with rosehip and squalane for a soft, glowing finish.",
    longDescription:
      "Glow Face Oil blends rosehip oil and squalane into a light, silky oil that melts into skin. Use it as the last step of your night routine for a soft, healthy-looking glow. The amber glass bottle and dropper keep each application simple.",
    ingredients: [
      "Rosa Canina Fruit Oil",
      "Squalane",
      "Caprylic/Capric Triglyceride",
      "Tocopherol",
    ],
    directions:
      "At night, after moisturiser: warm a few drops between your palms and press gently into skin.",
    size: "30 ml amber dropper",
    price: 1600000,
    stock: 40,
    images: {
      front: "/products/glow-face-oil/front.webp",
      angled: "/products/glow-face-oil/angled.webp",
      texture: "/products/glow-face-oil/texture.webp",
      alt: "Bramble & Balm Glow Face Oil in a 30 ml amber dropper bottle",
    },
    model: null,
    active: true,
  },
  {
    id: "daily-moisturiser",
    name: "Daily Moisturiser",
    slug: "daily-moisturiser",
    category: "Moisturise & Protect",
    shortDescription:
      "A cushiony cream with ceramides and shea butter for everyday comfort.",
    longDescription:
      "Daily Moisturiser is a rich but easy-to-spread cream made with ceramides and shea butter. It leaves skin feeling soft and comfortable through the day and settles well under sunscreen or oil. The airless pump keeps the formula clean and dispenses just the right amount.",
    ingredients: [
      "Water",
      "Glycerin",
      "Butyrospermum Parkii (Shea) Butter",
      "Caprylic/Capric Triglyceride",
      "Ceramide NP",
      "Cetearyl Alcohol",
      "Panthenol",
      "Xanthan Gum",
      "Phenoxyethanol",
    ],
    directions: "Morning and night: after serum, apply to face and neck.",
    size: "50 ml airless pump",
    price: 1400000,
    stock: 40,
    images: {
      front: "/products/daily-moisturiser/front.webp",
      angled: "/products/daily-moisturiser/angled.webp",
      texture: "/products/daily-moisturiser/texture.webp",
      alt: "Bramble & Balm Daily Moisturiser in a 50 ml airless pump bottle",
    },
    model: null,
    active: true,
  },
  {
    id: "daily-sunscreen",
    name: "Daily Sunscreen",
    slug: "daily-sunscreen",
    category: "Moisturise & Protect",
    shortDescription:
      "A light, easy-to-wear sunscreen for the last step of your morning routine.",
    longDescription:
      "Daily Sunscreen is designed as the final step of your morning routine, with a light texture made to sit comfortably under everyday life. This is a concept product, so no SPF rating is shown. The squeeze tube is easy to carry and easy to use.",
    ingredients: [
      "Water",
      "UV filters (concept formula)",
      "Glycerin",
      "Caprylic/Capric Triglyceride",
      "Tocopherol",
      "Phenoxyethanol",
    ],
    directions: "Morning: apply as the last step of your routine.",
    size: "60 ml squeeze",
    price: 1250000,
    stock: 40,
    images: {
      front: "/products/daily-sunscreen/front.webp",
      angled: "/products/daily-sunscreen/angled.webp",
      texture: "/products/daily-sunscreen/texture.webp",
      alt: "Bramble & Balm Daily Sunscreen in a 60 ml squeeze tube",
    },
    model: null,
    active: true,
  },
];
