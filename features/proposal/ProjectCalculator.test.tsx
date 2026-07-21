import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { calculateProposal } from './calculator';
import { ProjectCalculator } from './ProjectCalculator';

function renderCalculator(units = 30_000) {
    const onUnitsChange = vi.fn();
    const onPriceOverrideChange = vi.fn();
    const totalVoters = 100_000;
    const calculation = calculateProposal({
        planType: 'individual',
        units,
        totalVoters,
        priceOverride: null,
    });

    render(
        <ProjectCalculator
            planType="individual"
            units={units}
            totalVoters={totalVoters}
            priceOverride={null}
            calculation={calculation}
            onUnitsChange={onUnitsChange}
            onPriceOverrideChange={onPriceOverrideChange}
        />,
    );

    return { onUnitsChange, onPriceOverrideChange };
}

describe('ProjectCalculator', () => {
    it('preserves slider focus while crossing into custom quotation pricing', () => {
        function Harness() {
            const [units, setUnits] = useState(65_000);
            const calculation = calculateProposal({
                planType: 'individual',
                units,
                totalVoters: 100_000,
                priceOverride: null,
            });

            return (
                <ProjectCalculator
                    planType="individual"
                    units={units}
                    totalVoters={100_000}
                    priceOverride={null}
                    calculation={calculation}
                    onUnitsChange={setUnits}
                    onPriceOverrideChange={vi.fn()}
                />
            );
        }

        render(<Harness />);
        const slider = screen.getByRole('slider', { name: 'Beneficiary coverage' });
        slider.focus();

        fireEvent.change(slider, { target: { value: '40000' } });

        expect(slider).toHaveFocus();
        expect(slider).toHaveValue('40000');
        expect(screen.getByRole('status', { name: 'Pricing status' })).toHaveTextContent('Custom quotation required');
    });

    it('exposes named coverage and price controls', () => {
        renderCalculator();

        expect(screen.getByRole('slider', { name: 'Beneficiary coverage' })).toBeInTheDocument();
        expect(screen.getByRole('spinbutton', { name: 'Beneficiary count' })).toHaveValue(30_000);
        expect(screen.getByRole('slider', { name: 'Unit price' })).toBeDisabled();
    });

    it('applies population coverage presets', () => {
        const { onUnitsChange } = renderCalculator();

        fireEvent.click(screen.getByRole('button', { name: 'Set coverage to 50%' }));

        expect(onUnitsChange).toHaveBeenCalledWith(50_000);
    });

    it('clamps typed coverage to the location maximum', () => {
        const { onUnitsChange } = renderCalculator();
        const input = screen.getByRole('spinbutton', { name: 'Beneficiary count' });

        fireEvent.change(input, { target: { value: '999999' } });
        fireEvent.blur(input);

        expect(onUnitsChange).toHaveBeenLastCalledWith(100_000);
    });

    it('keeps a visible pricing status below the standard tier', () => {
        renderCalculator();

        expect(screen.getByRole('status', { name: 'Pricing status' })).toHaveTextContent('Custom quotation required');
        expect(screen.getByText('Total project cost')).toBeInTheDocument();
    });

    it('reserves footer clearance when focused or scrolled into view', () => {
        renderCalculator();

        expect(screen.getByRole('region', { name: 'Project Calculator' })).toHaveClass('scroll-mb-36');
    });
});
