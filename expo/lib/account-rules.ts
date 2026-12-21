export function passwordProblem(password: string, confirmation: string): string | null {
  if (password.length < 8) return "Use at least 8 characters for your password.";
  if (password !== confirmation) return "Your passwords don't match.";
  return null;
}
export function emailProblem(email: string): string | null {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ? null : "Enter a valid email address.";
}
export function parseAuthCallback(url: string, callback: string) {
  const target = new URL(url);
  const expected = new URL(callback);
  if (target.protocol !== expected.protocol || target.host !== expected.host || target.pathname !== expected.pathname) throw new Error("Invalid callback");
  const params = new URLSearchParams(target.hash.slice(1) || target.search.slice(1));
  if (params.has("error") || params.has("error_code")) throw new Error("Expired link");
  const accessToken = params.get("access_token");
  const refreshToken = params.get("refresh_token");
  const type = params.get("type");
  const code = params.get("code");
  if (!code && (!accessToken || !refreshToken)) throw new Error("Invalid link");
  if (type && !["signup", "recovery", "email_change", "magiclink"].includes(type)) throw new Error("Invalid link type");
  return { accessToken, refreshToken, code, recovery: type === "recovery" };
}
