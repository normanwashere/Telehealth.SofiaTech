import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import Modal from './Modal';

describe('Modal accessibility', () => {
    it('announces itself, focuses close, closes on Escape, and restores trigger focus', async () => {
        const onClose = vi.fn();
        const trigger = document.createElement('button');
        document.body.append(trigger);
        trigger.focus();

        const { unmount } = render(<Modal isOpen onClose={onClose} title="Details"><button type="button">Inside action</button></Modal>);

        expect(screen.getByRole('dialog', { name: 'Details' })).toHaveAttribute('aria-modal', 'true');
        await waitFor(() => expect(screen.getByRole('button', { name: 'Close modal' })).toHaveFocus());
        fireEvent.keyDown(document, { key: 'Escape' });
        expect(onClose).toHaveBeenCalledOnce();
        unmount();
        expect(trigger).toHaveFocus();
        trigger.remove();
    });
});
