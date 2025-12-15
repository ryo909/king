import { DICTIONARY, type ConversionMode } from './data';

function getRandomElement<T>(arr: T[]): T {
    return arr[Math.floor(Math.random() * arr.length)];
}

export function convertText(input: string, mode: ConversionMode = 'king'): string {
    if (!input) return '';

    // 1. Normalize: Normalize newlines, spacing (keep punctuation)
    // For now, just split by basic delimiters to handle sentence-by-sentence
    // but try to preserve the structure.
    const sentences = input.split(/([。\n？！?!]+)/).filter(s => s !== '');

    let result = '';
    const modeData = DICTIONARY[mode];

    // Sort phrases by length desc to ensure longest match wins
    const phraseKeys = Object.keys(modeData.phrases).sort((a, b) => b.length - a.length);

    for (let i = 0; i < sentences.length; i++) {
        let sentence = sentences[i];
        const nextPart = sentences[i + 1] || '';
        // split with capture group returns [text, delim, text, delim...]
        // So we process 'sentence' (text), and append 'nextPart' (delim) if it is a delim.
        // Actually, let's iterate and check if it's strictly punctuation.
        if (sentence.match(/^[。\n？！?!]+$/)) {
            result += sentence;
            continue;
        }

        let processed = false;

        // 2. Phrase Replacement (Exact/Partial Match)
        // We check if the sentence *contains* a phrase, or IS the phrase?
        // Spec implies "Phrase Replacement". Even partial.
        // But for "Greeting" it's exact. for "Urgent" it's partial?
        // Let's try Exact Full Match of the sentence first (trimmed).
        const trimmed = sentence.trim();

        // Exact match check
        // @ts-ignore
        if (modeData.phrases[trimmed]) {
            // Apply variation
            // @ts-ignore
            const candidates = modeData.phrases[trimmed];
            sentence = getRandomElement(candidates);
            processed = true;
        } else {
            // Partial match? 
            // "急いでやって" -> "急いで" match?
            // If we do partial match, we might break grammar.
            // Let's stick to simple "Contains" check for key keywords if exact fails?
            // Or just proceed to Grammar heuristics.

            // Let's try to match keywords from dictionary if they are long enough (>=2 chars)
            for (const key of phraseKeys) {
                if (key.length < 2) continue;
                if (sentence.includes(key)) {
                    // Replace the FIRST occurrence found?
                    // Be careful of multiple replacements.
                    // Simple approach: Replace the keyword with the converted phrase.
                    // "これ確認してください" -> "これ" + "確認せよ"
                    // @ts-ignore
                    const candidates = modeData.phrases[key] as string[];
                    const replacement = getRandomElement(candidates);
                    // Heuristic: If replacement ends with punctuation (。), and it's in the middle of sentence, strip it?
                    // Or just replace.
                    // Problem: "確認してください" -> "確認せよ。" (Dict has 。)
                    // If original was "確認してください、お願いします", result "確認せよ。、お願いします" -> weird.
                    // Strip trailing punctuation from replacement if original didn't have it?
                    // Too complex for MVP. Just replace.
                    sentence = sentence.replace(key, replacement);
                    processed = true;
                    break;
                }
            }
        }

        // 3. Sentence Ending Template (if not fully replaced or to ensure tone)
        // If we replaced a phrase, we might already have a "King" tone.
        // If not, we apply heuristics.
        if (!processed) {
            // Classify Type
            let type: 'question' | 'request' | 'default' = 'default';
            if (sentence.includes('?') || sentence.includes('？') || sentence.includes('ですか') || nextPart.includes('?')) {
                type = 'question';
            } else if (sentence.includes('ください') || sentence.includes('願い') || sentence.includes('して')) {
                type = 'request';
            }

            // Apply suffix if sentence doesn't end with a "Theme-like" ending
            // Simple check: does it end with typical endings?
            // King: "よ", "よ。", "る。", "た。", "だ。"
            // Ojou: "わ", "わ。", "の。", "しら。"

            // Heuristic: Strip generic endings (です/ます/だ) and append suffix
            let base = sentence.replace(/(?:です|ます|だ|である|ください|お願いします|致します|なります)+$/g, '');
            if (base.length === 0) base = sentence; // Safety

            // Pick suffix
            let list: string[] = modeData.suffixes.default;

            if (mode === 'king') {
                const s = modeData.suffixes as any;
                if (type === 'request') list = s.command;
                else if (type === 'question') list = s.question;
                else list = s.default;
            } else {
                const s = modeData.suffixes as any;
                if (type === 'request') list = s.request;
                else if (type === 'question') list = s.default; // Ojou basic question
                else list = s.default;
            }

            const suffix = getRandomElement(list);

            // Only apply if we stripped something or if it seems bare
            // "明日" -> "明日" + "である"
            sentence = base + suffix;
        }

        result += sentence;
    }

    return result;
}
