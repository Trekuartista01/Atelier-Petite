import type { AgeGroup, Product, SizeLabel, Variant } from "@/types/shop";

/* Helpers to keep the mock catalogue readable. */

const AGE_GROUP: Record<SizeLabel, AgeGroup> = {
  "2 vjeç": "2-4v",
  "3 vjeç": "2-4v",
  "4 vjeç": "2-4v",
  "5 vjeç": "5-7v",
  "6 vjeç": "5-7v",
  "7 vjeç": "5-7v",
  "8 vjeç": "8-10v",
  "9 vjeç": "8-10v",
  "10 vjeç": "8-10v",
};

/** "4 vjeç" → "04Y" */
const skuSize = (size: SizeLabel) => `${size.split(" ")[0].padStart(2, "0")}Y`;

function variants(code: string, sizes: [SizeLabel, number][]): Variant[] {
  return sizes.map(([sizeLabel, stock]) => ({
    id: `${code}-${skuSize(sizeLabel)}`.toLowerCase(),
    sizeLabel,
    ageGroup: AGE_GROUP[sizeLabel],
    stock,
    sku: `AP-${code}-${skuSize(sizeLabel)}`,
  }));
}

const P = (n: 1 | 2 | 3 | 4) => `/placeholder/product-${n}.jpg`;

const MAT_TWEED = "70% pambuk, 30% poliestër; astar 100% pambuk.";
const CARE_TWEED = "Pastrim kimik ose larje me dorë në 30°C. Mos e thani në tharëse.";
const MAT_KNIT = "60% pambuk, 40% akrilik.";
const CARE_KNIT = "Larje me dorë në 30°C, thajeni shtrirë. Mos e hekurosni direkt mbi aplikacionet.";
const MAT_COTTON = "100% pambuk organik.";
const CARE_COTTON = "Larje në makinë në 30°C, program delikat. Hekurosje në temperaturë të ulët.";
const MAT_TULLE = "100% poliamid; astar pambuk.";
const CARE_TULLE = "Larje me dorë në 30°C. Mos e hekurosni.";

// TODO(client): replace the whole mock catalogue with real products, prices, stock, materials and photos.
export const mockProducts: Product[] = [
  /* ---------------- Fustane ---------------- */
  {
    id: "prod-01",
    slug: "fustan-tweed-me-fjongo-kadifeje",
    name: "Fustan tweed me fjongo kadifeje",
    description:
      "Fustan pa mëngë në tweed të kuq me fije krem, i zbukuruar me fjongo kadifeje të qepura me dorë. Prerje A që lëviz lirshëm, ideal për festat e fundvitit.",
    material: MAT_TWEED,
    care: CARE_TWEED,
    price: 6490,
    category: "fustane",
    collections: ["the-winter-edit", "raste-te-vecanta"],
    images: ["/images/model-red-tweed.jpg", "/images/detail-red-tweed.jpg"],
    variants: variants("FTW01", [["2 vjeç", 4], ["3 vjeç", 6], ["4 vjeç", 2], ["6 vjeç", 5], ["8 vjeç", 0], ["10 vjeç", 3]]),
    isPublished: true,
    createdAt: "2025-11-12T09:00:00Z",
  },
  {
    id: "prod-02",
    slug: "fustan-tweed-i-zi-me-tyl",
    name: "Fustan tweed i zi me tyl",
    description:
      "Trup në tweed bardhezi me kopsa perlash dhe fund tyli të zi me volane. Një klasik i përjetshëm për ceremoni dhe mbrëmje festive.",
    material: MAT_TWEED,
    care: CARE_TWEED,
    price: 6990,
    category: "fustane",
    collections: ["the-winter-edit", "raste-te-vecanta"],
    images: ["/images/detail-black-tweed.jpg", P(1)],
    variants: variants("FTZ02", [["3 vjeç", 3], ["4 vjeç", 4], ["5 vjeç", 2], ["6 vjeç", 6], ["8 vjeç", 2], ["10 vjeç", 1]]),
    isPublished: true,
    createdAt: "2025-11-05T09:00:00Z",
  },
  {
    id: "prod-03",
    slug: "fustan-ceremonie-saten-roze",
    name: "Fustan ceremonie, saten rozë",
    description:
      "Fustan deri në gju në saten mat rozë pudër, me brez fjongo në bel dhe fund të plotë. I menduar për dasma, ditëlindje dhe festa familjare.",
    material: "100% poliestër saten; astar pambuk.",
    care: "Vetëm pastrim kimik.",
    price: 7990,
    category: "fustane",
    collections: ["raste-te-vecanta"],
    images: [P(2), P(3)],
    variants: variants("FCS03", [["4 vjeç", 2], ["5 vjeç", 3], ["6 vjeç", 4], ["7 vjeç", 2], ["8 vjeç", 4], ["10 vjeç", 2]]),
    isPublished: true,
    createdAt: "2025-09-30T09:00:00Z",
  },
  {
    id: "prod-04",
    slug: "fustan-kadifeje-me-jake-dantelle",
    name: "Fustan kadifeje me jakë dantelle",
    description:
      "Fustan me mëngë të gjata në kadife të butë, me jakë dantelle të bardhë. Ngrohtë dhe elegant për ditët e ftohta.",
    material: "95% poliestër, 5% elastan; jakë pambuk.",
    care: "Larje me dorë në 30°C.",
    price: 5990,
    category: "fustane",
    collections: [],
    images: [P(1), P(4)],
    variants: variants("FKD04", [["6 vjeç", 0], ["7 vjeç", 1], ["8 vjeç", 0], ["9 vjeç", 2], ["10 vjeç", 1]]),
    isPublished: true,
    createdAt: "2025-08-25T09:00:00Z",
  },
  {
    id: "prod-05",
    slug: "fustan-pambuku-me-lule-te-vogla",
    name: "Fustan pambuku me lule të vogla",
    description:
      "Fustan i lehtë pambuku me lule të vogla krem mbi sfond rozë pudër, me jakë të rrumbullakët dhe brez në bel. Për ditët e zakonshme dhe shëtitjet e fundjavës.",
    material: MAT_COTTON,
    care: CARE_COTTON,
    price: 4490,
    category: "fustane",
    collections: ["petite-collection"],
    images: [P(3), P(1)],
    variants: variants("FPL05", [["2 vjeç", 5], ["3 vjeç", 5], ["4 vjeç", 4], ["5 vjeç", 4], ["6 vjeç", 3], ["7 vjeç", 2]]),
    isPublished: true,
    createdAt: "2025-10-18T09:00:00Z",
  },

  /* ---------------- Funde ---------------- */
  {
    id: "prod-06",
    slug: "fund-tyli-me-volane-bordo",
    name: "Fund tyli me volane, bordo",
    description:
      "Fund i fryrë prej tyli të butë në ngjyrë bordo, me shumë shtresa dhe brez elastik të rehatshëm. Vishet me bluzën e preferuar.",
    material: MAT_TULLE,
    care: CARE_TULLE,
    price: 3490,
    category: "funde",
    collections: ["the-winter-edit"],
    images: [P(3), P(4)],
    variants: variants("FTB06", [["2 vjeç", 6], ["4 vjeç", 6], ["6 vjeç", 5], ["8 vjeç", 4], ["10 vjeç", 3]]),
    isPublished: true,
    createdAt: "2025-10-28T09:00:00Z",
  },
  {
    id: "prod-07",
    slug: "fund-tweed-me-pala",
    name: "Fund tweed me pala",
    description:
      "Fund i shkurtër me pala në tweed krem e rozë, me brez të gjerë dhe kopsa perlash anash. Rri bukur me bluzat me jakë volan.",
    material: MAT_TWEED,
    care: CARE_TWEED,
    price: 3990,
    salePrice: 3190,
    category: "funde",
    collections: ["the-winter-edit"],
    images: [P(1), P(2)],
    variants: variants("FTP07", [["3 vjeç", 2], ["4 vjeç", 3], ["5 vjeç", 3], ["6 vjeç", 2], ["8 vjeç", 1]]),
    isPublished: true,
    createdAt: "2025-10-20T09:00:00Z",
  },
  {
    id: "prod-08",
    slug: "fund-kadifeje-me-fjongo",
    name: "Fund kadifeje me fjongo",
    description:
      "Fund në kadife bordo me prerje A dhe fjongo të vogël në bel. Ngrohtë, i butë dhe i lehtë për t’u kombinuar.",
    material: "95% poliestër, 5% elastan.",
    care: "Larje me dorë në 30°C. Hekurosje nga ana e pasme.",
    price: 3290,
    category: "funde",
    collections: [],
    images: [P(4), P(3)],
    variants: variants("FKF08", [["5 vjeç", 3], ["6 vjeç", 4], ["7 vjeç", 4], ["8 vjeç", 3], ["9 vjeç", 2], ["10 vjeç", 2]]),
    isPublished: true,
    createdAt: "2025-09-15T09:00:00Z",
  },
  {
    id: "prod-09",
    slug: "fund-plise-krem",
    name: "Fund plisé, krem",
    description:
      "Fund plisé deri në gju në ngjyrë krem, me lëvizje të lehtë dhe brez elastik. Bazë elegante për çdo stinë.",
    material: "100% poliestër; astar pambuk.",
    care: "Larje me dorë në 30°C. Varni për t’u tharë që palat të mbeten.",
    price: 2990,
    category: "funde",
    collections: ["petite-collection"],
    images: [P(2), P(1)],
    variants: variants("FPK09", [["2 vjeç", 4], ["3 vjeç", 4], ["4 vjeç", 0], ["6 vjeç", 3], ["8 vjeç", 2]]),
    isPublished: true,
    createdAt: "2025-09-02T09:00:00Z",
  },

  /* ---------------- Bluza ---------------- */
  {
    id: "prod-10",
    slug: "bluze-triko-me-lule",
    name: "Bluzë triko me lule",
    description:
      "Bluzë e thurur në rozë pudër, me volane në kyçe dhe buzë, dhe kopsa në formë lulesh të punuara me grep. Kombinohet bukur me fundin prej tyli.",
    material: MAT_KNIT,
    care: CARE_KNIT,
    price: 4290,
    category: "bluza",
    collections: ["the-winter-edit"],
    images: ["/images/model-blush-knit.jpg", "/images/detail-blush-knit.jpg"],
    variants: variants("BTL10", [["2 vjeç", 3], ["3 vjeç", 5], ["4 vjeç", 5], ["6 vjeç", 1], ["8 vjeç", 4]]),
    isPublished: true,
    createdAt: "2025-11-10T09:00:00Z",
  },
  {
    id: "prod-11",
    slug: "bluze-pambuku-me-jake-volan",
    name: "Bluzë pambuku me jakë volan",
    description:
      "Bluzë e bardhë prej pambuku të lëmuar me jakë volan dhe kopsa perlash. Bazë e përsosur nën fustane pa mëngë.",
    material: MAT_COTTON,
    care: CARE_COTTON,
    price: 2990,
    salePrice: 2290,
    category: "bluza",
    collections: ["petite-collection"],
    images: [P(4), P(1)],
    variants: variants("BPJ11", [["2 vjeç", 5], ["3 vjeç", 5], ["4 vjeç", 5], ["5 vjeç", 5], ["6 vjeç", 5], ["7 vjeç", 4], ["8 vjeç", 5], ["9 vjeç", 3], ["10 vjeç", 5]]),
    isPublished: true,
    createdAt: "2025-09-12T09:00:00Z",
  },
  {
    id: "prod-12",
    slug: "bluze-saten-me-fjongo",
    name: "Bluzë saten me fjongo",
    description:
      "Bluzë me mëngë të fryra në saten krem, me fjongo të butë në qafë. Elegante me funde plisé ose tyl.",
    material: "100% poliestër saten.",
    care: "Larje me dorë në 30°C. Hekurosje në temperaturë të ulët.",
    price: 3790,
    category: "bluza",
    collections: ["raste-te-vecanta"],
    images: [P(2), P(4)],
    variants: variants("BSF12", [["4 vjeç", 2], ["5 vjeç", 3], ["6 vjeç", 3], ["7 vjeç", 2], ["8 vjeç", 2], ["10 vjeç", 1]]),
    isPublished: true,
    createdAt: "2025-10-08T09:00:00Z",
  },
  {
    id: "prod-13",
    slug: "bluze-triko-me-kopsa-perlash",
    name: "Bluzë triko me kopsa perlash",
    description:
      "Bluzë e thurur e butë në ngjyrë krem, me jakë të rrumbullakët dhe kopsa perlash përpara. Ngrohtësi e lehtë për ditët e vjeshtës.",
    material: MAT_KNIT,
    care: CARE_KNIT,
    price: 3990,
    category: "bluza",
    collections: [],
    images: [P(1), P(3)],
    variants: variants("BTK13", [["3 vjeç", 2], ["4 vjeç", 3], ["6 vjeç", 2], ["8 vjeç", 2], ["9 vjeç", 1], ["10 vjeç", 0]]),
    isPublished: true,
    createdAt: "2025-11-14T09:00:00Z",
  },

  /* ---------------- Komplete (curated skirt + top, sold as one product) ---------------- */
  {
    id: "prod-14",
    slug: "komplet-bluze-kareto-me-fund-tyli",
    name: "Komplet bluzë kareto me fund tyli",
    description:
      "Bluzë kareto krem e bordo me kopsa pompon kadifeje dhe jakë me volan, e shoqëruar me fund tyli me shumë shtresa. Komplet festiv për fotot e familjes.",
    material: "Bluza: 70% pambuk, 30% poliestër. Fundi: 100% poliamid; astar pambuk.",
    care: "Pastrim kimik ose larje me dorë në 30°C. Mos e hekurosni tylin.",
    price: 8990,
    salePrice: 7490,
    category: "komplete",
    collections: ["the-winter-edit", "raste-te-vecanta"],
    images: ["/images/model-plaid-tutu.jpg", "/images/detail-red-plaid.jpg"],
    variants: variants("KBK14", [["2 vjeç", 2], ["3 vjeç", 2], ["4 vjeç", 0], ["6 vjeç", 3], ["8 vjeç", 1]]),
    isPublished: true,
    createdAt: "2025-11-08T09:00:00Z",
  },
  {
    id: "prod-15",
    slug: "komplet-bluze-triko-dhe-fund-tyli-roze",
    name: "Komplet bluzë triko dhe fund tyli, rozë",
    description:
      "Bluza jonë triko me lule, e kombinuar me fund tyli krem. Një komplet i butë dhe romantik, i gatshëm për dhuratë.",
    material: "Bluza: 60% pambuk, 40% akrilik. Fundi: 100% poliamid; astar pambuk.",
    care: "Larje me dorë në 30°C, thajeni shtrirë.",
    price: 6990,
    category: "komplete",
    collections: ["the-winter-edit"],
    images: ["/images/detail-blush-knit.jpg", P(2)],
    variants: variants("KBT15", [["3 vjeç", 3], ["4 vjeç", 2], ["5 vjeç", 2], ["6 vjeç", 3], ["7 vjeç", 1]]),
    isPublished: true,
    createdAt: "2025-11-15T09:00:00Z",
  },
  {
    id: "prod-16",
    slug: "komplet-bluze-pambuku-dhe-fund-tweed",
    name: "Komplet bluzë pambuku dhe fund tweed",
    description:
      "Bluzë e bardhë pambuku me jakë volan dhe fund tweed me pala. Elegancë e qetë për shkollë, festa dhe vizita familjare.",
    material: "Bluza: 100% pambuk organik. Fundi: 70% pambuk, 30% poliestër.",
    care: "Bluza: larje në makinë në 30°C. Fundi: pastrim kimik ose larje me dorë.",
    price: 6490,
    category: "komplete",
    collections: ["petite-collection"],
    images: [P(4), P(2)],
    variants: variants("KBP16", [["5 vjeç", 2], ["6 vjeç", 3], ["7 vjeç", 3], ["8 vjeç", 2], ["9 vjeç", 2], ["10 vjeç", 1]]),
    isPublished: true,
    createdAt: "2025-10-02T09:00:00Z",
  },
];
