export async function postJson<T>(url: string, body: unknown): Promise<T> {
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(body),
  });

  const rawText = await response.text();
  const trimmed = rawText.trim();

  let parsed: unknown = null;
  if (trimmed) {
    const looksLikeHtml =
      trimmed.startsWith("<!") ||
      trimmed.toLowerCase().startsWith("<html");
    if (!looksLikeHtml) {
      try {
        parsed = JSON.parse(trimmed);
      } catch {
        parsed = null;
      }
    }
  }

  if (!response.ok) {
    const errMessage =
      parsed &&
      typeof parsed === "object" &&
      "error" in parsed &&
      typeof (parsed as { error?: unknown }).error === "string"
        ? (parsed as { error: string }).error
        : response.status === 413
        ? "Audio recording is too large. Try keeping recordings under 60 seconds."
        : response.status === 502 ||
          response.status === 503 ||
          response.status === 504
        ? "The speech coach service is temporarily busy. Please try again in a few seconds."
        : `Request failed (HTTP ${response.status}). Please try again.`;

    throw new Error(errMessage);
  }

  if (!parsed || typeof parsed !== "object") {
    throw new Error(
      "The speech API returned an unexpected page instead of data. Please refresh the app and try again."
    );
  }

  return parsed as T;
}
