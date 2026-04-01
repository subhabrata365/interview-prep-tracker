export async function api(path, init) {
  const res = await fetch(path, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(text || `Request failed (${res.status})`);
  }
  if (res.status === 204) return undefined;
  return await res.json();
}

export function listItems(params) {
  const sp = new URLSearchParams();
  if (params?.completed !== undefined && params.completed !== "all") {
    sp.set("completed", String(params.completed));
  }
  if (params?.q) sp.set("q", params.q);
  const qs = sp.toString();
  return api(`/api/items${qs ? `?${qs}` : ""}`);
}

export function createItem(payload) {
  return api("/api/items", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateItem(id, payload) {
  return api(`/api/items/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function toggleItem(id) {
  return api(`/api/items/${id}/toggle`, { method: "POST" });
}

export function deleteItem(id) {
  return api(`/api/items/${id}`, { method: "DELETE" });
}

