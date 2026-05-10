interface ApiErrorShape {
  response?: {
    data?: {
      message?: string | string[];
    };
  };
}

export function getErrorMessage(error: unknown, fallback: string) {
  if (typeof error === 'object' && error !== null && 'response' in error) {
    const apiError = error as ApiErrorShape;
    const message = apiError.response?.data?.message;
    if (Array.isArray(message)) return message.join(', ');
    return message || fallback;
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
}
