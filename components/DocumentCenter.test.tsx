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

        expect(screen.getByRole('button', { name: 'Export PDF' })).toBeEnabled();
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

    it('portals the dialog, locks background scroll, and restores focus after Escape', async () => {
        const onClose = vi.fn();
        const opener = document.createElement('button');
        document.body.appendChild(opener);
        opener.focus();
        const { rerender } = render(<DocumentCenter isOpen snapshot={snapshot} onClose={onClose} />);

        const dialog = await screen.findByRole('dialog', { name: 'Generate Documents' });
        expect(dialog.parentElement).toBe(document.body);
        expect(document.body.style.overflow).toBe('hidden');
        expect(screen.getByRole('button', { name: 'Close document center' })).toHaveFocus();

        fireEvent.keyDown(document, { key: 'Escape' });
        expect(onClose).toHaveBeenCalledOnce();
        rerender(<DocumentCenter isOpen={false} snapshot={snapshot} onClose={onClose} />);
        await waitFor(() => expect(opener).toHaveFocus());
        expect(document.body.style.overflow).toBe('');
        opener.remove();
    });

    it('keeps keyboard focus inside the document center', async () => {
        render(<DocumentCenter isOpen snapshot={snapshot} onClose={vi.fn()} />);
        const closeButton = await screen.findByRole('button', { name: 'Close document center' });
        const focusable = Array.from(screen.getByRole('dialog').querySelectorAll<HTMLElement>('button, input, textarea'))
            .filter((element) => !element.hasAttribute('disabled'));
        const last = focusable[focusable.length - 1];

        last.focus();
        fireEvent.keyDown(document, { key: 'Tab' });
        expect(closeButton).toHaveFocus();

        fireEvent.keyDown(document, { key: 'Tab', shiftKey: true });
        expect(last).toHaveFocus();
    });

    it('applies an office preset without changing the recipient name', () => {
        render(<DocumentCenter isOpen snapshot={snapshot} onClose={vi.fn()} />);

        fireEvent.click(screen.getByRole('button', { name: 'Office of the Mayor' }));
        expect(screen.getByLabelText('Recipient office')).toHaveValue('Office of the Mayor');
        expect(screen.getByLabelText('Recipient name')).toHaveValue('');
    });

    it('focuses and describes the first invalid field when export is attempted', () => {
        render(<DocumentCenter isOpen snapshot={snapshot} onClose={vi.fn()} />);

        fireEvent.click(screen.getByRole('button', { name: 'Export PDF' }));
        const recipient = screen.getByLabelText('Recipient name');
        expect(recipient).toHaveFocus();
        expect(recipient).toHaveAttribute('aria-invalid', 'true');
        expect(recipient).toHaveAttribute('aria-describedby', 'document-field-recipientName-error');
        expect(screen.getByText('Recipient name is required.').parentElement).toHaveAttribute('role', 'alert');
    });

    it('exports a complete local package after all package fields are present', async () => {
        const renderPackage = vi.fn(async () => new Blob(['zip'], { type: 'application/zip' }));
        render(<DocumentCenter isOpen snapshot={snapshot} onClose={vi.fn()} renderPackage={renderPackage} />);

        fireEvent.change(screen.getByLabelText('Recipient name'), { target: { value: 'Mayor Sample' } });
        fireEvent.change(screen.getByLabelText('Signatory name'), { target: { value: 'Sofia Technology' } });
        fireEvent.click(screen.getByRole('tab', { name: 'Quotation' }));
        fireEvent.change(screen.getByLabelText('Quotation validity in days'), { target: { value: '30' } });
        fireEvent.click(screen.getByRole('tab', { name: 'Invitation' }));
        fireEvent.change(screen.getByLabelText('Meeting purpose'), { target: { value: 'Project presentation' } });
        fireEvent.change(screen.getByLabelText('Proposed meeting date'), { target: { value: '2026-08-01' } });
        fireEvent.change(screen.getByLabelText('Contact details'), { target: { value: 'hello@sofia.example' } });

        fireEvent.click(screen.getByRole('button', { name: 'Export Complete Package' }));
        await waitFor(() => expect(renderPackage).toHaveBeenCalledOnce());
    });

    it('constrains both document panes for independent mobile scrolling', () => {
        render(<DocumentCenter isOpen snapshot={snapshot} onClose={vi.fn()} />);

        expect(screen.getByRole('complementary')).toHaveClass('min-h-0', 'overflow-y-auto');
        expect(screen.getByRole('main')).toHaveClass('min-h-0', 'overflow-y-auto');
        expect(screen.getByRole('main').parentElement).toHaveClass('grid-rows-2', 'lg:grid-rows-1');
    });
});
