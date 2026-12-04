import type {
  Candidate,
  CandidateInput,
  CandidatePatch,
  Note,
  PaginatedResponse,
} from "@/types/candidate";

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const PAGE_SIZE = 100;
const VALIDATION_FIELD_LABELS: Record<string, string> = {
  full_name: "Nombre completo",
  email: "Correo electrónico",
  phone: "Teléfono",
  position: "Puesto",
  experience_years: "Años de experiencia",
  linkedin_url: "LinkedIn",
  cv_url: "CV",
  status: "Estado",
  stage: "Etapa",
  content: "Nota",
};

export interface CandidateFilters {
  status?: Candidate["status"];
  stage?: Candidate["stage"];
  search?: string;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const getApiErrorMessage = (body: string): string | undefined => {
  if (!body.trim()) {
    return undefined;
  }

  let parsedBody: unknown;
  try {
    parsedBody = JSON.parse(body);
  } catch {
    return body;
  }

  if (typeof parsedBody !== "object" || parsedBody === null) {
    return undefined;
  }

  if ("detail" in parsedBody) {
    const detail = parsedBody.detail;
    if (typeof detail === "string") {
      return detail;
    }
    if (Array.isArray(detail)) {
      const messages = detail.flatMap((item: unknown) =>
        typeof item === "object" &&
        item !== null &&
        "msg" in item &&
        typeof item.msg === "string"
          ? [item.msg]
          : [],
      );
      return messages.length > 0 ? messages.join(" ") : undefined;
    }
  }

  if ("message" in parsedBody && typeof parsedBody.message === "string") {
    return parsedBody.message;
  }

  return undefined;
};

const getValidationErrorMessage = (body: string): string | undefined => {
  let parsedBody: unknown;
  try {
    parsedBody = JSON.parse(body);
  } catch {
    return undefined;
  }

  if (!isRecord(parsedBody) || !Array.isArray(parsedBody.detail)) {
    return undefined;
  }

  const fieldMessages = parsedBody.detail.flatMap((entry: unknown) => {
    if (!isRecord(entry) || !Array.isArray(entry.loc)) {
      return [];
    }

    const fieldName = entry.loc
      .filter((part): part is string => typeof part === "string")
      .filter((part) => !["body", "query", "path"].includes(part))
      .at(-1);
    const fieldLabel = fieldName
      ? VALIDATION_FIELD_LABELS[fieldName]
      : undefined;
    if (!fieldLabel) {
      return [];
    }

    const apiMessage = typeof entry.msg === "string" ? entry.msg : "";
    if (/required|missing/i.test(apiMessage)) {
      return [`${fieldLabel}: es obligatorio.`];
    }
    if (fieldName === "email") {
      return [`${fieldLabel}: debe tener un formato válido.`];
    }
    return [`${fieldLabel}: revisa el valor introducido.`];
  });

  return fieldMessages.length > 0
    ? `Revisa los campos del formulario: ${[...new Set(fieldMessages)].join(" ")}`
    : undefined;
};

const getHttpErrorMessage = (
  status: number,
  apiMessage?: string,
): string => {
  if (status === 400) {
    return "Los datos enviados no son válidos.";
  }
  if (status === 404) {
    return "No se encontró la candidatura.";
  }
  if (status === 422) {
    return "Revisa los campos del formulario.";
  }
  if (status >= 500) {
    return "El servidor no está disponible. Inténtalo más tarde.";
  }

  return apiMessage ?? "No se pudo completar la solicitud.";
};

const request = async <T>(
  path: string,
  options: RequestInit = {},
): Promise<T | null> => {
  if (!API_URL) {
    throw new Error("Falta configurar la variable NEXT_PUBLIC_API_URL.");
  }

  const headers = new Headers(options.headers);
  if (options.body !== undefined) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${API_URL.replace(/\/$/, "")}${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const body = await response.text();
    const apiMessage = getApiErrorMessage(body);
    if (response.status === 422) {
      throw new Error(
        getValidationErrorMessage(body) ?? "Revisa los campos del formulario.",
      );
    }
    throw new Error(getHttpErrorMessage(response.status, apiMessage));
  }

  if (response.status === 204) {
    return null;
  }

  const body = await response.text();
  if (!body.trim()) {
    return null;
  }

  return JSON.parse(body) as T;
};

const requireResponse = <T>(response: T | null): T => {
  if (response === null) {
    throw new Error("La API devolvió una respuesta vacía.");
  }
  return response;
};

export const getCandidates = async (
  filters: CandidateFilters = {},
): Promise<Candidate[]> => {
  const candidates: Candidate[] = [];
  let page = 1;
  let total = 0;

  do {
    const query = new URLSearchParams({
      page: String(page),
      limit: String(PAGE_SIZE),
    });
    if (filters.status) {
      query.set("status", filters.status);
    }
    if (filters.stage) {
      query.set("stage", filters.stage);
    }
    if (filters.search) {
      query.set("search", filters.search);
    }
    const result = requireResponse(
      await request<PaginatedResponse<Candidate>>(
        `/records?${query.toString()}`,
      ),
    );

    candidates.push(...result.data);
    total = result.total;
    if (candidates.length < total && result.data.length === 0) {
      throw new Error(
        "La API devolvió una página vacía antes de completar los resultados.",
      );
    }
    page = result.page + 1;
  } while (candidates.length < total);

  return candidates;
};

export const getCandidate = async (id: string): Promise<Candidate> =>
  requireResponse(
    await request<Candidate>(`/records/${encodeURIComponent(id)}`),
  );

export const createCandidate = async (
  input: CandidateInput,
): Promise<Candidate> =>
  requireResponse(
    await request<Candidate>("/records", {
      method: "POST",
      body: JSON.stringify(input),
    }),
  );

export const updateCandidate = async (
  id: string,
  input: CandidateInput,
): Promise<Candidate> =>
  requireResponse(
    await request<Candidate>(`/records/${encodeURIComponent(id)}`, {
      method: "PUT",
      body: JSON.stringify(input),
    }),
  );

export const patchCandidate = async (
  id: string,
  input: CandidatePatch,
): Promise<Candidate> =>
  requireResponse(
    await request<Candidate>(`/records/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(input),
    }),
  );

export const getNotes = async (id: string): Promise<Note[]> =>
  requireResponse(
    await request<Note[]>(`/records/${encodeURIComponent(id)}/notes`),
  );

export const createNote = async (
  id: string,
  content: string,
): Promise<Note | null> =>
  await request<Note>(`/records/${encodeURIComponent(id)}/notes`, {
    method: "POST",
    body: JSON.stringify({ content }),
  });

export const deleteNote = async (
  id: string,
  noteId: string,
): Promise<void> => {
  await request<void>(
    `/records/${encodeURIComponent(id)}/notes/${encodeURIComponent(noteId)}`,
    { method: "DELETE" },
  );
};
