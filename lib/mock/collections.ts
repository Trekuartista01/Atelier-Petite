import type { Collection } from "@/types/shop";

// TODO(client): confirm collection names, copy and seasons.
export const mockCollections: Collection[] = [
  {
    id: "col-1",
    slug: "the-winter-edit",
    name: "Festive",
    nameAccent: "Collection",
    eyebrow: "Koleksion i veçantë",
    description:
      "Tweed, tyl dhe kadife në nuancat e dimrit — modele për festat, të zgjedhura një nga një.",
    season: "Dimër 2026",
    coverImage: "/images/xmas-tweed-closeup.jpg",
    gallery: [
      { src: "/images/winter-red-knit.jpg", alt: "Kardigan i kuq i thurur me kopsë të artë dhe fjongo kadifeje të zezë" },
      { src: "/images/winter-tweed-button.jpg", alt: "Tweed bardhezi me fije të arta dhe kopsë me perlë" },
      { src: "/images/winter-pink-knit.jpg", alt: "Triko rozë me kopsa perlash, fjongo krem dhe etiketën Atelier Petite" },
      { src: "/images/winter-red-houndstooth.jpg", alt: "Fustan tweed i kuq me fjongo kadifeje bordo" },
    ],
    isFeatured: true,
    sortOrder: 1,
  },
  {
    id: "col-3",
    slug: "petite-collection",
    name: "Basic Vintage",
    nameAccent: "Collection",
    eyebrow: "Për çdo ditë",
    description:
      "Pambuk i butë dhe triko delikate për ditët e zakonshme — rehati, thjeshtësi dhe detaje të vogla që bëjnë diferencën.",
    season: "Gjatë gjithë vitit",
    coverImage: "/images/everyday-pink-cardigan.jpg",
    gallery: [{ src: "/images/detail-blush-knit.jpg", alt: "Triko rozë me volan mbi tyl krem" }, { src: "/placeholder/product-2.jpg", alt: "Foto e produktit së shpejti" }],
    isFeatured: false,
    sortOrder: 3,
  },
];
