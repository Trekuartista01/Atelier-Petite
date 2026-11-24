import type { Address, UserProfile } from "@/types/shop";

export const mockUser: UserProfile = {
  id: "user-1",
  email: "arta.krasniqi@example.com",
  firstName: "Arta",
  lastName: "Krasniqi",
  phone: "+383 44 123 456",
  createdAt: "2025-06-02T10:15:00Z",
};

export const mockAddresses: Address[] = [
  {
    id: "addr-1",
    userId: "user-1",
    fullName: "Arta Krasniqi",
    phone: "+383 44 123 456",
    city: "Prishtinë",
    street: "Rr. Agim Ramadani, nr. 12, hyrja 2, kati 3",
    postalCode: "10000",
    isDefault: true,
  },
  {
    id: "addr-2",
    userId: "user-1",
    fullName: "Arta Krasniqi",
    phone: "+383 44 123 456",
    city: "Prizren",
    street: "Rr. Shën Flori, nr. 4",
    postalCode: "20000",
    notes: "Te shtëpia e prindërve, telefononi para dërgesës.",
    isDefault: false,
  },
];
