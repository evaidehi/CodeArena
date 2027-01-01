// Sends the student's code to Google Gemini and returns a short structured review.

const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

const ANALYSIS_SCHEMA = {
    type: "OBJECT",
    properties: {
        isAccepted: { type: "BOOLEAN" },
        timeComplexity: { type: "STRING" },
        spaceComplexity: { type: "STRING" },
        effectivenessScore: { type: "INTEGER" },
        verdict: { type: "STRING" },
        summary: { type: "STRING" },
        strengths: { type: "ARRAY", items: { type: "STRING" } },
        improvements: { type: "ARRAY", items: { type: "STRING" } }
    },
    required: [
        "isAccepted",
        "timeComplexity",
        "spaceComplexity",
        "effectivenessScore",
        "verdict",
        "summary",
        "strengths",
        "improvements"
    ]
};

const LANGUAGE_NAMES = {
    javascript: "JavaScript",
    python: "Python",
    cpp: "C++",
    java: "Java"
};

function makeError(code, message) {
    const error = new Error(message);
    error.code = code;
    return error;
}

function cleanText(value, fallback, maxLength) {
    if (typeof value !== "string") return fallback;
    const text = value.trim();
    if (!text) return fallback;
    return text.slice(0, maxLength);
}

function cleanList(value, maxItems) {
    if (!Array.isArray(value)) return [];
    return value
        .filter((item) => typeof item === "string" && item.trim())
        .map((item) => item.trim().slice(0, 300))
        .slice(0, maxItems);
}

function buildPrompt({ problem, code, language }) {
    const constraints = problem.constraints ? `\nConstraints: ${problem.constraints}` : "";

    return [
        "You are a strict but helpful coding mentor on CodeArena.",
        "Analyze the student's code for the problem below.",
        "",
        `Problem title: ${problem.title}`,
        `Difficulty: ${problem.difficulty}`,
        `Problem description: ${problem.description}${constraints}`,
        `Language: ${LANGUAGE_NAMES[language] || language}`,
        "",
        "Student code:",
        "```",
        code,
        "```",
        "",
        "Rules:",
        "- Judge the code by reading it. The code is not executed here.",
        "- isAccepted: true only if the code is a complete, correct solution that would pass all tests for this problem. Otherwise false.",
        "- timeComplexity: Big-O time, for example O(n) or O(n log n).",
        "- spaceComplexity: Big-O extra space, for example O(1) or O(n).",
        "- effectivenessScore: whole number from 0 to 100. Consider correctness for this problem, efficiency compared with the best possible approach, and readability.",
        "- verdict: 3 to 6 words, for example \"Optimal solution\" or \"Works but slow\" or \"Incomplete or incorrect\".",
        "- summary: 2 or 3 short sentences in simple English.",
        "- strengths: 1 to 4 short points that the code does well.",
        "- improvements: 1 to 4 short points about correctness, speed, memory or readability.",
        "- Be honest. If the code looks incomplete or wrong for this problem, say so clearly.",
        "- Do not use markdown or code fences inside any value."
    ].join("\n");
}

async function analyzeCode({ problem, code, language }) {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
        throw makeError("MISSING_KEY", "GEMINI_API_KEY is not set");
    }

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 30000);

    let response;
    try {
        response = await fetch(url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "x-goog-api-key": apiKey
            },
            body: JSON.stringify({
                contents: [
                    {
                        role: "user",
                        parts: [{ text: buildPrompt({ problem, code, language }) }]
                    }
                ],
                generationConfig: {
                    temperature: 0.2,
                    responseMimeType: "application/json",
                    responseSchema: ANALYSIS_SCHEMA
                }
            }),
            signal: controller.signal
        });
    } catch (error) {
        throw makeError("UPSTREAM", error.name === "AbortError" ? "Gemini request timed out" : "Gemini request failed");
    } finally {
        clearTimeout(timer);
    }

    if (!response.ok) {
        const body = await response.text().catch(() => "");
        throw makeError("UPSTREAM", `Gemini returned ${response.status}: ${body.slice(0, 200)}`);
    }

    const data = await response.json().catch(() => null);
    const text = (data?.candidates?.[0]?.content?.parts || [])
        .map((part) => part.text || "")
        .join("");

    let parsed;
    try {
        parsed = JSON.parse(text);
    } catch {
        throw makeError("UPSTREAM", "Gemini returned an unreadable answer");
    }

    const rawScore = Number(parsed.effectivenessScore);
    const score = Number.isFinite(rawScore) ? Math.min(100, Math.max(0, Math.round(rawScore))) : 0;

    return {
        isAccepted: parsed.isAccepted === true,
        timeComplexity: cleanText(parsed.timeComplexity, "Not clear", 40),
        spaceComplexity: cleanText(parsed.spaceComplexity, "Not clear", 40),
        effectivenessScore: score,
        verdict: cleanText(parsed.verdict, "Analysis ready", 60),
        summary: cleanText(parsed.summary, "", 800),
        strengths: cleanList(parsed.strengths, 4),
        improvements: cleanList(parsed.improvements, 4)
    };
}

module.exports = { analyzeCode };