const attempts = new Map<string, { count: number; resetAt: number }>();

export function checkLoginLimit(ip: string) {
  const item = attempts.get(ip);
  const now = Date.now();

  if (!item || item.resetAt <= now) {
    attempts.delete(ip);
    return { allowed: true, retryAfter: 0 };
  }

  return {
    allowed: item.count < 5,
    retryAfter: Math.ceil((item.resetAt - now) / 1000),
  };
}

export function failedLogin(ip: string) {
  const now = Date.now();
  const item = attempts.get(ip);

  if (!item || item.resetAt <= now) {
    attempts.set(ip, { count: 1, resetAt: now + 15 * 60 * 1000 });
  } else {
    item.count++;
  }
}

export function clearLoginAttempts(ip: string) {
  attempts.delete(ip);
}
