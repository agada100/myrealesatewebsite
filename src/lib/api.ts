export async function getApiBase() {
  return (import.meta as any).env?.VITE_API_BASE || "http://localhost:4000";
}

export async function uploadFileToServer(file: File, headers: Record<string, string> = {}) {
  const API = await getApiBase();
  const fd = new FormData();
  fd.append("file", file, file.name);
  const resp = await fetch(`${API}/api/uploads/file`, {
    method: "POST",
    body: fd,
    headers: {
      ...headers,
    },
  });
  if (!resp.ok) throw new Error("upload_failed");
  return resp.json();
}

export async function postJson(path: string, body: any, headers: Record<string, string> = {}) {
  const API = await getApiBase();
  const resp = await fetch(`${API}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
    body: JSON.stringify(body),
  });
  if (!resp.ok) {
    const text = await resp.text();
    throw new Error(`post_failed:${resp.status}:${text}`);
  }
  return resp.json();
}
