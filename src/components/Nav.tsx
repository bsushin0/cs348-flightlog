import Link from "next/link";

export default function Nav() {
  return (
    <header className="border-b border-black/[.08] bg-white dark:border-white/[.145] dark:bg-zinc-950">
      <nav className="mx-auto flex w-full max-w-5xl items-center gap-6 px-6 py-4 text-sm">
        <Link href="/" className="font-semibold text-black dark:text-zinc-50">
          AeroLog
        </Link>
        <Link href="/flights" className="text-zinc-600 hover:text-black dark:text-zinc-400 dark:hover:text-zinc-50">
          Flights
        </Link>
        <Link href="/reports" className="text-zinc-600 hover:text-black dark:text-zinc-400 dark:hover:text-zinc-50">
          Report
        </Link>
      </nav>
    </header>
  );
}
