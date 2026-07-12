import {
    AlignmentType,
    BorderStyle,
    Document as DocxDocument,
    Footer,
    Header,
    HeadingLevel,
    PageNumber,
    Packer,
    Paragraph,
    ShadingType,
    Table,
    TableCell,
    TableLayoutType,
    TableRow,
    TextRun,
    VerticalAlign,
    WidthType,
} from 'docx';
import { DOCUMENT_DESIGN, DOCUMENT_PRESENTATION } from '../design';
import { buildDocumentSections } from '../templates';
import type { DocumentSection, DocumentType, ProposalDocumentData } from '../types';

const { colors, docx: geometry } = DOCUMENT_DESIGN;
const noBorders = { top: { style: BorderStyle.NONE, size: 0, color: colors.white }, bottom: { style: BorderStyle.NONE, size: 0, color: colors.white }, left: { style: BorderStyle.NONE, size: 0, color: colors.white }, right: { style: BorderStyle.NONE, size: 0, color: colors.white }, insideHorizontal: { style: BorderStyle.NONE, size: 0, color: colors.white }, insideVertical: { style: BorderStyle.NONE, size: 0, color: colors.white } };
const quietBorders = { top: { style: BorderStyle.SINGLE, size: 3, color: colors.rule.slice(1) }, bottom: { style: BorderStyle.SINGLE, size: 3, color: colors.rule.slice(1) }, left: { style: BorderStyle.SINGLE, size: 3, color: colors.rule.slice(1) }, right: { style: BorderStyle.SINGLE, size: 3, color: colors.rule.slice(1) }, insideHorizontal: { style: BorderStyle.SINGLE, size: 3, color: colors.rule.slice(1) }, insideVertical: { style: BorderStyle.SINGLE, size: 3, color: colors.rule.slice(1) } };

function text(textValue: string, options: { bold?: boolean; color?: string; size?: number; italics?: boolean } = {}) {
    return new TextRun({ text: textValue, font: 'Arial', size: options.size ?? geometry.bodySize, bold: options.bold, color: options.color?.replace('#', ''), italics: options.italics });
}

function paragraph(textValue: string, options: { bold?: boolean; color?: string; size?: number; heading?: HeadingLevel; alignment?: typeof AlignmentType[keyof typeof AlignmentType]; before?: number; after?: number; italics?: boolean } = {}) {
    return new Paragraph({ heading: options.heading, alignment: options.alignment, spacing: { before: options.before ?? 0, after: options.after ?? 120, line: 276, lineRule: 'auto' }, children: [text(textValue, options)] });
}

function cell(children: Paragraph[], width: number, options: { fill?: string; verticalAlign?: typeof VerticalAlign[keyof typeof VerticalAlign] } = {}) {
    return new TableCell({ width: { size: width, type: WidthType.DXA }, margins: { top: 100, bottom: 100, left: 140, right: 140 }, shading: options.fill ? { type: ShadingType.CLEAR, fill: options.fill.replace('#', ''), color: 'auto' } : undefined, verticalAlign: options.verticalAlign ?? VerticalAlign.CENTER, children });
}

function fixedTable(rows: TableRow[], widths: number[], borders = quietBorders) {
    return new Table({ width: { size: geometry.contentWidth, type: WidthType.DXA }, columnWidths: widths, layout: TableLayoutType.FIXED, margins: { top: 100, bottom: 100, left: 140, right: 140 }, borders, rows });
}

function metadataTable(rows: Array<[string, string]>) {
    const widths = [3200, geometry.contentWidth - 3200];
    return fixedTable(rows.map(([label, value], index) => new TableRow({ cantSplit: true, children: [cell([paragraph(label.toUpperCase(), { bold: true, color: colors.muted, size: 16, after: 0 })], widths[0], { fill: index % 2 ? colors.surface : colors.white }), cell([paragraph(value || 'Not specified', { bold: true, color: colors.ink, size: 18, after: 0 })], widths[1], { fill: index % 2 ? colors.surface : colors.white })] })), widths);
}

function metricsTable(items: Extract<DocumentSection, { kind: 'metrics' }>['items']) {
    const base = Math.floor(geometry.contentWidth / items.length);
    const widths = items.map((_, index) => index === items.length - 1 ? geometry.contentWidth - base * (items.length - 1) : base);
    return fixedTable([new TableRow({ cantSplit: true, children: items.map((item, index) => cell([paragraph(item.label.toUpperCase(), { bold: true, color: colors.primary, size: 15, after: 40 }), paragraph(item.value, { bold: true, color: colors.ink, size: 27, after: 0 })], widths[index], { fill: colors.accent })) })], widths, noBorders);
}

function dataTable(headers: string[], rows: string[][]) {
    const base = Math.floor(geometry.contentWidth / headers.length);
    const widths = headers.map((_, index) => index === headers.length - 1 ? geometry.contentWidth - base * (headers.length - 1) : base);
    const header = new TableRow({ tableHeader: true, cantSplit: true, children: headers.map((value, index) => cell([paragraph(value, { bold: true, color: colors.white, size: 17, alignment: index > 0 ? AlignmentType.RIGHT : AlignmentType.LEFT, after: 0 })], widths[index], { fill: colors.primary })) });
    const body = rows.map((values, rowIndex) => new TableRow({ cantSplit: true, children: values.map((value, cellIndex) => cell([paragraph(value, { bold: cellIndex > 0, color: colors.ink, size: 17, alignment: cellIndex > 0 ? AlignmentType.RIGHT : AlignmentType.LEFT, after: 0 })], widths[cellIndex], { fill: rowIndex % 2 ? colors.surface : colors.white })) }));
    return fixedTable([header, ...body], widths);
}

function totalTable(section: Extract<DocumentSection, { kind: 'total' }>) {
    return fixedTable([new TableRow({ cantSplit: true, children: [cell([paragraph(section.label.toUpperCase(), { bold: true, color: '#A7F3D0', size: 15, after: 40 }), paragraph(section.value, { bold: true, color: colors.white, size: 28, after: 20 }), ...(section.supportingText ? [paragraph(section.supportingText, { color: '#D1FAE5', size: 16, after: 0 })] : [])], geometry.contentWidth, { fill: colors.primary })] })], [geometry.contentWidth], noBorders);
}

function sectionChildren(section: DocumentSection): Array<Paragraph | Table> {
    if (section.kind === 'heading') return [paragraph(section.text.toUpperCase(), { heading: section.level === 1 ? HeadingLevel.TITLE : HeadingLevel.HEADING_2, bold: true, color: section.level === 1 ? colors.ink : colors.primary, size: section.level === 1 ? geometry.titleSize : geometry.headingSize, before: section.level === 1 ? 60 : 260, after: section.level === 1 ? 180 : 100 })];
    if (section.kind === 'paragraph') return [paragraph(section.text, { color: '#334A42' })];
    if (section.kind === 'metadata' || section.kind === 'keyValues') return [metadataTable(section.rows)];
    if (section.kind === 'metrics') return [metricsTable(section.items)];
    if (section.kind === 'table') return [dataTable(section.headers, section.rows)];
    if (section.kind === 'total') return [totalTable(section)];
    if (section.kind === 'agenda') return [paragraph('PROPOSED AGENDA', { bold: true, color: colors.muted, size: 16, before: 180, after: 60 }), ...section.items.map((item, index) => paragraph(`${String(index + 1).padStart(2, '0')}   ${item}`, { bold: true, color: colors.ink, before: 0, after: 60 }))];
    if (section.kind === 'note') return [new Paragraph({ border: { left: { style: BorderStyle.SINGLE, color: colors.accent.slice(1), size: 18, space: 8 } }, shading: { type: ShadingType.CLEAR, fill: colors.surface.slice(1), color: 'auto' }, spacing: { before: 140, after: 140, line: 276, lineRule: 'auto' }, indent: { left: 140, right: 140 }, children: [text(section.text, { color: colors.muted, size: 17, italics: true })] })];
    if (section.kind === 'acceptance') return [paragraph(section.heading.toUpperCase(), { bold: true, color: colors.primary, size: 17, before: 260, after: 300 }), fixedTable([new TableRow({ cantSplit: true, children: section.lines.map((line) => cell([new Paragraph({ border: { top: { style: BorderStyle.SINGLE, color: colors.muted.slice(1), size: 4 } }, spacing: { before: 220, after: 0 }, children: [text(line, { color: colors.muted, size: 16 })] })], Math.floor(geometry.contentWidth / section.lines.length))) })], section.lines.map((_, index) => index === section.lines.length - 1 ? geometry.contentWidth - Math.floor(geometry.contentWidth / section.lines.length) * (section.lines.length - 1) : Math.floor(geometry.contentWidth / section.lines.length)), noBorders)];
    return [new Paragraph({ spacing: { before: 500, after: 80 }, border: { top: { color: colors.muted.slice(1), size: 6, style: BorderStyle.SINGLE } }, children: [text(section.name, { bold: true, color: colors.ink }), text(`\n${section.title}`, { color: colors.muted })] })];
}

function brandTable(type: DocumentType, data: ProposalDocumentData) {
    const presentation = DOCUMENT_PRESENTATION[type];
    return fixedTable([new TableRow({ cantSplit: true, children: [cell([paragraph('SOFIA TECHNOLOGY', { bold: true, color: colors.white, size: 23, after: 30 }), paragraph(presentation.kicker, { bold: true, color: '#6EE7B7', size: 15, after: 0 })], 6800, { fill: colors.primary }), cell([paragraph(data.reference, { bold: true, color: colors.white, size: 15, alignment: AlignmentType.RIGHT, after: 20 }), paragraph(data.generatedDate, { color: '#D1FAE5', size: 15, alignment: AlignmentType.RIGHT, after: 0 })], geometry.contentWidth - 6800, { fill: colors.primary })] })], [6800, geometry.contentWidth - 6800], noBorders);
}

export async function renderDocumentDocx(type: DocumentType, data: ProposalDocumentData): Promise<Blob> {
    const presentation = DOCUMENT_PRESENTATION[type];
    const children = [brandTable(type, data), ...buildDocumentSections(type, data).flatMap(sectionChildren)];
    const document = new DocxDocument({
        creator: 'Sofia Technology', title: `${type} ${data.reference}`, subject: data.location.municipalityDistrict,
        styles: {
            default: { document: { run: { font: 'Arial', size: geometry.bodySize, color: colors.ink.slice(1) }, paragraph: { spacing: { after: 120, line: 276, lineRule: 'auto' } } } },
            paragraphStyles: [
                { id: 'Title', name: 'Title', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: 'Arial', size: geometry.titleSize, bold: true, color: colors.ink.slice(1) }, paragraph: { spacing: { before: 60, after: 180 } } },
                { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: 'Arial', size: geometry.headingSize, bold: true, color: colors.primary.slice(1) }, paragraph: { spacing: { before: 260, after: 100 }, keepNext: true } },
            ],
        },
        sections: [{
            properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: geometry.pageMargin, right: geometry.pageMargin, bottom: geometry.pageMargin, left: geometry.pageMargin, header: geometry.headerDistance, footer: geometry.footerDistance } } },
            headers: { default: new Header({ children: [paragraph(`SOFIA TECHNOLOGY  |  ${presentation.kicker}`, { bold: true, color: colors.primary, size: 15, after: 0 })] }) },
            footers: { default: new Footer({ children: [new Paragraph({ border: { top: { style: BorderStyle.SINGLE, color: colors.rule.slice(1), size: 3 } }, spacing: { before: 80 }, children: [text(data.reference, { color: colors.muted, size: 15 }), text(`  |  ${presentation.footerLabel}  |  Page `, { color: colors.muted, size: 15 }), new TextRun({ children: [PageNumber.CURRENT], font: 'Arial', size: 15, color: colors.muted.slice(1) })] })] }) },
            children,
        }],
    });
    return Packer.toBlob(document);
}
