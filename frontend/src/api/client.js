const API_BASE = "/api/v1";

async function requestJson(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      Accept: "application/json",
      ...options.headers,
    },
    ...options,
  });

  if (!response.ok) {
    let detail = `HTTP ${response.status}`;
    try {
      const errBody = await response.json();
      if (errBody?.detail) {
        detail = String(errBody.detail);
      }
    } catch {
      // Ignore non-JSON error bodies
    }
    const error = new Error(detail);
    error.status = response.status;
    throw error;
  }

  return response.json();
}

export const apiClient = {
  getHealth: () => requestJson("/health"),
  getSite: () => requestJson("/site"),
  getUpdates: () => requestJson("/updates"),
  getUpdateDetail: (slug) => requestJson(`/updates/${encodeURIComponent(slug)}`),
  getWidgets: () => requestJson("/widgets"),
  getStatusPing: () => requestJson("/widgets/status-ping"),
};
