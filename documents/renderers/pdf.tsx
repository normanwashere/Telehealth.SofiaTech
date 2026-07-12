import React from 'react';
import { Document, Page, StyleSheet, Text, View, pdf } from '@react-pdf/renderer';
import { buildDocumentSections } from '../templates';
import type { DocumentSection, DocumentType, ProposalDocumentData } from '../types';

const styles = StyleSheet.create({
    page: { paddingTop: 44, paddingBottom: 44, paddingHorizontal: 46, fontFamily: 'Helvetica', fontSize: 10, color: '#172033' },
    brand: { color: '#047857', fontSize: 9, fontWeight: 700, marginBottom: 16, textTransform: 'uppercase' },
    h1: { fontSize: 22, fontWeight: 700, marginBottom: 16, color: '#0f172a' },
    h2: { fontSize: 14, fontWeight: 700, marginTop: 14, marginBottom: 7, color: '#047857' },
    paragraph: { lineHeight: 1.5, marginBottom: 9 },
    note: { marginTop: 8, padding: 9, backgroundColor: '#f1f5f9', color: '#475569', lineHeight: 1.4 },
    kvRow: { flexDirection: 'row', borderBottomWidth: 0.5, borderBottomColor: '#cbd5e1', paddingVertical: 5 },
    kvLabel: { width: '38%', color: '#64748b' },
    kvValue: { width: '62%', fontWeight: 700 },
    table: { marginVertical: 8, borderWidth: 0.5, borderColor: '#94a3b8' },
    tableRow: { flexDirection: 'row', borderBottomWidth: 0.5, borderBottomColor: '#cbd5e1' },
    tableHeader: { backgroundColor: '#e2e8f0', fontWeight: 700 },
    tableCell: { flexGrow: 1, flexBasis: 0, padding: 6 },
    signature: { marginTop: 28, width: '55%', borderTopWidth: 0.8, borderTopColor: '#334155', paddingTop: 6 },
    footer: { position: 'absolute', left: 46, right: 46, bottom: 22, flexDirection: 'row', justifyContent: 'space-between', color: '#64748b', fontSize: 8 },
});

function PdfSection({ section }: { section: DocumentSection }) {
    if (section.kind === 'heading') return <Text style={section.level === 1 ? styles.h1 : styles.h2}>{section.text}</Text>;
    if (section.kind === 'paragraph') return <Text style={styles.paragraph}>{section.text}</Text>;
    if (section.kind === 'note') return <Text style={styles.note}>{section.text}</Text>;
    if (section.kind === 'keyValues') {
        return <View>{section.rows.map(([label, value]) => <View key={`${label}-${value}`} style={styles.kvRow} wrap={false}><Text style={styles.kvLabel}>{label}</Text><Text style={styles.kvValue}>{value}</Text></View>)}</View>;
    }
    if (section.kind === 'table') {
        return <View style={styles.table}>
            <View style={[styles.tableRow, styles.tableHeader]} fixed>{section.headers.map((header) => <Text key={header} style={styles.tableCell}>{header}</Text>)}</View>
            {section.rows.map((row, rowIndex) => <View key={rowIndex} style={styles.tableRow} wrap={false}>{row.map((cell, cellIndex) => <Text key={cellIndex} style={styles.tableCell}>{cell}</Text>)}</View>)}
        </View>;
    }
    return <View style={styles.signature} wrap={false}><Text>{section.name}</Text><Text>{section.title}</Text></View>;
}

function ProposalPdf({ type, data }: { type: DocumentType; data: ProposalDocumentData }) {
    const sections = buildDocumentSections(type, data);
    return (
        <Document title={`${type} ${data.reference}`} author="Sofia Technology" subject={data.location.municipalityDistrict}>
            <Page size="A4" style={styles.page} wrap>
                <Text style={styles.brand}>Sofia Technology | LGU Digital Health Partnership</Text>
                {sections.map((section, index) => <PdfSection key={`${section.kind}-${index}`} section={section} />)}
                <View style={styles.footer} fixed>
                    <Text>{data.reference}</Text>
                    <Text render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`} />
                </View>
            </Page>
        </Document>
    );
}

export async function renderDocumentPdf(type: DocumentType, data: ProposalDocumentData): Promise<Blob> {
    return pdf(<ProposalPdf type={type} data={data} />).toBlob();
}
