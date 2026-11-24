import { mockOrders } from "@/lib/mock/orders";
import { mockAddresses, mockUser } from "@/lib/mock/users";
import type { Address, Order, UserProfile } from "@/types/shop";

/*
 * Per-user reads. Deliberately NOT cached ("use cache"): in Milestone 2 these read
 * the Supabase session from cookies and must run per request.
 */

export async function getCurrentUser(): Promise<UserProfile | null> {
  return mockUser;
}

export async function getOrders(userId: string): Promise<Order[]> {
  return mockOrders
    .filter((o) => o.userId === userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getOrderById(userId: string, orderId: string): Promise<Order | null> {
  return mockOrders.find((o) => o.userId === userId && o.id === orderId) ?? null;
}

export async function getAddresses(userId: string): Promise<Address[]> {
  return mockAddresses.filter((a) => a.userId === userId);
}

/**
 * MILESTONE 1 ONLY: the demo account used by the mock login / dev toggle.
 * Milestone 2 removes this (Supabase Auth supplies the user and addresses).
 */
export async function getDemoAccount(): Promise<{ user: UserProfile; addresses: Address[] }> {
  return { user: mockUser, addresses: mockAddresses };
}
