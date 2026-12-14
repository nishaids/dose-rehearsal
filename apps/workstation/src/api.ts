export async function api<T = any>(
  url: string,
  method = "GET",
  data?: unknown,
): Promise<T> {
  const form = data instanceof FormData;
  const r = await fetch(url, {
    method,
    headers: {
      "x-dose-action": "local",
      ...(!form && data !== undefined
        ? { "Content-Type": "application/json" }
        : {}),
    },
    body: form ? data : data === undefined ? undefined : JSON.stringify(data),
  });
  const value = await r.json();
  if (!r.ok)
    throw Error(
      typeof value.detail === "string"
        ? value.detail
        : JSON.stringify(value.detail),
    );
  return value;
}
export const img = (n: string) => "/demo-media/" + n;
export const err = (e: unknown) => (e instanceof Error ? e.message : String(e));
export type Choice = "new" | "old" | "both" | "unsure" | "skip";
export type Answer = { choice: Choice; amount?: number; time?: string };
