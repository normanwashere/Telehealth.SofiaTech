import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DocumentCenter } from './DocumentCenter';
import type { ProposalSnapshot } from '../features/proposal/types';

const snapshot: ProposalSnapshot = {
    location: { locationId: 9, region: 'REGION VII', provinceCity: 'CEBU', municipalityDistrict: 'CEBU CITY' },
    datasetLabel: 'COMELEC-derived voter demographic data', planType: 'individual', units: 50_000,
    totalVoters: 100_000, bundlePrice: 999, includedHardwareSets: 56,
    totalProjectCost: 49_950_000, totalTraditionalValue: 660_000_000,
    totalSavings: 610_050_000, generatedAt: '2026-07-12T00:00:00.000Z',
};

describe('DocumentCenter', () => {
    beforeEach(() => {
        URL.createObjectURL = vi.fn(() => 'blob:test');
        URL.revokeObjectURL = vi.fn();
        HTMLAnchorElement.prototype.click = vi.fn();
    });

    it('requires document fields and exports both formats from the same proposal data', async () => {
        const renderPdf = vi.fn(async () => new Blob(['%PDF'], { type: 'application/pdf' }));
        const renderDocx = vi.fn(async () => new Blob(['PK'], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }));
        render(<DocumentCenter isOpen snapshot={snapshot} onClose={vi.fn()} renderPdf={renderPdf} renderDocx={renderDocx} />);

        expect(screen.getByRole('button', { name: 'Export PDF' })).toBeDisabled();
        fireEvent.change(screen.getByLabelText('Recipient name'), { target: { value: 'Mayor Sample' } });
        fireEvent.change(screen.getByLabelText('Signatory name'), { target: { value: 'Sofia Technology' } });

        fireEvent.click(screen.getByRole('button', { name: 'Export PDF' }));
        await waitFor(() => expect(renderPdf).toHaveBeenCalledOnce());
        fireEvent.click(screen.getByRole('button', { name: 'Export Word' }));
        await waitFor(() => expect(renderDocx).toHaveBeenCalledOnce());
        expect(renderPdf.mock.calls[0][1].financials).toEqual(renderDocx.mock.calls[0][1].financials);
    });

    it('shows quotation-specific validity and invitation meeting fields', () => {
        render(<DocumentCenter isOpen snapshot={snapshot} onClose={vi.fn()} />);
        expect(screen.getByLabelText('Proposal introduction')).toBeInTheDocument();
        fireEvent.click(screen.getByRole('tab', { name: 'Quotation' }));
        expect(screen.getByLabelText('Quotation subject')).toBeInTheDocument();
        expect(screen.getByLabelText('Quotation validity in days')).toBeInTheDocument();
        expect(screen.getByLabelText('Inclusions')).toBeInTheDocument();
        expect(screen.getByLabelText('Exclusions')).toBeInTheDocument();
        expect(screen.getByLabelText('Payment notes')).toBeInTheDocument();
        fireEvent.click(screen.getByRole('tab', { name: 'Invitation' }));
        expect(screen.getByLabelText('Meeting purpose')).toBeInTheDocument();
        expect(screen.getByLabelText('Proposed meeting date')).toBeInTheDocument();
    });

    it('asks before discarding edited document fields', () => {
        const onClose = vi.fn();
        render(<DocumentCenter isOpen snapshot={snapshot} onClose={onClose} />);
        fireEvent.change(screen.getByLabelText('Recipient name'), { target: { value: 'Mayor Sample' } });
        fireEvent.click(screen.getByRole('button', { name: 'Close document center' }));
        expect(screen.getByText('Discard document details?')).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'Discard and close' }));
        expect(onClose).toHaveBeenCalledOnce();
    });
});
