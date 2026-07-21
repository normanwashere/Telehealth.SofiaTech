import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import Layout from './Layout';

vi.mock('framer-motion', () => ({
    AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</>,
    motion: { div: ({ children, ...props }: React.HTMLAttributes<HTMLDivElement>) => <div {...props}>{children}</div> },
}));

vi.mock('./Navigation', () => ({ default: () => <footer>Navigation</footer> }));

describe('Layout', () => {
    it('reserves fixed-navigation and device safe-area clearance', () => {
        render(
            <MemoryRouter initialEntries={['/proposal']}>
                <Routes>
                    <Route element={<Layout />}>
                        <Route path="proposal" element={<p>Proposal content</p>} />
                    </Route>
                </Routes>
            </MemoryRouter>,
        );

        expect(screen.getByRole('main')).toHaveClass('pb-[calc(8rem+env(safe-area-inset-bottom))]');
    });
});
