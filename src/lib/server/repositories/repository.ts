import { mutateDb, readDb, type JsonDatabase } from '../jsonDb';

/** Dependency Inversion contract: swap JsonFileRepository -> SupabaseRepository without touching services. */
export interface DatabaseRepository {
	read(): JsonDatabase;
	mutate<T>(fn: (db: JsonDatabase) => T): T;
}

export const jsonFileRepository: DatabaseRepository = {
	read: readDb,
	mutate: mutateDb
};
