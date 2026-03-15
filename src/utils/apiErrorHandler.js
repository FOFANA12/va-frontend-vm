export function handleApiError(form, error) {
  const data = error?.response?.data;
  const errors = {};

  // Validation errors (422)
  if (data?.errors && typeof data.errors === 'object') {
    Object.assign(errors, data.errors);
  }

  // Business errors
  if (data?.type && data?.message) {
    errors[data.type] = data.message;
  }

  if (Object.keys(errors).length > 0) {
    form.errors.set(errors);
    return Promise.reject(data);
  }

  throw {
    message: data?.message || 'Unexpected error.',
  };
}
