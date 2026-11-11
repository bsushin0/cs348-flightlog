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
    <div className="flex flex-col flex-1 items-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex w-full max-w-3xl flex-1 flex-col items-center px-6 py-24 sm:items-start sm:px-16">
        <h1 className="max-w-lg text-4xl font-semibold leading-tight tracking-tight text-black dark:text-zinc-50 sm:text-5xl">
          AeroLog
        </h1>
        <p className="mt-3 max-w-md text-lg leading-8 text-zinc-600 dark:text-zinc-400">
          A universal flight log for anyone who flies — pilots, frequent
          flyers, and avgeeks alike. Track every flight you&apos;ve piloted,
          boarded, or spotted in one place.
        </p>

        <div className="mt-8 flex gap-3">
          <Link
            href="/flights"
            className="rounded-lg bg-black px-4 py-2 text-sm font-medium text-white dark:bg-white dark:text-black"
          >
            Open flight log
          </Link>
          <Link
            href="/reports"
            className="rounded-lg border border-black/[.15] px-4 py-2 text-sm dark:border-white/[.2]"
          >
            View report
          </Link>
        </div>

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
      </main>
    </div>
  );
}
