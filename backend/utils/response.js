/**
 * Utilidades para respuestas API consistentes
 */

export function successResponse(data, message = null, meta = null) {
  const response = {
    success: true,
    data,
  };
  if (message) response.message = message;
  if (meta) response.meta = meta;
  return response;
}

export function errorResponse(message, errors = null, code = null) {
  const response = {
    success: false,
    error: message,
  };
  if (errors) response.errors = errors;
  if (code) response.code = code;
  return response;
}

export function paginatedResponse(data, page, limit, total) {
  return successResponse(data, null, {
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total: Number(total),
      pages: Math.ceil(total / limit),
    },
  });
}




