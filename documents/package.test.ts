import JSZip from 'jszip';
import { describe, expect, it, vi } from 'vitest';
import { createDocumentFixture } from './fixtures';
import { renderDocumentPackage } from './package';

describe('renderDocumentPackage', () => {
    it('contains all four templates in PDF and Word formats', async () => {
        const renderPdf = vi.fn(async (type: string) => new Blob([`pdf-${type}`]));
        const renderDocx = vi.fn(async (type: string) => new Blob([`docx-${type}`]));

        const blob = await renderDocumentPackage(createDocumentFixture(), renderPdf, renderDocx);
        const zip = await JSZip.loadAsync(await blob.arrayBuffer());
        const names = Object.keys(zip.files);

        expect(names).toHaveLength(8);
        expect(names.filter((name) => name.endsWith('.pdf'))).toHaveLength(4);
        expect(names.filter((name) => name.endsWith('.docx'))).toHaveLength(4);
        expect(renderPdf).toHaveBeenCalledTimes(4);
        expect(renderDocx).toHaveBeenCalledTimes(4);
    });

    it('rejects without creating a partial package when a renderer fails', async () => {
        const renderPdf = vi.fn(async () => new Blob(['pdf']));
        const renderDocx = vi.fn().mockRejectedValue(new Error('render failed'));

        await expect(renderDocumentPackage(createDocumentFixture(), renderPdf, renderDocx)).rejects.toThrow('render failed');
    });
});
