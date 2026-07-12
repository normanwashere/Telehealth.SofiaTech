import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Outlet } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';

vi.mock('./components/Layout', () => ({ default: () => <Outlet /> }));
vi.mock('./components/ScrollToTop', () => ({ default: () => null }));
vi.mock('./views/GapSection', () => ({ default: () => <h1>Gap page</h1> }));
vi.mock('./views/SolutionSection', () => ({ default: () => <h1>Solution page</h1> }));
vi.mock('./views/ProposalSection', () => ({ default: () => <h1>Proposal page</h1> }));
vi.mock('./views/JustificationSection', () => ({ default: () => <h1>Funding page</h1> }));
vi.mock('./views/RoadmapSection', () => ({ default: () => <h1>Roadmap page</h1> }));
vi.mock('./views/WinSection', () => ({
    default: ({ onNavigate }: { onNavigate: (section: string) => void }) => (
        <button type="button" onClick={() => onNavigate('proposal')}>Build Your Proposal</button>
    ),
}));

describe('pitch journey routing', () => {
    beforeEach(() => window.history.pushState({}, '', '/'));

    it('moves the primary vision CTA to the gap', async () => {
        render(<App />);

        expect(await screen.findByText('LGU Digital Health Proposal')).toBeInTheDocument();
        fireEvent.click(await screen.findByRole('button', { name: /Launch the Partnership/i }));

        await waitFor(() => expect(window.location.pathname).toBe('/gap'));
        expect(screen.getByRole('heading', { name: 'Gap page' })).toBeInTheDocument();
    });

    it('moves the impact CTA to the proposal builder', async () => {
        window.history.pushState({}, '', '/impact');
        render(<App />);

        fireEvent.click(await screen.findByRole('button', { name: 'Build Your Proposal' }));

        await waitFor(() => expect(window.location.pathname).toBe('/proposal'));
        expect(await screen.findByRole('heading', { name: 'Proposal page' })).toBeInTheDocument();
    });
});
