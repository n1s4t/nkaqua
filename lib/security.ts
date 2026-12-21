export function safeReturnPath(value: string | null): string {
  if (!value || !/^\/(?!\/)/.test(value) || /[\\\u0000-\u0020]/.test(value)) return "/";
  return new URL(value, 'https://nkaqua.vercel.app').origin === 'https://nkaqua.vercel.app' ? value : '/';
}

export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  return origin !== null && origin === new URL(request.url).origin;
}

export const MAX_UPLOAD_BYTES = 3 * 1024 * 1024;
export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
export const MAX_UPLOAD_FILES = 3;

export function validUploadLength(value: string | null): boolean {
  return value !== null && /^\d+$/.test(value) && Number(value) > 0 && Number(value) <= MAX_UPLOAD_BYTES;
}
