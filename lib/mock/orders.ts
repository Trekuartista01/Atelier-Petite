import type { Order } from "@/types/shop";
import { mockSettings } from "./settings";

const FEE = mockSettings.shippingFee;

const address = {
  fullName: "Arta Krasniqi",
  phone: "+383 44 123 456",
  city: "Prishtinë",
  street: "Rr. Agim Ramadani, nr. 12, hyrja 2, kati 3",
  postalCode: "10000",
};

/*
 * Three demo orders showing that fulfilment and payment are tracked separately:
 *  - AP-10231: delivered, cash on delivery, paid on receipt.
 *  - AP-10257: shipped, cash on delivery, NOT paid yet (paid to the courier on delivery).
 *  - AP-10262: card, paid online, being prepared.
 */
export const mockOrders: Order[] = [
  {
    id: "ord-1",
    orderNumber: "AP-10231",
    userId: "user-1",
    status: "e_dorezuar",
    statusHistory: [
      { status: "e_re", at: "2025-11-03T18:42:00Z" },
      { status: "ne_pergatitje", at: "2025-11-04T09:10:00Z" },
      { status: "e_derguar", at: "2025-11-04T15:30:00Z" },
      { status: "e_dorezuar", at: "2025-11-06T11:05:00Z" },
    ],
    paymentMethod: "para_ne_dore",
    paymentStatus: "e_paguar",
    paidAt: "2025-11-06T11:05:00Z",
    trackingNumber: "EXP-4471209",
    items: [
      {
        id: "oi-1",
        orderId: "ord-1",
        productId: "prod-01",
        variantId: "ftw01-04y",
        productName: "Fustan tweed me fjongo kadifeje",
        productSlug: "fustan-tweed-me-fjongo-kadifeje",
        sizeLabel: "4 vjeç",
        image: "/images/model-red-tweed.jpg",
        unitPrice: 6490,
        quantity: 1,
      },
      {
        id: "oi-2",
        orderId: "ord-1",
        productId: "prod-11",
        variantId: "bpj11-04y",
        productName: "Bluzë pambuku me jakë volan",
        productSlug: "bluze-pambuku-me-jake-volan",
        sizeLabel: "4 vjeç",
        image: "/placeholder/product-4.jpg",
        unitPrice: 2290,
        quantity: 1,
      },
    ],
    subtotal: 8780,
    shippingFee: FEE,
    total: 8780 + FEE,
    country: "XK",
    shippingAddress: address,
    contactEmail: "arta.krasniqi@example.com",
    contactPhone: "+383 44 123 456",
    createdAt: "2025-11-03T18:42:00Z",
  },
  {
    id: "ord-2",
    orderNumber: "AP-10257",
    userId: "user-1",
    status: "e_derguar",
    statusHistory: [
      { status: "e_re", at: "2025-11-19T20:05:00Z" },
      { status: "ne_pergatitje", at: "2025-11-20T10:00:00Z" },
      { status: "e_derguar", at: "2025-11-21T14:20:00Z" },
    ],
    paymentMethod: "para_ne_dore",
    paymentStatus: "ne_pritje",
    trackingNumber: "EXP-4473388",
    items: [
      {
        id: "oi-3",
        orderId: "ord-2",
        productId: "prod-06",
        variantId: "ftb06-06y",
        productName: "Fund tyli me volane, bordo",
        productSlug: "fund-tyli-me-volane-bordo",
        sizeLabel: "6 vjeç",
        image: "/placeholder/product-3.jpg",
        unitPrice: 3490,
        quantity: 1,
      },
    ],
    subtotal: 3490,
    shippingFee: FEE,
    total: 3490 + FEE,
    country: "XK",
    shippingAddress: {
      fullName: "Arta Krasniqi",
      phone: "+383 44 123 456",
      city: "Prizren",
      street: "Rr. Shën Flori, nr. 4",
      postalCode: "20000",
      notes: "Te shtëpia e prindërve, telefononi para dërgesës.",
    },
    contactEmail: "arta.krasniqi@example.com",
    contactPhone: "+383 44 123 456",
    createdAt: "2025-11-19T20:05:00Z",
  },
  {
    id: "ord-3",
    orderNumber: "AP-10262",
    userId: "user-1",
    status: "ne_pergatitje",
    statusHistory: [
      { status: "e_re", at: "2025-11-22T09:15:00Z" },
      { status: "ne_pergatitje", at: "2025-11-22T13:40:00Z" },
    ],
    paymentMethod: "kartele",
    paymentStatus: "e_paguar",
    paidAt: "2025-11-22T09:15:00Z",
    items: [
      {
        id: "oi-4",
        orderId: "ord-3",
        productId: "prod-14",
        variantId: "kbk14-03y",
        productName: "Komplet bluzë kareto me fund tyli",
        productSlug: "komplet-bluze-kareto-me-fund-tyli",
        sizeLabel: "3 vjeç",
        image: "/images/model-plaid-tutu.jpg",
        unitPrice: 7490,
        quantity: 1,
      },
    ],
    subtotal: 7490,
    shippingFee: FEE,
    total: 7490 + FEE,
    country: "XK",
    shippingAddress: address,
    contactEmail: "arta.krasniqi@example.com",
    contactPhone: "+383 44 123 456",
    createdAt: "2025-11-22T09:15:00Z",
  },
];
