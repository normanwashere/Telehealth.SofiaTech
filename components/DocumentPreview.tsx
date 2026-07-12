import React from 'react';
import { buildDocumentSections } from '../documents/templates';
import type { DocumentSection, DocumentType, ProposalDocumentData } from '../documents/types';

function PreviewSection({ section }: { section: DocumentSection }) {
    if (section.kind === 'heading') return section.level === 1 ? <h2 className="text-2xl font-black text-slate-950">{section.text}</h2> : <h3 className="mt-6 text-lg font-bold text-emerald-800">{section.text}</h3>;
    if (section.kind === 'paragraph') return <p className="mt-3 text-sm leading-6 text-slate-700">{section.text}</p>;
    if (section.kind === 'note') return <p className="mt-4 bg-slate-100 p-3 text-xs leading-5 text-slate-600">{section.text}</p>;
    if (section.kind === 'keyValues') return <dl className="mt-4 grid gap-2 text-sm">{section.rows.map(([label, value]) => <div key={`${label}-${value}`} className="grid grid-cols-[140px_1fr] border-b border-slate-200 py-2"><dt className="text-slate-500">{label}</dt><dd className="font-semibold text-slate-900">{value}</dd></div>)}</dl>;
    if (section.kind === 'table') return <div className="mt-4 overflow-x-auto"><table className="w-full border-collapse text-left text-xs"><thead><tr>{section.headers.map((header) => <th key={header} className="border border-slate-300 bg-slate-100 p-2">{header}</th>)}</tr></thead><tbody>{section.rows.map((row, rowIndex) => <tr key={rowIndex}>{row.map((cell, cellIndex) => <td key={cellIndex} className="border border-slate-300 p-2">{cell}</td>)}</tr>)}</tbody></table></div>;
    return <div className="mt-10 border-t border-slate-600 pt-2 text-sm"><p className="font-bold">{section.name}</p><p>{section.title}</p></div>;
}

export function DocumentPreview({ type, data }: { type: DocumentType; data: ProposalDocumentData }) {
    return (
        <article className="mx-auto min-h-[720px] max-w-[720px] bg-white p-8 text-slate-900 shadow-xl" aria-label="Document preview">
            <p className="mb-6 text-xs font-bold uppercase text-emerald-700">Sofia Technology | LGU Digital Health Partnership</p>
            {buildDocumentSections(type, data).map((section, index) => <PreviewSection key={`${section.kind}-${index}`} section={section} />)}
        </article>
    );
}
