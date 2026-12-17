function publicErrorMessage(error, fallback = 'Request failed') {
  if (process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'test') {
    return error?.message || fallback;
  }

  if (error?.name === 'ValidationError') return 'Validation failed';
  if (error?.code === 11000) return 'A record with these details already exists';
  return fallback;
}

module.exports = { publicErrorMessage };
