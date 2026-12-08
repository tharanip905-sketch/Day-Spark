function getJwtSecret() {
  const configured = typeof process.env.JWT_SECRET === 'string' ? process.env.JWT_SECRET.trim() : '';
  return configured || 'taskflow_dev_secret_key';
}

module.exports = { getJwtSecret };
