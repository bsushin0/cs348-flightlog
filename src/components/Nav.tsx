import Link from "next/link";

const links = [
  { href: "/", label: "Home" },
  { href: "/flights", label: "Flights" },
  { href: "/report", label: "Report" },
];

export default function Nav() {
  return (
    <header className="border-b border-black/[.08] bg-white dark:border-white/[.145] dark:bg-zinc-950">
      <nav className="mx-auto flex max-w-5xl items-center gap-6 px-6 py-3 text-sm">
        <Link href="/" className="font-semibold text-black dark:text-zinc-50">
          AeroLog
        </Link>
        {links.slice(1).map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className="text-zinc-600 hover:text-black dark:text-zinc-400 dark:hover:text-zinc-50"
          >
            {l.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
