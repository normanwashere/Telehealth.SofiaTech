import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import ProposalSection from './ProposalSection';

vi.mock('recharts', () => ({
    BarChart: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
    Bar: () => null,
    XAxis: () => null,
    YAxis: () => null,
    Tooltip: () => null,
    Legend: () => null,
    ResponsiveContainer: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
    PieChart: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
    Pie: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
    Cell: () => null,
}));

vi.mock('../services/supabase', () => ({
    supabase: { from: () => ({ select: async () => ({ data: [], error: null }) }) },
}));

const directory = [
    { locationId: 1, region: 'REGION III', provinceCity: 'BULACAN', municipalityDistrict: 'BULACAN' },
    { locationId: 2, region: 'REGION III', provinceCity: 'BULACAN', municipalityDistrict: 'BULACAN' },
];

vi.mock('../hooks/useLocationDirectory', () => ({
    useLocationDirectory: () => ({
        entries: directory,
        regions: ['REGION III'],
        provincesFor: () => ['BULACAN'],
        locationsFor: () => directory,
        status: 'success',
        error: null,
        retry: vi.fn(),
    }),
}));

vi.mock('../hooks/useLocationDemographics', () => ({
    useLocationDemographics: (id: number | null) => ({
        demographics: id === null ? null : {
            location_id: id,
            Region: 'REGION III',
            'Province/City': 'BULACAN',
            'City/Municipality/District': 'BULACAN',
            'All Ages Both Sexes': 10000,
            'All Ages Male': 4800,
            'All Ages Female': 5200,
        },
        status: id === null ? 'idle' : 'success',
        retrievedAt: id === null ? null : '2026-07-21T05:00:00.000Z',
        error: null,
        retry: vi.fn(),
    }),
}));

function SearchProbe() {
    return <output data-testid="search">{useLocation().search}</output>;
}

function renderProposal(initialEntry = '/proposal') {
    return render(
        <MemoryRouter initialEntries={[initialEntry]}>
            <ProposalSection />
            <SearchProbe />
        </MemoryRouter>,
    );
}

describe('ProposalSection live location selection', () => {
    it('starts without silently selecting an LGU and uses accessible dependent controls', () => {
        renderProposal();

        expect(screen.getByLabelText('Region')).toHaveValue('');
        expect(screen.getByLabelText('Province/City')).toBeDisabled();
        expect(screen.getByLabelText('Municipality/District')).toBeDisabled();
        expect(screen.getByText(/live COMELEC-derived voter demographic data/i)).toBeInTheDocument();
        expect(screen.getByText('Select an LGU to calculate coverage')).toBeInTheDocument();
        expect(screen.queryByText(/5000000\.0% of Voters/)).not.toBeInTheDocument();
    });

    it('restores a valid location ID and preserves duplicate display records', async () => {
        renderProposal('/proposal?location=2');

        const locationSelect = screen.getByLabelText('Municipality/District');
        await waitFor(() => expect(locationSelect).toHaveValue('2'));
        expect(within(locationSelect).getAllByRole('option', { name: 'BULACAN' })).toHaveLength(2);
    });

    it('writes the stable location ID to the URL', async () => {
        renderProposal();

        fireEvent.change(screen.getByLabelText('Region'), { target: { value: 'REGION III' } });
        fireEvent.change(screen.getByLabelText('Province/City'), { target: { value: 'BULACAN' } });
        fireEvent.change(screen.getByLabelText('Municipality/District'), { target: { value: '2' } });

        await waitFor(() => expect(screen.getByTestId('search')).toHaveTextContent('?location=2&plan=individual&units=3000'));
    });

    it('restores a complete calculator scenario from the URL', async () => {
        renderProposal('/proposal?location=2&plan=family&units=1800&price=3250');

        await waitFor(() => expect(screen.getByLabelText('Municipality/District')).toHaveValue('2'));
        expect(screen.getByRole('button', { name: 'Family Care Bundle' })).toHaveAttribute('aria-pressed', 'true');
        expect(screen.getByRole('button', { name: 'Individual Coverage' })).toHaveAttribute('aria-pressed', 'false');
        expect(screen.getByRole('spinbutton', { name: 'Household count' })).toHaveValue(1_800);
        expect(screen.getByRole('slider', { name: 'Family bundle price' })).toHaveValue('3250');
        await waitFor(() => expect(screen.getByTestId('search')).toHaveTextContent('?location=2&plan=family&units=1800&price=3250'));
    });

    it('normalizes invalid scenario values against the live location', async () => {
        renderProposal('/proposal?location=2&plan=other&units=999999&price=5000');

        await waitFor(() => expect(screen.getByLabelText('Municipality/District')).toHaveValue('2'));
        expect(screen.getByRole('button', { name: 'Individual Coverage' })).toHaveAttribute('aria-pressed', 'true');
        expect(screen.getByRole('spinbutton', { name: 'Beneficiary count' })).toHaveValue(10_000);
        expect(screen.getByRole('slider', { name: 'Unit price' })).toHaveValue('999');
        await waitFor(() => expect(screen.getByTestId('search')).toHaveTextContent('?location=2&plan=individual&units=10000'));
    });

    it('provides text equivalents for demographic charts', async () => {
        renderProposal('/proposal?location=2');

        await waitFor(() => expect(screen.getByText(/Age distribution:/i)).toBeInTheDocument());
        expect(screen.getByText(/Generational mix:/i)).toBeInTheDocument();
        expect(screen.getByText(/Gender ratio:/i)).toHaveTextContent('Male 4,800; Female 5,200');
    });
});
