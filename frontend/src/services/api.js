const API_BASE = import.meta.env.VITE_API_URL || "/api";

export async function generateDesign(input) {
  const response = await fetch(`${API_BASE}/design/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    const detail = body?.detail;
    throw new Error(
      Array.isArray(detail)
        ? detail.map((issue) => issue.msg).join(", ")
        : detail || `Design generation failed (${response.status})`,
    );
  }
  return response.json();
}
