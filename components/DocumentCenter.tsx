import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { ProposalSnapshot } from '../features/proposal/types';
import {
    buildProposalDocumentData,
    createDocumentPackageFileName,
    createDocumentFileName,
    createInitialDocumentFields,
    validateDocumentData,
    validateDocumentPackage,
} from '../documents/documentData';
import { renderDocumentPackage, type DocumentRenderer } from '../documents/package';
import { createSessionReference } from '../documents/reference';
import type { DocumentFields, DocumentType, ProposalDocumentData } from '../documents/types';
import { DocumentPreview } from './DocumentPreview';

type Renderer = DocumentRenderer;
type PackageRenderer = (data: ProposalDocumentData, renderPdf: Renderer, renderDocx: Renderer) => Promise<Blob>;

interface DocumentCenterProps {
    isOpen: boolean;
    snapshot: ProposalSnapshot | null;
    onClose: () => void;
    renderPdf?: Renderer;
    renderDocx?: Renderer;
    renderPackage?: PackageRenderer;
}

const defaultPdfRenderer: Renderer = async (type, data) => (await import('../documents/renderers/pdf')).renderDocumentPdf(type, data);
const defaultDocxRenderer: Renderer = async (type, data) => (await import('../documents/renderers/docx')).renderDocumentDocx(type, data);

const templateLabels: Array<[DocumentType, string]> = [
    ['proposal', 'Proposal'],
    ['quotation', 'Quotation'],
    ['invitation', 'Invitation'],
    ['executive-summary', 'Executive Summary'],
];

function downloadBlob(blob: Blob, fileName: string) {
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = fileName;
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 0);
}

export function DocumentCenter({
    isOpen,
    snapshot,
    onClose,
    renderPdf = defaultPdfRenderer,
    renderDocx = defaultDocxRenderer,
    renderPackage = renderDocumentPackage,
}: DocumentCenterProps) {
    const [mounted, setMounted] = useState(false);
    const [type, setType] = useState<DocumentType>('proposal');
    const initialFieldDefaults = useMemo(() => ({
        signatoryName: import.meta.env.VITE_DOCUMENT_SIGNATORY_NAME || '',
        signatoryTitle: import.meta.env.VITE_DOCUMENT_SIGNATORY_TITLE || '',
    }), []);
    const [fields, setFields] = useState<DocumentFields>(() => createInitialDocumentFields(initialFieldDefaults));
    const [reference, setReference] = useState(() => createSessionReference());
    const [isDirty, setIsDirty] = useState(false);
    const [confirmClose, setConfirmClose] = useState(false);
    const [exporting, setExporting] = useState<'pdf' | 'docx' | 'package' | null>(null);
    const [exportError, setExportError] = useState('');
    const panelRef = useRef<HTMLDivElement>(null);
    const closeButtonRef = useRef<HTMLButtonElement>(null);
    const isDirtyRef = useRef(isDirty);
    const confirmCloseRef = useRef(confirmClose);
    const fieldRefs = useRef<Partial<Record<keyof DocumentFields, HTMLElement>>>({});

    isDirtyRef.current = isDirty;
    confirmCloseRef.current = confirmClose;

    useEffect(() => {
        setMounted(true);
        return () => setMounted(false);
    }, []);

    useEffect(() => {
        if (!isOpen) return;
        setType('proposal');
        setFields(createInitialDocumentFields(initialFieldDefaults));
        setReference(createSessionReference());
        setIsDirty(false);
        setConfirmClose(false);
        setExportError('');
    }, [initialFieldDefaults, isOpen, snapshot?.location.locationId]);

    const data = useMemo(
        () => snapshot ? buildProposalDocumentData(snapshot, fields, new Date(), reference) : null,
        [fields, reference, snapshot],
    );
    const errors = data ? validateDocumentData(type, data) : [];
    const packageErrors = data ? validateDocumentPackage(data) : [];
    const errorsByField = new Map(errors.map((error) => [error.field, error]));

    const updateField = (field: keyof DocumentFields, value: string) => {
        setFields((current) => ({ ...current, [field]: value }));
        setIsDirty(true);
        setExportError('');
    };

    const fieldProps = (field: keyof DocumentFields) => {
        const error = errorsByField.get(field);
        return {
            id: `document-field-${field}`,
            ref: (element: HTMLElement | null) => {
                if (element) fieldRefs.current[field] = element;
                else delete fieldRefs.current[field];
            },
            'aria-invalid': error ? true : undefined,
            'aria-describedby': error ? `document-field-${field}-error` : undefined,
        };
    };

    const requestClose = () => {
        if (isDirty) setConfirmClose(true);
        else onClose();
    };

    useEffect(() => {
        if (!isOpen || !mounted || !snapshot) return;
        const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        closeButtonRef.current?.focus();

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                event.preventDefault();
                if (confirmCloseRef.current) setConfirmClose(false);
                else if (isDirtyRef.current) setConfirmClose(true);
                else onClose();
                return;
            }
            if (event.key !== 'Tab' || !panelRef.current) return;
            const focusable = Array.from(panelRef.current.querySelectorAll<HTMLElement>(
                'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
            )).filter((element) => !element.hasAttribute('disabled'));
            if (!focusable.length) return;
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('keydown', handleKeyDown);
            document.body.style.overflow = previousOverflow;
            previouslyFocused?.focus();
        };
    }, [isOpen, mounted, onClose, snapshot]);

    const exportDocument = async (format: 'pdf' | 'docx') => {
        if (errors.length) {
            fieldRefs.current[errors[0].field]?.focus();
            return;
        }
        setExporting(format);
        setExportError('');
        try {
            const renderer = format === 'pdf' ? renderPdf : renderDocx;
            const blob = await renderer(type, data);
            downloadBlob(blob, createDocumentFileName(type, data, format));
        } catch {
            setExportError(`The ${format === 'pdf' ? 'PDF' : 'Word'} document could not be generated. Please retry.`);
        } finally {
            setExporting(null);
        }
    };

    const exportCompletePackage = async () => {
        if (packageErrors.length) return;
        setExporting('package');
        setExportError('');
        try {
            const blob = await renderPackage(data, renderPdf, renderDocx);
            downloadBlob(blob, createDocumentPackageFileName(data));
        } catch {
            setExportError('The complete document package could not be generated. Please retry.');
        } finally {
            setExporting(null);
        }
    };

    const fieldClass = 'mt-1 w-full border border-slate-600 bg-slate-950 px-3 py-2 text-white focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/30';

    if (!isOpen || !mounted || !snapshot || !data) return null;

    const documentCenter = (
        <div ref={panelRef} className="fixed inset-0 z-[100] bg-black/85 p-3 md:p-6" role="dialog" aria-modal="true" aria-labelledby="document-center-title">
            <div className="mx-auto flex h-full max-w-screen-2xl flex-col overflow-hidden bg-slate-900 shadow-2xl">
                <header className="flex items-center justify-between border-b border-white/10 px-5 py-4">
                    <div><p className="text-xs font-bold uppercase text-emerald-400">Local generation only</p><h2 id="document-center-title" className="text-xl font-black text-white">Generate Documents</h2></div>
                    <button ref={closeButtonRef} type="button" onClick={requestClose} aria-label="Close document center" className="h-10 w-10 text-2xl text-slate-300"><i className="ph ph-x" aria-hidden="true" /></button>
                </header>

                <div className="grid min-h-0 flex-1 grid-rows-2 lg:grid-cols-[420px_1fr] lg:grid-rows-1">
                    <aside className="min-h-0 overflow-y-auto border-r border-white/10 p-5">
                        <div className="grid grid-cols-2 gap-2" role="tablist" aria-label="Document template">
                            {templateLabels.map(([value, label]) => <button key={value} type="button" role="tab" aria-selected={type === value} onClick={() => setType(value)} className={`border px-3 py-2 text-sm font-bold ${type === value ? 'border-emerald-400 bg-emerald-500/15 text-emerald-300' : 'border-white/10 text-slate-300'}`}>{label}</button>)}
                        </div>

                        <div className="mt-6 space-y-4">
                            <label className="block text-sm text-slate-300">Recipient name<input {...fieldProps('recipientName')} className={fieldClass} value={fields.recipientName} onChange={(event) => updateField('recipientName', event.target.value)} /></label>
                            <label className="block text-sm text-slate-300">Recipient office<input {...fieldProps('recipientOffice')} className={fieldClass} value={fields.recipientOffice} onChange={(event) => updateField('recipientOffice', event.target.value)} /></label>
                            <div className="grid grid-cols-2 gap-2" aria-label="Recipient office presets">
                                {['Office of the Mayor', 'Office of the Governor', 'Municipal Health Office', 'Provincial Health Office'].map((office) => <button key={office} type="button" onClick={() => updateField('recipientOffice', office)} className="border border-white/10 px-2 py-2 text-xs text-slate-300 hover:border-emerald-400 hover:text-emerald-300">{office}</button>)}
                            </div>
                            <label className="block text-sm text-slate-300">Signatory name<input {...fieldProps('signatoryName')} className={fieldClass} value={fields.signatoryName} onChange={(event) => updateField('signatoryName', event.target.value)} /></label>
                            <label className="block text-sm text-slate-300">Signatory title<input {...fieldProps('signatoryTitle')} className={fieldClass} value={fields.signatoryTitle} onChange={(event) => updateField('signatoryTitle', event.target.value)} /></label>
                            {type === 'proposal' && <label className="block text-sm text-slate-300">Proposal introduction<textarea {...fieldProps('introductoryMessage')} rows={4} className={fieldClass} value={fields.introductoryMessage} onChange={(event) => updateField('introductoryMessage', event.target.value)} placeholder={`Sofia Technology proposes a digital health access program for ${snapshot.location.municipalityDistrict}...`} /></label>}
                            {type === 'quotation' && <>
                                <label className="block text-sm text-slate-300">Quotation subject<input {...fieldProps('subject')} className={fieldClass} value={fields.subject} onChange={(event) => updateField('subject', event.target.value)} placeholder={`Digital health coverage for ${snapshot.location.municipalityDistrict}`} /></label>
                                <label className="block text-sm text-slate-300">Quotation validity in days<input {...fieldProps('quotationValidityDays')} inputMode="numeric" className={fieldClass} value={fields.quotationValidityDays} onChange={(event) => updateField('quotationValidityDays', event.target.value)} /></label>
                                <label className="block text-sm text-slate-300">Inclusions<textarea {...fieldProps('inclusions')} rows={3} className={fieldClass} value={fields.inclusions} onChange={(event) => updateField('inclusions', event.target.value)} /></label>
                                <label className="block text-sm text-slate-300">Exclusions<textarea {...fieldProps('exclusions')} rows={3} className={fieldClass} value={fields.exclusions} onChange={(event) => updateField('exclusions', event.target.value)} /></label>
                                <label className="block text-sm text-slate-300">Payment notes<textarea {...fieldProps('paymentNotes')} rows={3} className={fieldClass} value={fields.paymentNotes} onChange={(event) => updateField('paymentNotes', event.target.value)} /></label>
                            </>}
                            {type === 'invitation' && <>
                                <label className="block text-sm text-slate-300">Meeting purpose<input {...fieldProps('meetingPurpose')} className={fieldClass} value={fields.meetingPurpose} onChange={(event) => updateField('meetingPurpose', event.target.value)} /></label>
                                <label className="block text-sm text-slate-300">Proposed meeting date<input {...fieldProps('meetingDate')} type="date" className={fieldClass} value={fields.meetingDate} onChange={(event) => updateField('meetingDate', event.target.value)} /></label>
                                <label className="block text-sm text-slate-300">Meeting venue<input {...fieldProps('meetingVenue')} className={fieldClass} value={fields.meetingVenue} onChange={(event) => updateField('meetingVenue', event.target.value)} /></label>
                                <label className="block text-sm text-slate-300">Contact details<input {...fieldProps('contactDetails')} className={fieldClass} value={fields.contactDetails} onChange={(event) => updateField('contactDetails', event.target.value)} /></label>
                            </>}
                        </div>

                        {errors.length > 0 && <ul className="mt-5 text-sm text-amber-300" role="alert">{errors.map((error) => <li id={`document-field-${error.field}-error`} key={error.field}>{error.message}</li>)}</ul>}
                        {exportError && <p className="mt-4 text-sm text-red-300" role="alert">{exportError}</p>}
                        <div className="mt-6 grid grid-cols-2 gap-3">
                            <button type="button" disabled={exporting !== null} onClick={() => exportDocument('pdf')} className="bg-emerald-500 px-3 py-3 font-bold text-slate-950 disabled:opacity-40">{exporting === 'pdf' ? 'Generating...' : 'Export PDF'}</button>
                            <button type="button" disabled={exporting !== null} onClick={() => exportDocument('docx')} className="border border-emerald-400 px-3 py-3 font-bold text-emerald-300 disabled:opacity-40">{exporting === 'docx' ? 'Generating...' : 'Export Word'}</button>
                        </div>
                        <button type="button" disabled={packageErrors.length > 0 || exporting !== null} onClick={exportCompletePackage} className="mt-3 w-full border border-sky-400 bg-sky-500/10 px-3 py-3 font-bold text-sky-200 disabled:opacity-40">{exporting === 'package' ? 'Generating package...' : 'Export Complete Package'}</button>
                        <p className="mt-4 text-xs leading-5 text-slate-500">Files are generated on this device and are not saved, uploaded, approved, or signed by the application.</p>
                    </aside>
                    <main className="min-h-0 overflow-y-auto bg-slate-800 p-4 md:p-8"><DocumentPreview type={type} data={data} /></main>
                </div>
            </div>

            {confirmClose && <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/70 p-4"><div className="max-w-sm bg-slate-900 p-6 text-center shadow-xl"><h3 className="text-xl font-black text-white">Discard document details?</h3><p className="mt-2 text-sm text-slate-400">These fields exist only in this browser session.</p><div className="mt-6 flex justify-center gap-3"><button type="button" onClick={() => setConfirmClose(false)} className="border border-white/15 px-4 py-2 text-white">Keep editing</button><button type="button" onClick={onClose} className="bg-red-500 px-4 py-2 font-bold text-white">Discard and close</button></div></div></div>}
        </div>
    );

    return createPortal(documentCenter, document.body);
}
