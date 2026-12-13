export class SessionRequestError extends Error {
  constructor(readonly status: number) {
    super(`Session request failed (${status})`);
  }
}
