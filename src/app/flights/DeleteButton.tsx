"use client";

import { deleteFlight } from "./actions";

export default function DeleteButton({ id, summary }: { id: number; summary: string }) {
  return (
    <form
      action={deleteFlight}
      onSubmit={(e) => {
        if (!confirm(`Delete this flight?\n${summary}`)) e.preventDefault();
      }}
    >
      <input type="hidden" name="flight_id" value={id} />
      <button type="submit" className="text-red-600 hover:underline dark:text-red-400">
        Delete
      </button>
    </form>
  );
}
