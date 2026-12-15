import { desc, eq } from 'drizzle-orm';
import { getDb } from '$lib/server/db';
import { contactMessages } from '$lib/server/db/schema';

export type ContactMessage = typeof contactMessages.$inferSelect;

export async function saveContactMessage(input: {
	name: string;
	email: string;
	message: string;
}): Promise<ContactMessage> {
	const [row] = await getDb().insert(contactMessages).values(input).returning();
	return row;
}

export async function listContactMessages(): Promise<ContactMessage[]> {
	return getDb().select().from(contactMessages).orderBy(desc(contactMessages.createdAt)).limit(200);
}

export async function markMessageRead(id: number, read = true): Promise<void> {
	await getDb().update(contactMessages).set({ read }).where(eq(contactMessages.id, id));
}

export async function deleteContactMessage(id: number): Promise<void> {
	await getDb().delete(contactMessages).where(eq(contactMessages.id, id));
}
