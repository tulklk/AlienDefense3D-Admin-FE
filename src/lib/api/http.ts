export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message);
  }
}
export function messageFor(error: unknown) {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error && error.name === "TimeoutError")
    return "The request timed out. Check your connection and try again.";
  return "The connection was interrupted. Try again when you are back online.";
}
