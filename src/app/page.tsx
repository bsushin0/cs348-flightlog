import Link from "next/link";

const features = [
  {
    title: "Log every flight",
    body:
      "Piloted, boarded as a passenger, or spotted from the ground — one flight, one entry, no separate app per role.",
  },
  {
    title: "Track the aircraft you've seen",
    body:
      "Every airline, airport, and aircraft type you log builds out a personal reference database you can search and filter.",
  },
  {
    title: "See your flying life in numbers",
    body:
      "Total hours, distance flown, most-visited airports, and a breakdown by aircraft type — generated from your own log.",
  },
];

export default function Home() {
  return (
    <div className="flex flex-col flex-1 items-center font-sans">
      <main className="flex w-full max-w-3xl flex-1 flex-col items-center px-6 py-20 sm:items-start sm:px-16">
        <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-black/[.08] px-3 py-1 text-xs font-medium text-zinc-600 dark:border-white/[.145] dark:text-zinc-400">
          CS348 Database Project · Stage 2
        </span>

        <h1 className="max-w-lg text-4xl font-semibold leading-tight tracking-tight text-black dark:text-zinc-50 sm:text-5xl">
          AeroLog
        </h1>
        <p className="mt-3 max-w-md text-lg leading-8 text-zinc-600 dark:text-zinc-400">
          A universal flight log for anyone who flies — pilots, frequent
          flyers, and avgeeks alike. Track every flight you&apos;ve piloted,
          boarded, or spotted in one place.
        </p>

        <div className="mt-14 grid w-full gap-6 sm:grid-cols-3">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="rounded-xl border border-black/[.08] bg-white p-5 dark:border-white/[.145] dark:bg-zinc-950"
            >
              <h2 className="text-sm font-semibold text-black dark:text-zinc-50">
                {feature.title}
              </h2>
              <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                {feature.body}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap gap-3">
          <Link
            href="/flights"
            className="inline-flex items-center rounded-md bg-black px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-50 dark:text-black dark:hover:bg-zinc-200"
          >
            Open flight log
          </Link>
          <Link
            href="/report"
            className="inline-flex items-center rounded-md border border-black/[.12] px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:border-white/[.18] dark:text-zinc-300 dark:hover:bg-zinc-900"
          >
            View report
          </Link>
        </div>

        <footer className="mt-10 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-400 dark:text-zinc-600">
          <span>Sushin Bandha</span>
          <span aria-hidden>·</span>
          <span>Next.js + TypeScript + Tailwind</span>
          <span aria-hidden>·</span>
          <span>PostgreSQL</span>
        </footer>
      </main>
    </div>
  );
}
