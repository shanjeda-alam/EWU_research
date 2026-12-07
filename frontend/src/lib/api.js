const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "");

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export function isApiConfigured() {
  return Boolean(API_BASE_URL);
}

export async function apiRequest(path, { method = "GET", body, headers = {} } = {}) {
  if (!API_BASE_URL) {
    throw new ApiError("The backend URL is not configured.", 0);
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      credentials: "include",
      headers: {
        Accept: "application/json",
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
        ...headers,
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
  } catch (error) {
    if (error instanceof TypeError) {
      throw new ApiError("Cannot reach the EWU ResearchHub backend.", 0);
    }

    throw error;
  }

  let payload;
  try {
    payload = await response.json();
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new ApiError("The backend returned an invalid response.", response.status);
    }

    throw error;
  }

  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    throw new ApiError("The backend returned an invalid response.", response.status);
  }

  if (!response.ok) {
    throw new ApiError(
      typeof payload.message === "string"
        ? payload.message
        : "The request could not be completed.",
      response.status,
    );
  }

  return payload;
}

export function login(credentials) {
  return apiRequest("/auth/login.php", {
    method: "POST",
    body: credentials,
  });
}

export function registerStudent(registration) {
  return apiRequest("/auth/register.php", {
    method: "POST",
    body: registration,
  });
}

export function getFacultyProfile() {
  return apiRequest("/faculty/profile.php");
}

export function getFacultyDirectory() {
  return apiRequest("/faculty/directory.php");
}

export function getFacultyBySlug(slug) {
  return apiRequest(`/faculty/directory.php?slug=${encodeURIComponent(slug)}`);
}

export function getCurrentSession() {
  return apiRequest("/auth/session_check.php");
}

export function logout() {
  return apiRequest("/auth/logout.php", {
    method: "POST",
    body: {},
  });
}
