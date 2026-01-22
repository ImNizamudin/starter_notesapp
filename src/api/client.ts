const BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";

function showSessionExpiredAlert(): Promise<void> {
  return new Promise((resolve) => {
    const modal = document.createElement("div");
    modal.id = "session-expired-modal";
    modal.style.position = "fixed";
    modal.style.top = "0";
    modal.style.left = "0";
    modal.style.width = "100%";
    modal.style.height = "100%";
    modal.style.backgroundColor = "rgba(0, 0, 0, 0.7)";
    modal.style.display = "flex";
    modal.style.justifyContent = "center";
    modal.style.alignItems = "center";
    modal.style.zIndex = "9999";
    modal.style.fontFamily = "system-ui, -apple-system, sans-serif";

    modal.innerHTML = `
      <div style="background: #1f2937; padding: 24px; border-radius: 12px; text-align: center; max-width: 350px; width: 90%; border: 1px solid #374151;">
        <div style="margin-bottom: 16px;">
          <svg style="width: 48px; height: 48px; color: #f59e0b;" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
          </svg>
        </div>
        <h3 style="margin-bottom: 12px; color: #f9fafb; font-size: 18px; font-weight: 600;">Sesi Anda Berakhir</h3>
        <p style="margin-bottom: 20px; color: #d1d5db; font-size: 14px; line-height: 1.5;">Sesi Anda telah berakhir. Anda akan dialihkan ke halaman login.</p>
        <button id="session-expired-ok-btn" style="background: #3b82f6; color: white; border: none; padding: 10px 24px; border-radius: 6px; cursor: pointer; font-weight: 500; transition: background-color 0.2s;">
          Mengerti
        </button>
      </div>
    `;

    const style = document.createElement("style");
    style.textContent = `
      #session-expired-ok-btn:hover {
        background: #2563eb !important;
      }
      #session-expired-ok-btn:focus {
        outline: 2px solid #93c5fd;
        outline-offset: 2px;
      }
    `;
    document.head.appendChild(style);

    const button = modal.querySelector("#session-expired-ok-btn");
    const handleClick = () => {
      if (document.body.contains(modal)) {
        document.body.removeChild(modal);
      }
      if (document.head.contains(style)) {
        document.head.removeChild(style);
      }
      resolve();
    };

    button?.addEventListener("click", handleClick);

    // Blokir interaksi dengan background
    modal.addEventListener("click", (e) => {
      if (e.target === modal) {
        e.preventDefault();
        e.stopPropagation();
      }
    });

    document.body.appendChild(modal);

    setTimeout(() => {
      (button as HTMLButtonElement)?.focus();
    }, 100);

    setTimeout(() => {
      if (document.body.contains(modal)) {
        document.body.removeChild(modal);
      }
      if (document.head.contains(style)) {
        document.head.removeChild(style);
      }
      resolve();
    }, 15000);
  });
}

function logout() {
  localStorage.removeItem("ACCESS_TOKEN");
  localStorage.removeItem("REFRESH_TOKEN");
  localStorage.removeItem("USER");
  localStorage.removeItem("USER_EMAIL");

  if (window.location.pathname !== "/login") {
    window.location.href = "/login";
  }
}

type RequestMethod = "GET" | "POST" | "PUT" | "DELETE" | "PATCH";

async function parseResponse(res: Response) {
  const text = await res.text();
  if (!text) return null;
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    throw new Error(text || "Unknown response");
  }
  return json;
}

export async function apiClient(
  endpoint: string,
  method: RequestMethod = "GET",
  body?: any,
  extraHeaders: Record<string, string> = {},
  noteId?: string,
) {
  const url = `${BASE_URL}${endpoint}`;
  const accessToken = localStorage.getItem("ACCESS_TOKEN");
  const headers: Record<string, string> = {
    ...extraHeaders,
  };

  if (!(body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }
  if (accessToken) {
    headers["Authorization"] = `Bearer ${accessToken}`;
  }

  if (noteId) {
    headers["X-Note-ID"] = noteId;
  }

  const res = await fetch(url, {
    method,
    headers,
    body:
      body instanceof FormData ? body : body ? JSON.stringify(body) : undefined,
  });

  if (res.status === 401) {
    await showSessionExpiredAlert();
    logout();
    throw new Error("Unauthorized. Please log in again.");
  }

  const data = await parseResponse(res);

  if (!res.ok) {
    if (data?.meta.error_code === "ERR_USER_NOT_VERIFIED") {
      window.location.href =
        "https://notes.radarku.biz.id/verify-email/notification";

      if (accessToken) {
        try {
          await fetch(`${BASE_URL}/auths/verify_email/notification`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${accessToken}`,
            },
          });
        } catch (err) {
          console.error("Failed to send verification notification:", err);
        }
      }
    }

    const message =
      (data && (data.message || data.error || (data as any).reason)) ||
      res.statusText ||
      "API Error";
    throw { response: data || message };
  }
  return data.data;
}

export default apiClient;

export async function pdfClient(
  endpoint: string,
  filename: string,
  noteId?: string,
) {
  const url = `${BASE_URL}${endpoint}?filename=${encodeURIComponent(filename)}`;
  const accessToken = localStorage.getItem("ACCESS_TOKEN");

  const headers: Record<string, string> = {};

  if (accessToken) {
    headers["Authorization"] = `Bearer ${accessToken}`;
  }

  if (noteId) {
    headers["X-Note-ID"] = noteId;
  }

  const res = await fetch(url, {
    method: "GET",
    headers,
  });

  if (res.status === 401) {
    await showSessionExpiredAlert();
    logout();
    throw new Error("Unauthorized. Please log in again.");
  }

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`PDF export failed: ${errorText}`);
  }

  const blob = await res.blob();

  const downloadUrl = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = downloadUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.URL.revokeObjectURL(downloadUrl);

  return blob;
}

export async function apiClientWithPagination(
  endpoint: string,
  method: RequestMethod = "GET",
  body?: any,
  extraHeaders: Record<string, string> = {},
  noteId?: string,
) {
  const url = `${BASE_URL}${endpoint}`;
  const accessToken = localStorage.getItem("ACCESS_TOKEN");

  const headers: Record<string, string> = {
    ...extraHeaders,
  };

  if (!(body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }
  if (accessToken) {
    headers["Authorization"] = `Bearer ${accessToken}`;
  }

  if (noteId) {
    headers["X-Note-ID"] = noteId;
  }

  const res = await fetch(url, {
    method,
    headers,
    body:
      body instanceof FormData ? body : body ? JSON.stringify(body) : undefined,
  });

  if (res.status === 401) {
    await showSessionExpiredAlert();
    logout();
    throw new Error("Unauthorized. Please log in again.");
  }

  const data = await parseResponse(res);

  if (!res.ok) {
    if (data?.meta.error_code === "ERR_USER_NOT_VERIFIED") {
      window.location.href =
        "https://notes.radarku.biz.id/verify-email/notification";

      if (accessToken) {
        try {
          await fetch(`${BASE_URL}/auths/verify_email/notification`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${accessToken}`,
            },
          });
        } catch (err) {
          console.error("Failed to send verification notification:", err);
        }
      }
    }

    const message =
      (data && (data.message || data.error || (data as any).reason)) ||
      res.statusText ||
      "API Error";
    throw { response: data || message };
  }

  return data;
}
