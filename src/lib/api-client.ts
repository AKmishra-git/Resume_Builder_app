import type { loginBody, registerBody } from "@/types/user.types";
import type { apiResponse } from "@/types/api.types";
import type { IResume } from "@/types/resume.types";

async function request<T = unknown>(
  path: string,
  options: RequestInit = {}
): Promise<apiResponse & { data?: T }> {
  const res = await fetch(path, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });

  // Backend always returns JSON (even on error paths) per the existing route handlers.
  const json = await res.json();
  return json as apiResponse & { data?: T };
}

export const authApi = {
  login: (body: loginBody) =>
    request<{ user: { _id: string; name: string; email: string } }>(
      "/api/auth/login",
      { method: "POST", body: JSON.stringify(body) }
    ),

  register: (body: registerBody) =>
    request<{ user: { _id: string; name: string; email: string } }>(
      "/api/auth/register",
      { method: "POST", body: JSON.stringify(body) }
    ),

  logout: () => request("/api/auth/logout", { method: "POST" }),

  me: () => request<{ user: { _id: string; name: string; email: string; mobile: string } }>(
    "/api/auth/me"
  ),
};

export const resumeApi = {
  create: () => request<{ resume?: IResume }>("/api/resume/create", { method: "POST" }),

  get: (resumeId: string) =>
    request<{ resume: IResume }>(`/api/resume/${resumeId}`),

  update: (resumeId: string, body: Partial<IResume>) =>
    request<{ updatedResume: IResume }>(`/api/resume/${resumeId}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),

  list: () => request<{ resumes: IResume[] }>("/api/resume"),

  remove: (resumeId: string) =>
    request(`/api/resume/${resumeId}`, { method: "DELETE" }),
};

export const userApi = {
  updateProfile: (body: { name?: string; email?: string; mobile?: string }) =>
    request<{ user: { _id: string; name: string; email: string; mobile: string } }>(
      "/api/user/profile",
      { method: "PATCH", body: JSON.stringify(body) }
    ),
};