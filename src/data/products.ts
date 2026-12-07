import { Product } from '../types/store';

export const HERO_IMAGE = '/src/assets/images/hero_skincare_editorial_1796637387283.jpg';

export const CATEGORIES = [
  'Shop All',
  'Face Care',
  'Body Care',
  'Serum',
  'Moisturizer',
] as const;

export const PRODUCTS: Product[] = [
  {
    id: 'luminous-c-serum',
    name: 'Luminous Rose & Vitamin C Serum',
    subtitle: 'Brightening 10% Ascorbyl Glucoside + Damask Rose',
    category: 'Serum',
    skinType: 'All Skin Types',
    image: '/src/assets/images/product_serum_amber_1796637388368.jpg',
    imageAlt: 'Amber glass dropper bottle of Luminous Rose and Vitamin C Serum on travertine stone',
    tag: 'Bestseller',
    description:
      'A weightless, fast-absorbing botanical serum formulated to visibly brighten uneven tone, soften fine dehydration lines, and shield skin from urban oxidative stress.',
    keyIngredients: ['10% Ascorbyl Glucoside', 'Damask Rose Hydrosol', 'Niacinamide 4%', 'Hyaluronic Acid'],
    howToUse: 'Press 3 to 4 drops onto clean, damp skin morning and evening before moisturizer.',
    variants: [
      { size: '30 ml', price: 1450 },
      { size: '50 ml', price: 2150 },
    ],
    featuredOrder: 1,
  },
  {
    id: 'ceramide-cloud-cream',
    name: 'Ceramide Cloud Barrier Moisturizer',
    subtitle: 'Deep 5-Ceramide + Squalane Recovery Cream',
    category: 'Moisturizer',
    skinType: 'Dry & Sensitive',
    image: '/src/assets/images/product_moisturizer_jar_1796637388679.jpg',
    imageAlt: 'Frosted glass jar of Ceramide Cloud Barrier Moisturizer with matte stone lid',
    tag: 'Barrier Care',
    description:
      'A whipped yet deeply restorative daily moisturizer that replenishes depleted skin lipids, calms visible redness, and seals in 48-hour hydration without heaviness.',
    keyIngredients: ['5-Ceramide Complex', 'Sugarcane Squalane', 'Centella Asiatica', 'Panthenol B5'],
    howToUse: 'Warm a pearl-sized amount between fingertips and smooth over face and neck.',
    variants: [
      { size: '50 ml', price: 1680 },
      { size: '100 ml', price: 2580 },
    ],
    featuredOrder: 2,
  },
  {
    id: 'smoked-sage-cleanser',
    name: 'Smoked Sage Amino Cleanser',
    subtitle: 'pH-Balanced Oat & Green Tea Gel Wash',
    category: 'Face Care',
    skinType: 'Oily & Combination',
    image: '/src/assets/images/product_face_cleanser_1796637388880.jpg',
    imageAlt: 'Smoked sage glass pump bottle of Amino Facial Cleanser on pale limestone',
    description:
      'A non-stripping botanical gel cleanser crafted with oat amino acids and soothing sage extract to lift daily sunscreen, sebum, and impurities while preserving barrier comfort.',
    keyIngredients: ['Oat Amino Surfactants', 'Wild Sage Extract', 'Green Tea Polyphenols', 'Glycerin'],
    howToUse: 'Massage 1 to 2 pumps onto wet skin for 30 seconds, then rinse thoroughly with lukewarm water.',
    variants: [
      { size: '150 ml', price: 980 },
      { size: '250 ml', price: 1480 },
    ],
    featuredOrder: 3,
  },
  {
    id: 'neroli-body-emulsion',
    name: 'Neroli & Shea Botanical Body Lotion',
    subtitle: 'Cold-Pressed Sweet Almond + Unrefined Shea',
    category: 'Body Care',
    skinType: 'Dry & Sensitive',
    image: '/src/assets/images/product_body_lotion_1796637389125.jpg',
    imageAlt: 'Matte ivory ceramic pump bottle of Neroli and Shea Body Lotion beside linen cloth',
    tag: 'Silky Finish',
    description:
      'An aromatic, fast-setting body emulsion blended with cold-pressed sweet almond oil, shea butter, and neroli blossom water for supple, satin-soft skin.',
    keyIngredients: ['Unrefined Shea Butter', 'Sweet Almond Oil', 'Bitter Orange Neroli', 'Vitamin E'],
    howToUse: 'Smooth generously onto damp skin immediately after bathing.',
    variants: [
      { size: '250 ml', price: 1350 },
      { size: '500 ml', price: 2250 },
    ],
    featuredOrder: 4,
  },
  {
    id: 'rosehip-night-elixir',
    name: 'Rosehip & Jojoba Botanical Facial Oil',
    subtitle: 'Cold-Pressed Overnight Renewal Elixir',
    category: 'Serum',
    skinType: 'Dry & Sensitive',
    image: '/src/assets/images/product_night_elixir_1796637389526.jpg',
    imageAlt: 'Dark olive glass dropper bottle of Rosehip and Jojoba Botanical Facial Oil on stone',
    description:
      'A rich yet breathable botanical oil blend rich in pro-vitamin A and omega fatty acids to restore overnight radiance and lock in active water-based serums.',
    keyIngredients: ['Organic Rosehip Seed Oil', 'Golden Jojoba', 'Bakuchiol 1%', 'Sea Buckthorn'],
    howToUse: 'Warm 2 to 3 drops in palms and press gently over moisturizer as the final evening step.',
    variants: [
      { size: '30 ml', price: 1850 },
      { size: '50 ml', price: 2650 },
    ],
    featuredOrder: 5,
  },
  {
    id: 'botanical-hydration-trio',
    name: 'Daily Botanical Hydration Trio',
    subtitle: 'Cleanser 100ml + Serum 30ml + Moisturizer 50ml',
    category: 'Face Care',
    skinType: 'All Skin Types',
    image: '/src/assets/images/hero_skincare_editorial_1796637387283.jpg',
    imageAlt: 'Three-piece Daily Botanical Hydration Trio arranged on a travertine stone plinth',
    tag: 'Value Set',
    description:
      'Our complete three-step morning and evening ritual uniting the Gentle Gel Cleanser, Botanical Serum, and Nourishing Moisturizer in one curated regimen.',
    keyIngredients: ['Damask Rose', 'Ceramide Complex', 'Algae Extract', 'Botanical Squalane'],
    howToUse: 'Cleanse gently, apply 3 drops of Botanical Serum to damp skin, and seal with Nourishing Moisturizer.',
    variants: [
      { size: '3-Piece Set', price: 3650 },
    ],
    featuredOrder: 6,
  },
];
