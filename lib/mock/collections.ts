import type { Collection } from "@/types/shop";

// TODO(client): confirm collection names, copy and seasons.
export const mockCollections: Collection[] = [
  {
    id: "col-1",
    slug: "the-winter-edit",
    name: "The Winter",
    nameAccent: "Edit",
    eyebrow: "Koleksion i veçantë",
    description:
      "Tweed, tyl dhe kadife në nuancat e dimrit — modele për festat, të zgjedhura një nga një.",
    season: "Dimër 2025",
    coverImage: "/images/model-plaid-tutu.jpg",
    gallery: [
      { src: "/images/detail-black-tweed.jpg", alt: "Tweed bardhezi me kopsa perlash dhe tyl i zi" },
      { src: "/images/detail-blush-knit.jpg", alt: "Triko rozë me volan mbi tyl krem" },
      { src: "/images/detail-red-tweed.jpg", alt: "Tweed i kuq me fjongo kadifeje" },
      { src: "/images/detail-red-plaid.jpg", alt: "Xhaketë kareto me pompon kadifeje mbi fund tyli bordo" },
    ],
    isFeatured: true,
    sortOrder: 1,
  },
  {
    id: "col-2",
    slug: "raste-te-vecanta",
    name: "Raste të",
    nameAccent: "veçanta",
    eyebrow: "Veshje për ceremoni",
    description:
      "Fustane dhe komplete për pagëzime, dasma dhe festa familjare — elegancë e qetë për ditët që mbahen mend.",
    season: "Gjatë gjithë vitit",
    coverImage: "/images/detail-black-tweed.jpg",
    gallery: [{ src: "/images/model-red-tweed.jpg", alt: "Vajzë me fustan tweed të kuq me fjongo" }, { src: "/images/detail-black-tweed.jpg", alt: "Tweed bardhezi me kopsa perlash dhe tyl i zi" }],
    isFeatured: false,
    sortOrder: 2,
  },
  {
    id: "col-3",
    slug: "petite-collection",
    name: "Petite",
    nameAccent: "collection",
    eyebrow: "Për çdo ditë",
    description:
      "Pambuk i butë dhe triko delikate për ditët e zakonshme — rehati, thjeshtësi dhe detaje të vogla që bëjnë diferencën.",
    season: "Gjatë gjithë vitit",
    coverImage: "/images/model-blush-knit.jpg",
    gallery: [{ src: "/images/detail-blush-knit.jpg", alt: "Triko rozë me volan mbi tyl krem" }, { src: "/placeholder/product-2.jpg", alt: "Foto e produktit së shpejti" }],
    isFeatured: false,
    sortOrder: 3,
  },
];
