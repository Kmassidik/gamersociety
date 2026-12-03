import { createCipheriv, createDecipheriv, createHash, randomBytes, timingSafeEqual } from 'node:crypto';

const DEFAULT_HEX_KEY = '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef';

function resolveKey(hexKey?: string): Buffer {
	const raw = (hexKey ?? DEFAULT_HEX_KEY).trim();
	const normalized = /^[0-9a-fA-F]{64}$/.test(raw) ? raw : DEFAULT_HEX_KEY;
	return Buffer.from(normalized, 'hex');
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

export function hashPin(pin: string): string {
	const salt = 'gs_pin_salt_v1';
	return createHash('sha256').update(`${salt}:${pin}`).digest('hex');
}

export function verifyPinHash(pin: string, expectedHash: string): boolean {
	const actual = Buffer.from(hashPin(pin), 'hex');
	const expected = Buffer.from(expectedHash, 'hex');
	if (actual.length !== expected.length) return false;
	return timingSafeEqual(actual, expected);
}
