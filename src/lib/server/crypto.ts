import { createCipheriv, createDecipheriv, createHash, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

const DEV_FALLBACK_HEX_KEY = '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef';

function resolveKey(hexKey?: string): Buffer {
	const raw = (hexKey ?? process.env.SUPPLIER_KEY_ENCRYPTION_SECRET ?? '').trim();
	if (/^[0-9a-fA-F]{64}$/.test(raw)) {
		return Buffer.from(raw, 'hex');
	}
	if (process.env.NODE_ENV === 'production' && !process.env.ALLOW_DEV_ENCRYPTION_KEY) {
		throw new Error('FATAL: SUPPLIER_KEY_ENCRYPTION_SECRET must be a 64-character hex string in production.');
	}
	return Buffer.from(DEV_FALLBACK_HEX_KEY, 'hex');
}

export function encryptSecret(plaintext: string, hexKey?: string): string {
	const key = resolveKey(hexKey);
	const iv = randomBytes(12);
	const cipher = createCipheriv('aes-256-gcm', key, iv);
	const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
	const tag = cipher.getAuthTag();
	return `${iv.toString('hex')}:${tag.toString('hex')}:${encrypted.toString('hex')}`;
}

export function decryptSecret(ciphertext: string, hexKey?: string): string {
	const [ivHex, tagHex, dataHex] = ciphertext.split(':');
	if (!ivHex || !tagHex || !dataHex) throw new Error('Invalid ciphertext');
	const key = resolveKey(hexKey);
	const decipher = createDecipheriv('aes-256-gcm', key, Buffer.from(ivHex, 'hex'));
	decipher.setAuthTag(Buffer.from(tagHex, 'hex'));
	return Buffer.concat([decipher.update(Buffer.from(dataHex, 'hex')), decipher.final()]).toString('utf8');
}

export function maskSecret(secret: string): string {
	const clean = secret.trim();
	if (clean.length <= 4) return '••••';
	return `••••${clean.slice(-4)}`;
}

/** Hash a 6-digit PIN with scrypt + per-user random 16-byte salt (resistant to rainbow tables). */
export function hashPin(pin: string): string {
	const salt = randomBytes(16).toString('hex');
	const derived = scryptSync(pin, salt, 32).toString('hex');
	return `scrypt:${salt}:${derived}`;
}

export function verifyPinHash(pin: string, expectedHash: string): boolean {
	if (expectedHash.startsWith('scrypt:')) {
		const [, salt, hashHex] = expectedHash.split(':');
		if (!salt || !hashHex) return false;
		const actual = scryptSync(pin, salt, 32);
		const expected = Buffer.from(hashHex, 'hex');
		if (actual.length !== expected.length) return false;
		return timingSafeEqual(actual, expected);
	}
	// Legacy SHA-256 verification for existing seed hashes only
	const legacyActual = createHash('sha256').update(`gs_pin_salt_v1:${pin}`).digest();
	const legacyExpected = Buffer.from(expectedHash, 'hex');
	if (legacyActual.length !== legacyExpected.length) return false;
	return timingSafeEqual(legacyActual, legacyExpected);
}

/** Prevent CSV Formula Injection (=, +, -, @, \t, \r) and RFC-4180 quote every cell. */
export function escapeCsvCell(value: string | number | null | undefined): string {
	const raw = String(value ?? '');
	const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
	return `"${safe.replaceAll('"', '""')}"`;
}
