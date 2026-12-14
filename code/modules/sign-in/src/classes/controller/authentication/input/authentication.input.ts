export type AuthenticationInput =
  | { action: 'request_code'; login: string }
  | { action: 'password' | 'code' | 'change_email' }
  | { action: 'set_password'; password: string };
