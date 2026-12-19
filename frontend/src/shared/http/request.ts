import { ApiError } from './ApiError';

function messages(value: unknown): string[] {
  return Array.isArray(value) ? value.filter(item => typeof item === 'string') : [];
}

async function parseApiError(response: Response): Promise<ApiError> {
  const { status } = response;
  const body = await response.json().catch(() => null);
  const error = body?.error;

  if (typeof error?.code === 'string' && typeof error.message === 'string') {
    return new ApiError(status, error.code, error.message, messages(error.details));
  }
  if (status === 422) {
    return new ApiError(status, 'VALIDATION_ERROR', 'Revisa los datos ingresados.', messages(body?.message));
  }
  return new ApiError(status, 'HTTP_ERROR', 'No se pudo completar la solicitud.');
}

export async function request(url: string, options?: RequestInit): Promise<Response> {
  const response = await fetch(url, options).catch(() => {
    throw new ApiError(null, 'NETWORK_ERROR', 'No se recibió respuesta del servidor.');
  });

  if (!response.ok) throw await parseApiError(response);
  return response;
}
