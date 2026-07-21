import React from 'react';
import { DOCUMENT_PRESENTATION } from '../documents/design';
import { buildDocumentSections } from '../documents/templates';
import type { DocumentSection, DocumentType, ProposalDocumentData } from '../documents/types';

function PreviewMetadata({ rows }: { rows: Array<[string, string]> }) {
    return <dl className="mt-5 grid grid-cols-1 gap-px overflow-hidden border border-[#D6E4DF] bg-[#D6E4DF] text-xs sm:grid-cols-2">
        {rows.map(([label, value]) => <div key={`${label}-${value}`} className="min-w-0 bg-white px-4 py-3"><dt className="text-[10px] font-bold uppercase text-[#52645E]">{label}</dt><dd className="mt-1 break-words font-semibold text-[#10231D]">{value || 'Not specified'}</dd></div>)}
    </dl>;
}

function PreviewMetrics({ items }: Extract<DocumentSection, { kind: 'metrics' }>) {
    return <div className="mt-5 grid grid-cols-1 bg-[#10B981] sm:grid-cols-3" aria-label="Key proposal metrics">
        {items.map((item) => <div key={item.label} className="border-b border-[#064E3B]/20 px-4 py-4 last:border-0 sm:border-b-0 sm:border-r sm:last:border-r-0"><p className="text-[10px] font-bold uppercase text-[#064E3B]">{item.label}</p><p className="mt-1 break-words text-lg font-black text-[#10231D]">{item.value}</p></div>)}
    </div>;
}

function PreviewTable({ section }: { section: Extract<DocumentSection, { kind: 'table' }> }) {
    return <div className="mt-4 overflow-x-auto"><table className="w-full border-collapse text-left text-xs"><thead><tr>{section.headers.map((header, index) => <th key={header} className={`bg-[#064E3B] p-3 font-bold text-white ${index > 0 ? 'text-right' : ''}`}>{header}</th>)}</tr></thead><tbody>{section.rows.map((row, rowIndex) => <tr key={rowIndex} className={rowIndex % 2 ? 'bg-[#F0F7F4]' : 'bg-white'}>{row.map((cell, cellIndex) => <td key={cellIndex} className={`border-b border-[#D6E4DF] p-3 text-[#10231D] ${cellIndex > 0 ? 'text-right font-semibold' : ''}`}>{cell}</td>)}</tr>)}</tbody></table></div>;
}

function PreviewSection({ section }: { section: DocumentSection }) {
    if (section.kind === 'heading') return section.level === 1 ? <h2 className="text-3xl font-black leading-tight text-white">{section.text}</h2> : <h3 className="mt-7 flex items-center gap-2 text-sm font-black uppercase text-[#064E3B]"><span className="h-4 w-1 bg-[#10B981]" aria-hidden="true" />{section.text}</h3>;
    if (section.kind === 'paragraph') return <p className="mt-3 text-sm leading-6 text-[#334A42]">{section.text}</p>;
    if (section.kind === 'metadata' || section.kind === 'keyValues') return <PreviewMetadata rows={section.rows} />;
    if (section.kind === 'metrics') return <PreviewMetrics {...section} />;
    if (section.kind === 'table') return <PreviewTable section={section} />;
    if (section.kind === 'total') return <div className="mt-5 border-l-4 border-[#10B981] bg-[#064E3B] px-5 py-4 text-white"><p className="text-[10px] font-bold uppercase text-emerald-200">{section.label}</p><p className="mt-1 text-xl font-black">{section.value}</p>{section.supportingText && <p className="mt-1 text-xs text-emerald-100">{section.supportingText}</p>}</div>;
    if (section.kind === 'agenda') return <div className="mt-5"><p className="text-[10px] font-black uppercase text-[#52645E]">Proposed agenda</p><ol className="mt-2 grid gap-2">{section.items.map((item, index) => <li key={item} className="flex gap-3 bg-[#F0F7F4] px-4 py-3 text-sm text-[#10231D]"><span className="font-black text-[#087F5B]">{String(index + 1).padStart(2, '0')}</span>{item}</li>)}</ol></div>;
    if (section.kind === 'note') return <p className="mt-5 border-l-4 border-[#10B981] bg-[#F0F7F4] p-4 text-xs leading-5 text-[#52645E]">{section.text}</p>;
    if (section.kind === 'acceptance') return <div className="mt-8 border border-[#D6E4DF] p-5"><p className="text-xs font-black uppercase text-[#064E3B]">{section.heading}</p><div className="mt-8 grid grid-cols-2 gap-6">{section.lines.map((line) => <div key={line} className="border-t border-[#52645E] pt-2 text-xs text-[#52645E]">{line}</div>)}</div></div>;
    return <div className="mt-10 w-3/5 border-t border-[#52645E] pt-2 text-sm"><p className="font-bold text-[#10231D]">{section.name}</p><p className="text-[#52645E]">{section.title}</p></div>;
}

export function DocumentPreview({ type, data }: { type: DocumentType; data: ProposalDocumentData }) {
    const presentation = DOCUMENT_PRESENTATION[type];
    const [title, ...sections] = buildDocumentSections(type, data);
    return (
        <article className="mx-auto min-h-[900px] max-w-[794px] bg-white text-[#10231D] shadow-xl" aria-label="Document preview">
            <header className="bg-[#064E3B] px-8 py-8">
                <div className="mb-8 flex items-start justify-between gap-5"><div><p className="text-sm font-black tracking-normal text-white">SOFIA TECHNOLOGY</p><p className="mt-1 text-[10px] font-bold uppercase text-[#6EE7B7]">{presentation.kicker}</p></div><p className="text-right text-[10px] text-emerald-100">{data.reference}<br />{data.generatedDate}<br />Live data retrieved {new Date(data.dataRetrievedAt).toLocaleString()}</p></div>
                <PreviewSection section={title} />
                <p className="mt-3 text-sm text-emerald-100">{data.location.municipalityDistrict}, {data.location.provinceCity}</p>
            </header>
            <div className="px-8 py-7">{sections.map((section, index) => <PreviewSection key={`${section.kind}-${index}`} section={section} />)}</div>
            <footer className="mx-8 flex items-center justify-between border-t border-[#D6E4DF] py-4 text-[10px] text-[#52645E]"><span>{data.reference}</span><span>{presentation.footerLabel}</span><span>Sofia Technology</span></footer>
        </article>
    );
}
