// Client helper: call("createPost", { title, content }) -> Promise<result>
export async function call<T = any>(fn: string, body: unknown = {}): Promise<T> {
  const res = await fetch(`/api/call/${fn}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body ?? {}),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error ?? `Request failed: ${res.status}`);
  return data as T;
}
