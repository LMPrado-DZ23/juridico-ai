export const MIN_PASSWORD_LENGTH = 10;

/**
 * bcrypt hashes at most 72 BYTES of input, so GoTrue refuses anything
 * longer. Bytes, not characters: "é" is two, an emoji is four, and a
 * `password.length > 72` check lets a 40-character passphrase through the
 * form only for the API to reject it — a failure the user cannot explain.
 */
export const MAX_PASSWORD_LENGTH = 72;

export const minimumPasswordMessage = `A senha precisa ter pelo menos ${MIN_PASSWORD_LENGTH} caracteres`;
export const maximumPasswordMessage = `A senha pode ter no máximo ${MAX_PASSWORD_LENGTH} bytes em UTF-8. Caracteres acentuados e emojis podem usar mais de um byte.`;

/** What the 72-byte limit actually counts. */
export function passwordByteLength(password: string): number {
    return new TextEncoder().encode(password).length;
}

export function isPasswordTooLong(password: string): boolean {
    return passwordByteLength(password) > MAX_PASSWORD_LENGTH;
}
