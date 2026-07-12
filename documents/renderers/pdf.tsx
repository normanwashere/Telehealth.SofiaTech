import React from 'react';
import { Document, Font, Page, StyleSheet, Text, View, pdf } from '@react-pdf/renderer';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { DOCUMENT_DESIGN, DOCUMENT_PRESENTATION } from '../design';
import { buildDocumentSections } from '../templates';
import type { DocumentSection, DocumentType, ProposalDocumentData } from '../types';

const { colors } = DOCUMENT_DESIGN;
Font.registerHyphenationCallback((word) => [word]);
const styles = StyleSheet.create({
    page: { paddingTop: 42, paddingBottom: 54, paddingHorizontal: 42, backgroundColor: colors.white, fontFamily: 'Helvetica', fontSize: 10, color: colors.ink, lineHeight: 1.45 },
    pageCanvas: { position: 'absolute', top: -42, right: -42, bottom: -54, left: -42, backgroundColor: colors.white },
    brandBand: { marginHorizontal: -42, marginTop: -42, marginBottom: 18, paddingHorizontal: 42, paddingTop: 28, paddingBottom: 26, backgroundColor: colors.primary },
    compactBrandBand: { paddingTop: 18, paddingBottom: 18, marginBottom: 12 },
    brandRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 24 },
    brandName: { color: colors.white, fontSize: 11, fontWeight: 700 },
    kicker: { color: '#6EE7B7', fontSize: 7.5, marginTop: 3 },
    headerMeta: { color: '#D1FAE5', fontSize: 7.5, textAlign: 'right', lineHeight: 1.35 },
    h1: { color: colors.white, fontSize: 24, fontWeight: 700, lineHeight: 1.08 },
    compactH1: { fontSize: 20 },
    location: { color: '#D1FAE5', fontSize: 10, marginTop: 8 },
    h2Row: { flexDirection: 'row', alignItems: 'center', marginTop: 17, marginBottom: 7 },
    h2Marker: { width: 3, height: 12, backgroundColor: colors.accent, marginRight: 7 },
    h2: { color: colors.primary, fontSize: 13, fontWeight: 700, textTransform: 'uppercase' },
    paragraph: { marginBottom: 8, color: '#334A42' },
    metadata: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 4, borderTopWidth: 0.5, borderLeftWidth: 0.5, borderColor: colors.rule },
    metadataCell: { width: '50%', padding: 8, borderRightWidth: 0.5, borderBottomWidth: 0.5, borderColor: colors.rule },
    metadataLabel: { color: colors.muted, fontSize: 7, fontWeight: 700, textTransform: 'uppercase' },
    metadataValue: { color: colors.ink, fontSize: 9, fontWeight: 700, marginTop: 3 },
    metrics: { flexDirection: 'row', marginTop: 10, backgroundColor: colors.accent },
    metric: { flexGrow: 1, flexBasis: 0, minHeight: 56, padding: 10, borderRightWidth: 0.5, borderRightColor: '#087F5B' },
    metricLabel: { color: colors.primary, fontSize: 7, fontWeight: 700, textTransform: 'uppercase' },
    metricValue: { color: colors.ink, fontSize: 14, fontWeight: 700, marginTop: 4 },
    note: { marginTop: 10, padding: 10, borderLeftWidth: 3, borderLeftColor: colors.accent, backgroundColor: colors.surface, color: colors.muted, fontSize: 8.5 },
    table: { marginTop: 8, borderLeftWidth: 0.5, borderTopWidth: 0.5, borderColor: colors.rule },
    tableRow: { flexDirection: 'row' },
    tableHeader: { backgroundColor: colors.primary },
    alternateRow: { backgroundColor: colors.surface },
    tableCell: { flexGrow: 1, flexBasis: 0, padding: 7, borderRightWidth: 0.5, borderBottomWidth: 0.5, borderColor: colors.rule },
    tableHeaderText: { color: colors.white, fontSize: 8, fontWeight: 700 },
    tableBodyText: { color: colors.ink, fontSize: 8.5 },
    numeric: { textAlign: 'right', fontWeight: 700 },
    total: { marginTop: 10, padding: 12, borderLeftWidth: 4, borderLeftColor: colors.accent, backgroundColor: colors.primary },
    totalLabel: { color: '#A7F3D0', fontSize: 7, fontWeight: 700, textTransform: 'uppercase' },
    totalValue: { color: colors.white, fontSize: 15, fontWeight: 700, marginTop: 3 },
    totalSupporting: { color: '#D1FAE5', fontSize: 8, marginTop: 3 },
    agendaLabel: { color: colors.muted, fontSize: 7, fontWeight: 700, marginTop: 11, textTransform: 'uppercase' },
    agendaItem: { flexDirection: 'row', padding: 8, marginTop: 4, backgroundColor: colors.surface },
    agendaNumber: { width: 24, color: '#087F5B', fontWeight: 700 },
    signature: { marginTop: 25, width: '55%', borderTopWidth: 0.8, borderTopColor: colors.muted, paddingTop: 6 },
    acceptance: { marginTop: 18, padding: 12, borderWidth: 0.5, borderColor: colors.rule },
    compactAcceptance: { marginTop: 10, padding: 8 },
    acceptanceHeading: { color: colors.primary, fontSize: 8, fontWeight: 700, textTransform: 'uppercase' },
    acceptanceLines: { flexDirection: 'row', gap: 16, marginTop: 24 },
    acceptanceLine: { flexGrow: 1, flexBasis: 0, borderTopWidth: 0.5, borderTopColor: colors.muted, paddingTop: 5, color: colors.muted, fontSize: 7.5 },
    footerRule: { position: 'absolute', left: 42, right: 42, bottom: 32, borderTopWidth: 0.5, borderTopColor: colors.rule },
    footerText: { position: 'absolute', bottom: 19, color: colors.muted, fontSize: 7.5 },
    footerLeft: { left: 42 },
    footerCenter: { left: 150, right: 150, textAlign: 'center' },
});

function PdfMetadata({ rows }: { rows: Array<[string, string]> }) {
    return <View style={styles.metadata}>{rows.map(([label, value]) => <View key={`${label}-${value}`} style={styles.metadataCell} wrap={false}><Text style={styles.metadataLabel}>{label}</Text><Text style={styles.metadataValue}>{value || 'Not specified'}</Text></View>)}</View>;
}

function PdfSection({ section }: { section: DocumentSection }) {
    if (section.kind === 'heading') return <View style={styles.h2Row} minPresenceAhead={44}><View style={styles.h2Marker} /><Text style={styles.h2}>{section.text}</Text></View>;
    if (section.kind === 'paragraph') return <Text style={styles.paragraph}>{section.text}</Text>;
    if (section.kind === 'metadata' || section.kind === 'keyValues') return <PdfMetadata rows={section.rows} />;
    if (section.kind === 'metrics') return <View style={styles.metrics} wrap={false}>{section.items.map((item) => <View key={item.label} style={styles.metric}><Text style={styles.metricLabel}>{item.label}</Text><Text style={styles.metricValue}>{item.value}</Text></View>)}</View>;
    if (section.kind === 'note') return <Text style={styles.note} wrap={false}>{section.text}</Text>;
    if (section.kind === 'table') return <View style={styles.table} wrap={false}><View style={[styles.tableRow, styles.tableHeader]}>{section.headers.map((header, index) => <View key={header} style={styles.tableCell}><Text style={[styles.tableHeaderText, index > 0 ? styles.numeric : {}]}>{header}</Text></View>)}</View>{section.rows.map((row, rowIndex) => <View key={rowIndex} style={[styles.tableRow, rowIndex % 2 ? styles.alternateRow : {}]}>{row.map((cell, cellIndex) => <View key={cellIndex} style={styles.tableCell}><Text style={[styles.tableBodyText, cellIndex > 0 ? styles.numeric : {}]}>{cell}</Text></View>)}</View>)}</View>;
    if (section.kind === 'total') return <View style={styles.total} wrap={false}><Text style={styles.totalLabel}>{section.label}</Text><Text style={styles.totalValue}>{section.value}</Text>{section.supportingText && <Text style={styles.totalSupporting}>{section.supportingText}</Text>}</View>;
    if (section.kind === 'agenda') return <View wrap={false}><Text style={styles.agendaLabel}>Proposed agenda</Text>{section.items.map((item, index) => <View key={item} style={styles.agendaItem}><Text style={styles.agendaNumber}>{String(index + 1).padStart(2, '0')}</Text><Text>{item}</Text></View>)}</View>;
    if (section.kind === 'acceptance') return <View style={[styles.acceptance, styles.compactAcceptance]} wrap={false}><Text style={styles.acceptanceHeading}>{section.heading}</Text><View style={styles.acceptanceLines}>{section.lines.map((line) => <Text key={line} style={styles.acceptanceLine}>{line}</Text>)}</View></View>;
    return <View style={styles.signature} wrap={false}><Text>{section.name}</Text><Text style={{ color: colors.muted }}>{section.title}</Text></View>;
}

export function ProposalPdf({ type, data }: { type: DocumentType; data: ProposalDocumentData }) {
    const presentation = DOCUMENT_PRESENTATION[type];
    const [title, ...sections] = buildDocumentSections(type, data);
    const compact = type === 'quotation';
    return <Document title={`${type} ${data.reference}`} author="Sofia Technology" subject={data.location.municipalityDistrict}><Page size="A4" style={styles.page} wrap><View style={styles.pageCanvas} fixed /><View style={[styles.brandBand, compact ? styles.compactBrandBand : {}]} wrap={false}><View style={[styles.brandRow, compact ? { marginBottom: 14 } : {}]}><View><Text style={styles.brandName}>SOFIA TECHNOLOGY</Text><Text style={styles.kicker}>{presentation.kicker}</Text></View><Text style={styles.headerMeta}>{data.reference}{'\n'}{data.generatedDate}</Text></View><Text style={[styles.h1, compact ? styles.compactH1 : {}]}>{title.kind === 'heading' ? title.text : presentation.kicker}</Text><Text style={styles.location}>{data.location.municipalityDistrict}, {data.location.provinceCity}</Text></View>{sections.map((section, index) => <PdfSection key={`${section.kind}-${index}`} section={section} />)}<View style={styles.footerRule} fixed /><Text style={[styles.footerText, styles.footerLeft]} fixed>{data.reference}</Text><Text style={[styles.footerText, styles.footerCenter]} fixed>{presentation.footerLabel}</Text></Page></Document>;
}

export async function renderDocumentPdf(type: DocumentType, data: ProposalDocumentData): Promise<Blob> {
    const source = await pdf(<ProposalPdf type={type} data={data} />).toBlob();
    const document = await PDFDocument.load(await source.arrayBuffer());
    const font = await document.embedFont(StandardFonts.Helvetica);
    const pages = document.getPages();
    pages.forEach((page, index) => {
        const label = `Page ${index + 1} of ${pages.length}`;
        page.drawText(label, {
            x: page.getWidth() - 42 - font.widthOfTextAtSize(label, 7.5),
            y: 19,
            size: 7.5,
            font,
            color: rgb(82 / 255, 100 / 255, 94 / 255),
        });
    });
    return new Blob([await document.save()], { type: 'application/pdf' });
}
