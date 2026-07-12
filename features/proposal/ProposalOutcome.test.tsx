import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ProposalOutcome } from './ProposalOutcome';
import type { ProposalSnapshot } from './types';

const snapshot: ProposalSnapshot = {
    location: { locationId: 9, region: 'REGION VII', provinceCity: 'CEBU', municipalityDistrict: 'CEBU CITY' },
    datasetLabel: 'COMELEC-derived voter demographic data',
    planType: 'individual',
    units: 50_000,
    totalVoters: 100_000,
    bundlePrice: 999,
    includedHardwareSets: 56,
    totalProjectCost: 49_950_000,
    totalTraditionalValue: 660_000_000,
    totalSavings: 610_050_000,
    generatedAt: '2026-07-12T00:00:00.000Z',
};

describe('ProposalOutcome', () => {
    beforeEach(() => {
        Object.assign(navigator, { clipboard: { writeText: vi.fn().mockResolvedValue(undefined) } });
    });

    it('does not show actions without a complete live proposal', () => {
        render(<ProposalOutcome snapshot={null} onGenerateDocuments={vi.fn()} />);
        expect(screen.queryByRole('heading', { name: 'Proposal Ready' })).not.toBeInTheDocument();
    });

    it('shows transparent figures and document action', () => {
        render(<ProposalOutcome snapshot={snapshot} onGenerateDocuments={vi.fn()} />);
        expect(screen.getByRole('heading', { name: 'Proposal Ready' })).toBeInTheDocument();
        expect(screen.getByText('₱49,950,000')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Generate Documents' })).toBeEnabled();
        expect(screen.getByText(/Financial figures are estimates/i)).toBeInTheDocument();
    });

    it('copies the current shareable URL', async () => {
        window.history.pushState({}, '', '/proposal?location=9');
        render(<ProposalOutcome snapshot={snapshot} onGenerateDocuments={vi.fn()} />);

        fireEvent.click(screen.getByRole('button', { name: 'Copy Proposal Link' }));

        await waitFor(() => expect(navigator.clipboard.writeText).toHaveBeenCalledWith(window.location.href));
        expect(screen.getByText('Proposal link copied.')).toBeInTheDocument();
    });
});
