import {
    AlignmentType,
    Document as DocxDocument,
    Footer,
    HeadingLevel,
    Packer,
    PageNumber,
    Paragraph,
    Table,
    TableCell,
    TableRow,
    TextRun,
    WidthType,
} from 'docx';
import { buildDocumentSections } from '../templates';
import type { DocumentSection, DocumentType, ProposalDocumentData } from '../types';

function paragraph(text: string, options: { bold?: boolean; heading?: HeadingLevel; italic?: boolean } = {}) {
    return new Paragraph({
        heading: options.heading,
        spacing: { after: 150 },
        children: [new TextRun({ text, bold: options.bold, italics: options.italic, size: 21 })],
    });
}

function table(headers: string[], rows: string[][]) {
    const makeRow = (cells: string[], header = false) => new TableRow({
        tableHeader: header,
        children: cells.map((cell) => new TableCell({
            width: { size: Math.floor(100 / cells.length), type: WidthType.PERCENTAGE },
            children: [new Paragraph({ children: [new TextRun({ text: cell, bold: header })] })],
        })),
    });
    return new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: [makeRow(headers, true), ...rows.map((row) => makeRow(row))] });
}

function sectionChildren(section: DocumentSection) {
    if (section.kind === 'heading') return [paragraph(section.text, { heading: section.level === 1 ? HeadingLevel.TITLE : HeadingLevel.HEADING_2 })];
    if (section.kind === 'paragraph') return [paragraph(section.text)];
    if (section.kind === 'note') return [paragraph(section.text, { italic: true })];
    if (section.kind === 'keyValues') return [table(['Field', 'Value'], section.rows)];
    if (section.kind === 'table') return [table(section.headers, section.rows)];
    return [new Paragraph({ spacing: { before: 500 }, border: { top: { color: '334155', size: 6, style: 'single' } }, children: [new TextRun({ text: section.name, bold: true }), new TextRun({ text: `\n${section.title}` })] })];
}

export async function renderDocumentDocx(type: DocumentType, data: ProposalDocumentData): Promise<Blob> {
    const children = [
        new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 250 }, children: [new TextRun({ text: 'SOFIA TECHNOLOGY | LGU DIGITAL HEALTH PARTNERSHIP', bold: true, color: '047857' })] }),
        ...buildDocumentSections(type, data).flatMap(sectionChildren),
    ];
    const document = new DocxDocument({
        creator: 'Sofia Technology',
        title: `${type} ${data.reference}`,
        subject: data.location.municipalityDistrict,
        sections: [{
            properties: { page: { margin: { top: 720, right: 720, bottom: 720, left: 720 } } },
            footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun(`${data.reference} | Page `), new TextRun({ children: [PageNumber.CURRENT] })] })] }) },
            children,
        }],
    });
    return Packer.toBlob(document);
}
