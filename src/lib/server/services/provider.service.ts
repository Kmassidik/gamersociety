import { encryptSecret, maskSecret } from '../crypto';
import type { JsonDatabase, Provider } from '../jsonDb';
import { jsonFileRepository, type DatabaseRepository } from '../repositories/repository';

export function addProvider(
	params: { name: string; kind: 'manual' | 'h2h_webhook'; endpointUrl?: string; apiKey?: string },
	repo: DatabaseRepository = jsonFileRepository
): Omit<Provider, 'encryptedApiKey'> {
	return repo.mutate((db) => {
		const prov: Provider = {
			id: `prov_${Date.now().toString(36)}`,
			name: params.name.trim(),
			kind: params.kind,
			endpointUrl: params.endpointUrl?.trim() || undefined,
			encryptedApiKey: params.apiKey ? encryptSecret(params.apiKey) : undefined,
			maskedKey: params.apiKey ? maskSecret(params.apiKey) : undefined,
			active: true
		};
		db.providers.push(prov);
		const { encryptedApiKey: _hidden, ...pub } = prov;
		return pub;
	});
}

export function getPublicProviders(db: JsonDatabase = jsonFileRepository.read()): Omit<Provider, 'encryptedApiKey'>[] {
	return db.providers.map(({ encryptedApiKey: _hidden, ...pub }) => pub);
}
