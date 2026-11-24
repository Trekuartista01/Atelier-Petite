"use client";

import Link from "next/link";
import { sq } from "@/content/sq";
import { routes } from "@/lib/routes";
import { Drawer } from "@/components/ui/Drawer";
import { MeasureTips, SizeGuideTable } from "./SizeGuideTable";

interface SizeGuideDrawerProps {
  open: boolean;
  onClose: () => void;
  /** Size to highlight in the table (the one currently selected). */
  highlight?: string;
}

export function SizeGuideDrawer({ open, onClose, highlight }: SizeGuideDrawerProps) {
  return (
    <Drawer open={open} onClose={onClose} title={sq.sizeGuideTable.title} side="right" className="sm:max-w-lg">
      <p className="text-[0.9375rem] leading-relaxed text-brand-mauve">{sq.sizeGuideTable.intro}</p>
      <div className="mt-6">
        <SizeGuideTable highlight={highlight} />
      </div>
      <div className="mt-10">
        <MeasureTips />
      </div>
      <Link href={routes.sizeGuide} className="label link-underline mt-10 inline-block text-[0.6875rem] font-semibold" onNavigate={onClose}>
        {sq.sizeGuideTable.viewFullGuide}
      </Link>
    </Drawer>
  );
}
