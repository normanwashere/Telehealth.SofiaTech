import JSZip from 'jszip';
import { createDocumentFileName } from './documentData';
import type { DocumentType, ProposalDocumentData } from './types';

export type DocumentRenderer = (type: DocumentType, data: ProposalDocumentData) => Promise<Blob>;

const documentTypes: DocumentType[] = ['proposal', 'quotation', 'invitation', 'executive-summary'];

export async function renderDocumentPackage(
    data: ProposalDocumentData,
    renderPdf: DocumentRenderer,
    renderDocx: DocumentRenderer,
): Promise<Blob> {
    const artifacts = await Promise.all(documentTypes.flatMap((type) => [
        renderPdf(type, data).then((blob) => ({ name: createDocumentFileName(type, data, 'pdf'), blob })),
        renderDocx(type, data).then((blob) => ({ name: createDocumentFileName(type, data, 'docx'), blob })),
    ]));

    const zip = new JSZip();
    await Promise.all(artifacts.map(async ({ name, blob }) => {
        zip.file(name, await blob.arrayBuffer());
    }));
    return zip.generateAsync({ type: 'blob', mimeType: 'application/zip' });
}
