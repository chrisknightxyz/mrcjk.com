"use client";

import { useEffect } from "react";
import { emptyBasket } from "@/lib/kept-basket";

export function EmptyBasket({ order }: { order: string }) {
  useEffect(() => emptyBasket(order), [order]);
  return null;
}
