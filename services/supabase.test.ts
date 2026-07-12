import { afterEach, describe, expect, it, vi } from 'vitest';

describe('Supabase browser configuration', () => {
    afterEach(() => {
        vi.unstubAllEnvs();
        vi.resetModules();
    });

    it('fails clearly when browser configuration is missing', async () => {
        vi.stubEnv('VITE_SUPABASE_URL', '');
        vi.stubEnv('VITE_SUPABASE_PUBLISHABLE_KEY', '');

        await expect(import('./supabase')).rejects.toThrow('Missing Supabase browser configuration');
    });
});
