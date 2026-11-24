import type { Banner } from "@/types/shop";

export const mockBanners: Banner[] = [
  {
    id: "ban-1",
    placement: "home_hero",
    title: "L’élégance",
    titleAccent: "en miniature",
    body: "Veshje të zgjedhura me kujdes për momentet më të bukura të fëmijëve tuaj.",
    ctaLabel: "Zbulo koleksionin",
    ctaHref: "/koleksionet/the-winter-edit",
    image: "/images/hero-banner.jpg",
    imageAlt: "Vajzë me fustan tweed të kuq me fjongo kadifeje, e ulur në një kolltuk të bardhë",
    isActive: true,
    sortOrder: 1,
  },
  {
    id: "ban-2",
    placement: "home_feature",
    eyebrow: "Koleksion i veçantë",
    title: "The Winter",
    titleAccent: "Edit",
    body: "Tweed, tyl dhe kadife në nuancat e dimrit — modele për festat, të zgjedhura një nga një.",
    ctaLabel: "Zbulo koleksionin",
    ctaHref: "/koleksionet/the-winter-edit",
    image: "/images/detail-red-tweed.jpg",
    imageAlt: "Detaje tweed, tyl dhe kadife nga koleksioni i dimrit",
    isActive: true,
    sortOrder: 2,
  },
];
