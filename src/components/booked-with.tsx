"use client";

import { tidy, useTypedName } from "@/lib/typed-name";

// "Booked", with the business name typed further up the page once there is one.
export function BookedWith() {
  const name = tidy(useTypedName());
  return <span className="block [overflow-wrap:anywhere]">{name ? `Booked with ${name}` : "Booked"}</span>;
}
