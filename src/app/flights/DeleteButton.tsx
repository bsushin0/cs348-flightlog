"use client";

import { deleteFlightAction } from "./actions";

export default function DeleteButton({ flightId, label = "Delete" }: { flightId: number; label?: string }) {
  return (
    <form
      action={deleteFlightAction.bind(null, flightId)}
      onSubmit={(e) => {
        if (!confirm("Delete this flight? This can't be undone.")) e.preventDefault();
      }}
    >
      <button type="submit" className="text-sm text-red-600 hover:underline">
        {label}
      </button>
    </form>
  );
}
