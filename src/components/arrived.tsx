"use client";

import { useEffect } from "react";
import { forgetOrder } from "@/lib/kept-order";
import { rememberSource } from "@/lib/source";

// Notes which ad or link this visit came from, for the order (lib/source.ts).
export function Arrived() {
  useEffect(rememberSource, []);
  return null;
}

// On the thank-you page: a paid order is done with, so the next one starts afresh. Looking at an old order
// again leaves a new one alone.
export function OrderDone({ order }: { order: string }) {
  useEffect(() => {
    try {
      if (sessionStorage.getItem("order-paid") === order) return;
      sessionStorage.setItem("order-paid", order);
    } catch {}
    forgetOrder();
  }, [order]);
  return null;
}
