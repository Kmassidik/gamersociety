import type { Handle } from '@sveltejs/kit';
import { createSupabaseServerClient } from '$lib/server/supabase';

export const handle: Handle = async ({ event, resolve }) => {
	const supabase = createSupabaseServerClient(event.cookies);
	event.locals.supabase = supabase;
	event.locals.session = null;
	event.locals.user = null;

	if (supabase) {
		const { data } = await supabase.auth.getUser();
		if (data.user) {
			event.locals.user = data.user;
			const { data: sess } = await supabase.auth.getSession();
			event.locals.session = sess.session;
		}
	}

	return resolve(event, {
		filterSerializedResponseHeaders(name) {
			return name === 'content-range' || name === 'x-supabase-api-version';
		}
	});
};
