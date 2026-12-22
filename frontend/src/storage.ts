// API nie ma endpointu z listą linków, więc ostatnio skrócone trzymamy w przeglądarce.

export interface StoredLink {
  code: string;
  url: string;
  shortUrl: string;
  clicks: number;
}

const KEY = "short-url:history";
export const MAX_ITEMS = 20;

function isStoredLink(value: unknown): value is StoredLink {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.code === "string" &&
    typeof v.url === "string" &&
    typeof v.shortUrl === "string" &&
    typeof v.clicks === "number"
  );
}

export function loadHistory(storage: Storage = localStorage): StoredLink[] {
  try {
    const raw = storage.getItem(KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter(isStoredLink) : [];
  } catch {
    return []; // uszkodzony JSON albo zablokowany storage: zaczynamy od pustej historii
  }
}

export function saveHistory(items: StoredLink[], storage: Storage = localStorage): void {
  try {
    storage.setItem(KEY, JSON.stringify(items.slice(0, MAX_ITEMS)));
  } catch {
    // brak miejsca albo tryb prywatny: historia po prostu nie przetrwa przeładowania
  }
}

// Najnowszy na górze; ten sam kod nie występuje dwa razy.
export function addToHistory(items: StoredLink[], item: StoredLink): StoredLink[] {
  return [item, ...items.filter((i) => i.code !== item.code)].slice(0, MAX_ITEMS);
}

// Dopasowanie po kodzie, nie po pozycji: lista może się zmienić, zanim przyjdą statystyki.
// URL też bierzemy z API, bo cel linku można zmienić (PATCH /links/{code}).
export function applyStats(
  items: StoredLink[],
  stats: ReadonlyMap<string, Pick<StoredLink, "url" | "clicks">>,
): StoredLink[] {
  return items.map((item) => {
    const fresh = stats.get(item.code);
    return fresh ? { ...item, url: fresh.url, clicks: fresh.clicks } : item;
  });
}

// 1 klik; 2-4, 22-24... kliki (bez 12-14); reszta klików.
export function formatClicks(n: number): string {
  if (n === 1) return "1 klik";
  const few = n % 10 >= 2 && n % 10 <= 4 && !(n % 100 >= 12 && n % 100 <= 14);
  return `${n} ${few ? "kliki" : "klików"}`;
}
