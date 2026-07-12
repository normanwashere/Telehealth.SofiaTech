import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { createDocumentFixture, createLongDocumentFixture } from '../fixtures';
import type { DocumentType } from '../types';
import { renderDocumentDocx } from './docx';
import { renderDocumentPdf } from './pdf';

const outputDir = process.env.DOCUMENT_ARTIFACT_DIR;
const types: DocumentType[] = ['proposal', 'quotation', 'invitation', 'executive-summary'];

describe.runIf(Boolean(outputDir))('document artifacts', () => {
    it('writes representative and long-form PDF/DOCX samples', async () => {
        const pdfDir = path.resolve(outputDir!, 'pdfs');
        const docxDir = path.resolve(outputDir!, 'docx');
        await Promise.all([mkdir(pdfDir, { recursive: true }), mkdir(docxDir, { recursive: true })]);

        for (const type of types) {
            const data = createDocumentFixture();
            const [pdf, docx] = await Promise.all([renderDocumentPdf(type, data), renderDocumentDocx(type, data)]);
            await Promise.all([
                writeFile(path.join(pdfDir, `${type}.pdf`), Buffer.from(await pdf.arrayBuffer())),
                writeFile(path.join(docxDir, `${type}.docx`), Buffer.from(await docx.arrayBuffer())),
            ]);
        }

        for (const type of ['proposal', 'quotation'] as const) {
            const data = createLongDocumentFixture();
            const [pdf, docx] = await Promise.all([renderDocumentPdf(type, data), renderDocumentDocx(type, data)]);
            await Promise.all([
                writeFile(path.join(pdfDir, `${type}-long.pdf`), Buffer.from(await pdf.arrayBuffer())),
                writeFile(path.join(docxDir, `${type}-long.docx`), Buffer.from(await docx.arrayBuffer())),
            ]);
        }

        expect(types).toHaveLength(4);
    });
});
