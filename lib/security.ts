export function safeReturnPath(value: string | null): string {
  if (!value || !/^\/(?!\/)/.test(value) || /[\\\u0000-\u0020]/.test(value)) return "/";
  return new URL(value, 'https://nkaqua.vercel.app').origin === 'https://nkaqua.vercel.app' ? value : '/';
}

export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  const url = new URL(request.url);
  // Next may normalize the URL hostname to localhost. Host is the browser's
  // actual request authority, while the URL supplies the request scheme.
  const host = request.headers.get("host") || url.host;
  try {
    const expected = new URL(`${url.protocol}//${host}`);
    return expected.host === host.toLowerCase() && origin === expected.origin;
  } catch {
    return false;
  }
}

export const MAX_UPLOAD_BYTES = 3 * 1024 * 1024;
export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
export const MAX_UPLOAD_FILES = 3;

export function validUploadLength(value: string | null): boolean {
  return value !== null && /^\d+$/.test(value) && Number(value) > 0 && Number(value) <= MAX_UPLOAD_BYTES;
}

// Enforce the real byte count as well as the declared request length.
export async function readBoundedBody(request: Request, limit = MAX_UPLOAD_BYTES): Promise<Uint8Array<ArrayBuffer> | null> {
  if (!request.body) return null;
  const reader = request.body.getReader();
  const buffer = new Uint8Array(limit);
  let length = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) return length ? buffer.subarray(0, length) : null;
      if (length + value.byteLength > limit) {
        await reader.cancel().catch(() => {});
        return null;
      }
      buffer.set(value, length);
      length += value.byteLength;
    }
  } finally {
    reader.releaseLock();
  }
}
