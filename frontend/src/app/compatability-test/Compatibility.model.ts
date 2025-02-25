export interface Issue {
    Description: string;
    "Total Failing Elements": number;
    "Disability Affected": string;
    "WCAG Success Criteria": string;
    "WCAG Level": string;
}

export interface Suggestion {
    issue: string
    impact: string
    fix: string
    affected: string
}

export interface CompatabilityReport {
    success: boolean;
    url: string;
    "WCAG Score": number;
    "Compliance Status": string;
    "AI Suggestions": Suggestion[]
    Issues: {
        "Critical Issues": Issue[];
        "Serious Issues": Issue[];
        "Moderate Issues": Issue[];
        "Minor Issues": Issue[];
    };
}

export interface AISuggestions {
    "AI Suggestions": Suggestion[]
}
