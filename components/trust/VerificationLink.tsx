import Link from "next/link";

export function VerificationLink({
  href,
  label,
  onDark = false,
}: {
  href: string;
  label: string;
  onDark?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`inline-flex min-h-[44px] items-center text-sm font-medium underline decoration-led-line underline-offset-4 transition-colors ${
        onDark
          ? "text-[#7AC9A6] hover:text-led-ivory"
          : "text-led-forest hover:text-led-capital"
      }`}
    >
      {label}
      <span aria-hidden="true" className="ml-1.5">
        {"->"}
      </span>
    </Link>
  );
}
