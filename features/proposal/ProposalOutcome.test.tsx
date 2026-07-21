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

    it('keeps the decision package visible for a custom quotation', () => {
        render(
            <ProposalOutcome
                snapshot={null}
                customQuote={{
                    location: snapshot.location,
                    planType: 'individual',
                    units: 30_000,
                    threshold: 50_000,
                }}
                onGenerateDocuments={vi.fn()}
            />,
        );

        const heading = screen.getByRole('heading', { name: 'Custom quotation required' });
        expect(heading).toBeInTheDocument();
        expect(heading.closest('section')).toHaveClass('min-h-[560px]');
        expect(screen.getByText('30,000 beneficiaries')).toBeInTheDocument();
        expect(screen.getByText(/standard pricing begins at 50,000 beneficiaries/i)).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Request Presentation' })).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Generate Documents' })).not.toBeInTheDocument();
    });

    it('shows transparent figures and document action', () => {
        render(<ProposalOutcome snapshot={snapshot} onGenerateDocuments={vi.fn()} />);
        const heading = screen.getByRole('heading', { name: 'Proposal Ready' });
        expect(heading).toBeInTheDocument();
        expect(heading.closest('section')).toHaveClass('min-h-[560px]');
        expect(screen.getByText('₱49,950,000')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Generate Documents' })).toBeEnabled();
        expect(screen.getByText(/Financial figures are estimates/i)).toBeInTheDocument();
        expect(heading.closest('section')).toHaveClass('scroll-mb-36');
    });

    it('copies the current shareable URL', async () => {
        window.history.pushState({}, '', '/proposal?location=9');
        render(<ProposalOutcome snapshot={snapshot} onGenerateDocuments={vi.fn()} />);

        fireEvent.click(screen.getByRole('button', { name: 'Copy Proposal Link' }));

        await waitFor(() => expect(navigator.clipboard.writeText).toHaveBeenCalledWith(window.location.href));
        expect(screen.getByText('Proposal link copied.')).toBeInTheDocument();
    });
});
