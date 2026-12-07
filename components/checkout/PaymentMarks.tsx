import { PiMoneyLight } from "react-icons/pi";
import { SiApplepay, SiMastercard, SiVisa } from "react-icons/si";
import { sq } from "@/content/sq";

/** Monochrome card marks (inherit `currentColor`), sized by the caller. */
export function CardMarks({ className = "h-5 w-auto" }: { className?: string }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <SiVisa className={className} aria-hidden />
      <span className="sr-only">{sq.payment.brands.visa}</span>
      <SiMastercard className={className} aria-hidden />
      <span className="sr-only">{sq.payment.brands.mastercard}</span>
    </span>
  );
}

/**
 * Accepted payments, as quiet marks + text (footer). Card marks only while card payments are on,
 * Apple Pay only when it is enabled too.
 */
export function AcceptedPayments({ card, applePay, className = "" }: { card: boolean; applePay: boolean; className?: string }) {
  const item = "inline-flex items-center gap-2";
  return (
    <ul aria-label={sq.footer.paymentsLabel} className={`flex flex-wrap items-center gap-x-5 gap-y-2 ${className}`}>
      {card && (
        <>
          <li className={item}>
            <SiVisa className="h-7 w-auto" aria-hidden />
            <span className="sr-only">{sq.payment.brands.visa}</span>
          </li>
          <li className={item}>
            <SiMastercard className="h-6 w-auto" aria-hidden />
            <span className="sr-only">{sq.payment.brands.mastercard}</span>
          </li>
        </>
      )}
      {card && applePay && (
        <li className={item}>
          <SiApplepay className="h-8 w-auto" aria-hidden />
          <span className="sr-only">{sq.payment.methods.apple_pay}</span>
        </li>
      )}
      <li className={item}>
        <PiMoneyLight className="h-5 w-5" aria-hidden />
        <span>{sq.payment.methods.para_ne_dore}</span>
      </li>
    </ul>
  );
}
