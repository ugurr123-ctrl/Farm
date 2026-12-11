export type AccountSession = { id: string; accessToken: string };
type Fetcher = typeof fetch;
const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
export class AccountError extends Error {
  constructor(public readonly status: number) { super('Account request failed'); }
}
export function createAccountApi(endpoint: string, anonKey: string, request: Fetcher = fetch, localTest = false) {
  const root = new URL(endpoint);
  const isLocal = ['localhost', '127.0.0.1'].includes(root.hostname);
  if ((root.protocol !== 'https:' && !(localTest && isLocal && root.protocol === 'http:')) ||
      root.username || root.password || root.search || root.hash || !anonKey) throw new Error('Invalid auth configuration');

  async function call(path: string, data?: object, accessToken?: string) {
    const response = await request(`${root.href.replace(/\/$/, '')}${path}`, {
      method: 'POST', headers: {
        'Content-Type': 'application/json', apikey: anonKey,
        ...(accessToken ? {Authorization: `Bearer ${accessToken}`} : {}),
      }, body: data ? JSON.stringify(data) : undefined,
      credentials: 'omit', cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(12000),
    });
    if (!response.ok) throw new AccountError(response.status);
    if (response.status === 204) return undefined;
    const body = await response.text();
    return body ? JSON.parse(body) : undefined;
  }
  return {
    async sendCode(email: string, signup: boolean) {
      try { await call('/auth/v1/otp', {email: email.trim(), create_user: signup}); }
      catch (error) {
        // Do not reveal whether an address has an existing account.
        if (!(error instanceof AccountError && [400, 422].includes(error.status))) throw error;
      }
    },
    async verifyCode(email: string, code: string): Promise<AccountSession> {
      if (!/^\d{6}$/.test(code)) throw new AccountError(400);
      const result = await call('/auth/v1/verify', { email: email.trim(), token: code, type: 'email' });
      if (typeof result?.user?.id !== 'string' || !uuid.test(result.user.id) ||
          !result.user.email_confirmed_at || typeof result.access_token !== 'string' || !result.access_token) throw new AccountError(401);
      return {id: result.user.id, accessToken: result.access_token};
    },
    logout: (session: AccountSession) => call('/auth/v1/logout?scope=local', undefined, session.accessToken),
    deleteAccount: (session: AccountSession) => call('/rest/v1/rpc/fv_delete_own_account', {}, session.accessToken),
  };
}
