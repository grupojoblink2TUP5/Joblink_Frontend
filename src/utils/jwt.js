const ID_CLAIMS = [
  'nameid',
  'sub',
  'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier',
  'http://schemas.microsoft.com/ws/2008/06/identity/claims/nameidentifier',
];

const ROLE_CLAIMS = [
  'role',
  'http://schemas.microsoft.com/ws/2008/06/identity/claims/role',
  'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/role',
];

const EMAIL_CLAIMS = [
  'email',
  'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress',
  'http://schemas.microsoft.com/ws/2008/06/identity/claims/emailaddress',
];

const base64UrlDecode = (value) => {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized.padEnd(normalized.length + ((4 - (normalized.length % 4)) % 4), '=');
  const decoded = atob(padded);
  return decodeURIComponent(
    decoded
      .split('')
      .map((char) => `%${char.charCodeAt(0).toString(16).padStart(2, '0')}`)
      .join('')
  );
};

export const decodeToken = (token) => {
  try {
    const payload = token.split('.')[1];
    if (!payload) return null;
    return JSON.parse(base64UrlDecode(payload));
  } catch {
    return null;
  }
};

const firstClaim = (payload, keys) => {
  for (const key of keys) {
    if (payload[key] !== undefined && payload[key] !== null) return payload[key];
  }
  return null;
};

export const getTokenUser = (token) => {
  const payload = decodeToken(token);
  if (!payload) return null;

  if (payload.exp && payload.exp * 1000 <= Date.now()) return null;

  return {
    id: Number(firstClaim(payload, ID_CLAIMS)),
    role: firstClaim(payload, ROLE_CLAIMS),
    email: firstClaim(payload, EMAIL_CLAIMS),
    exp: payload.exp,
  };
};
