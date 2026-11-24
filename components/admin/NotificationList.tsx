"use client";

import Link from "next/link";
import { PiChatCircleTextLight, PiListBulletsLight, PiWarningLight } from "react-icons/pi";
import { sq } from "@/content/sq";
import { useAdminStore } from "@/store/admin";
import type { AdminNotificationType } from "@/types/shop";

const t = sq.admin.notifications;
const ICONS: Record<AdminNotificationType, typeof PiListBulletsLight> = {
  porosi_e_re: PiListBulletsLight,
  vleresim_i_ri: PiChatCircleTextLight,
  stok_i_ulet: PiWarningLight,
};

const timeFmt = new Intl.DateTimeFormat("sq-AL", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

/** Notification feed (new orders, reviews to approve, low stock). Opening one marks it read. */
export function NotificationList({ limit, onNavigate }: { limit?: number; onNavigate?: () => void }) {
  const all = useAdminStore((s) => s.notifications);
  const markRead = useAdminStore((s) => s.markNotificationRead);
  const markAll = useAdminStore((s) => s.markAllNotificationsRead);
  const list = limit ? all.slice(0, limit) : all;
  const unread = all.some((n) => !n.read);

  return (
    <div>
      {unread && (
        <button type="button" onClick={markAll} className="label mb-3 text-[0.6875rem] text-brand-mauve underline-offset-4 hover:text-brand-burgundy hover:underline">
          {t.markAll}
        </button>
      )}
      {list.length === 0 ? (
        <p className="py-6 text-[0.875rem] text-brand-mauve">{t.empty}</p>
      ) : (
        <ul className="divide-y divide-brand-burgundy/10">
          {list.map((n) => {
            const Icon = ICONS[n.type];
            return (
              <li key={n.id}>
                <Link
                  href={n.href}
                  onClick={() => markRead(n.id)}
                  onNavigate={onNavigate}
                  className={`flex gap-3 px-2 py-3 transition-colors hover:bg-brand-blush/40 ${n.read ? "" : "bg-brand-blush/30"}`}
                >
                  <Icon className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-start justify-between gap-2">
                      <span className={`text-[0.875rem] ${n.read ? "" : "font-semibold"}`}>{n.title}</span>
                      {!n.read && (
                        <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand-burgundy">
                          <span className="sr-only">{t.unread}</span>
                        </span>
                      )}
                    </span>
                    <span className="mt-0.5 block text-[0.8125rem] text-brand-mauve">{n.body}</span>
                    <time dateTime={n.createdAt} className="mt-0.5 block text-[0.6875rem] text-brand-mauve">
                      {timeFmt.format(new Date(n.createdAt))}
                    </time>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
