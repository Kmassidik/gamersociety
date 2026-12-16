import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes } from 'node:crypto';
import { ml_kem768 } from '@noble/post-quantum/ml-kem.js';

/**
 * Post-Quantum Hybrid KYC Credential Vault
 * - Key Encapsulation: NIST FIPS 203 ML-KEM-768 (Kyber-768)
 * - Authenticated Encryption: AES-256-GCM (96-bit random IV + user_id AAD)
 * - Duplicate Detection: HMAC-SHA256 blind index (never stores plaintext NIK/KTP)
 */

const DEV_MASTER_SEED = '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef';

function resolveMasterSecret(): Buffer {
	const raw = (process.env.PQC_VAULT_SECRET ?? process.env.SUPPLIER_KEY_ENCRYPTION_SECRET ?? '').trim();
	if (/^[0-9a-fA-F]{64}$/.test(raw)) return Buffer.from(raw, 'hex');
	if (process.env.NODE_ENV === 'production' && !process.env.ALLOW_DEV_ENCRYPTION_KEY) {
		throw new Error('FATAL: PQC_VAULT_SECRET or SUPPLIER_KEY_ENCRYPTION_SECRET (64 hex chars) required in production.');
	}
	return Buffer.from(DEV_MASTER_SEED, 'hex');
}

function deriveMlKemKeypair() {
	// Deterministic 64-byte seed derived via SHA-512 from the server master secret
	const seed64 = createHash('sha512').update(resolveMasterSecret()).update('gs:ml-kem-768:v1').digest();
	return ml_kem768.keygen(new Uint8Array(seed64));
}

export function encryptKycPqc(plaintext: string, aadUserId: string): string {
	const { publicKey } = deriveMlKemKeypair();
	const { cipherText: kemCt, sharedSecret } = ml_kem768.encapsulate(publicKey);
	const iv = randomBytes(12);
	const cipher = createCipheriv('aes-256-gcm', Buffer.from(sharedSecret), iv);
	cipher.setAAD(Buffer.from(aadUserId, 'utf8'));
	const enc = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
	const tag = cipher.getAuthTag();
	return [
		'pqc1',
		Buffer.from(kemCt).toString('base64url'),
		iv.toString('base64url'),
		tag.toString('base64url'),
		enc.toString('base64url')
	].join('.');
}

export function decryptKycPqc(envelope: string, aadUserId: string): string {
	const [ver, kemB64, ivB64, tagB64, encB64] = envelope.split('.');
	if (ver !== 'pqc1' || !kemB64 || !ivB64 || !tagB64 || !encB64) {
		throw new Error('Invalid PQC KYC envelope');
	}
	const { secretKey } = deriveMlKemKeypair();
	const sharedSecret = ml_kem768.decapsulate(new Uint8Array(Buffer.from(kemB64, 'base64url')), secretKey);
	const decipher = createDecipheriv('aes-256-gcm', Buffer.from(sharedSecret), Buffer.from(ivB64, 'base64url'));
	decipher.setAAD(Buffer.from(aadUserId, 'utf8'));
	decipher.setAuthTag(Buffer.from(tagB64, 'base64url'));
	return Buffer.concat([decipher.update(Buffer.from(encB64, 'base64url')), decipher.final()]).toString('utf8');
}

/** Deterministic HMAC-SHA256 blind index for duplicate NIK/KTP detection without storing plaintext. */
export function hashKycIdentifier(rawId: string): string {
	const normalized = rawId.replace(/\D/g, '');
	return createHmac('sha256', resolveMasterSecret()).update(`kyc:id:${normalized}`).digest('hex');
}

export function maskKycValue(value: string): string {
	const clean = value.trim();
	if (clean.length <= 4) return '••••';
	return `${'•'.repeat(Math.min(8, clean.length - 4))}${clean.slice(-4)}`;
}
