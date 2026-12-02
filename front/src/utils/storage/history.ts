const KEY = "transaction-history";
export const MAX_HISTORY = 20;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const loadHistory = (): string[] => {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    if (!Array.isArray(saved)) return [];
    return saved
      .filter((uuid): uuid is string => typeof uuid === "string")
      .filter((uuid) => UUID.test(uuid))
      .slice(0, MAX_HISTORY);
  } catch {
    return [];
  }
};

export const saveHistory = (history: string[]): boolean => {
  try {
    localStorage.setItem(KEY, JSON.stringify(history));
    return true;
  } catch {
    return false;
  }
};
