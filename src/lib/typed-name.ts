import { useSyncExternalStore } from "react";

// The business name typed on the homepage. It stays in this browser tab, and other pictures on the page use it too.
let name = "";
const heard = new Set<() => void>();

export function setTypedName(value: string) {
  name = value;
  heard.forEach((tell) => tell());
}

export function useTypedName() {
  return useSyncExternalStore((tell) => (heard.add(tell), () => heard.delete(tell)), () => name, () => "");
}

export const tidy = (value: string) => value.replace(/\s+/g, " ").trim();
