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
    <div className="flex flex-col flex-1 items-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex w-full max-w-3xl flex-1 flex-col items-center px-6 py-24 sm:items-start sm:px-16">
        <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-black/[.08] px-3 py-1 text-xs font-medium text-zinc-600 dark:border-white/[.145] dark:text-zinc-400">
          CS348 Database Project · Stage 1 · Hello World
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

        <div className="mt-14 w-full rounded-xl border border-dashed border-black/[.12] p-5 text-sm text-zinc-500 dark:border-white/[.15] dark:text-zinc-500">
          Stage 1 checkpoint: framework installed, hello-world page running
          locally. Database schema (Flights, Airlines, Airports,
          AircraftTypes), the flight-entry CRUD page, and the filterable
          stats report land in Stage 2.
        </div>

        <footer className="mt-10 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-400 dark:text-zinc-600">
          <span>Sushin Bandha</span>
          <span aria-hidden>·</span>
          <span>Next.js + TypeScript + Tailwind</span>
          <span aria-hidden>·</span>
          <span>PostgreSQL (Neon) — coming in Stage 2</span>
        </footer>
      </main>
    </div>
  );
}
