export const DOCUMENT_DESIGN = {
    colors: {
        primary: '#064E3B',
        accent: '#10B981',
        ink: '#10231D',
        muted: '#52645E',
        surface: '#F0F7F4',
        rule: '#D6E4DF',
        white: '#FFFFFF',
    },
    pdf: { pagePadding: 42, bodySize: 10, footerSize: 8, titleSize: 24, headingSize: 13 },
    docx: { pageMargin: 840, headerDistance: 440, footerDistance: 440, contentWidth: 10230, bodySize: 20, titleSize: 48, headingSize: 26 },
} as const;

export const DOCUMENT_PRESENTATION = {
    proposal: { kicker: 'LGU DIGITAL HEALTH PARTNERSHIP', footerLabel: 'Generated for discussion' },
    quotation: { kicker: 'FORMAL COMMERCIAL ESTIMATE', footerLabel: 'Generated for discussion' },
    invitation: { kicker: 'PARTNERSHIP PRESENTATION', footerLabel: 'Generated for discussion' },
    'executive-summary': { kicker: 'EXECUTIVE DECISION BRIEF', footerLabel: 'Generated for discussion' },
} as const;
