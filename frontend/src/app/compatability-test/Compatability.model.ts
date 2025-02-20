export interface Issue {
    Description: string;
    "Total Failing Elements": number;
    "Disability Affected": string;
    "WCAG Success Criteria": string;
    "WCAG Level": string;
}

export interface CompatabilityReport {
    url: string;
    "WCAG Score": number;
    "Compliance Status": string;
    "AI Suggestions": string;
    Issues: {
        "Critical Issues": Issue[];
        "Serious Issues": Issue[];
        "Moderate Issues": Issue[];
        "Minor Issues": Issue[];
    };
}
