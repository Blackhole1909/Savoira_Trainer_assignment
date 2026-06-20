const API_URL = "http://localhost:8000";

async function handleResponse(response) {
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message = data?.detail || data?.message || response.statusText;
    throw new Error(message || "Request failed");
  }

  return data;
}

export async function requestMagicLink(email) {
  const response = await fetch(
    `${API_URL}/auth/magic-link/request`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        email
      })
    }
  );

  return handleResponse(response);
}
export async function refreshToken(refresh_token) {
  const response = await fetch(
    `${API_URL}/auth/refresh`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        refresh_token
      })
    }
  );

  return handleResponse(response);
}

export async function logout(refresh_token) {
  const response = await fetch(
    `${API_URL}/auth/logout`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        refresh_token
      })
    }
  );

  return handleResponse(response);
}

export async function verifyMagicLink(token) {
  const response = await fetch(
    `${API_URL}/auth/magic-link/verify`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        token
      })
    }
  );

  return handleResponse(response);
}