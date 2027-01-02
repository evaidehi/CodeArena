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
        if (response.status === 429) {
            throw makeError("QUOTA", "AI quota limit reached. Please wait a moment and try again.");
        }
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

async function callGeminiJson({ prompt, schema, temperature = 0.2 }) {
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
                contents: [{ role: "user", parts: [{ text: prompt }] }],
                generationConfig: {
                    temperature,
                    responseMimeType: "application/json",
                    responseSchema: schema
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
        if (response.status === 429) {
            throw makeError("QUOTA", "AI quota limit reached. Please wait a moment and try again.");
        }
        throw makeError("UPSTREAM", `Gemini returned ${response.status}: ${body.slice(0, 200)}`);
    }

    const data = await response.json().catch(() => null);
    const text = (data?.candidates?.[0]?.content?.parts || [])
        .map((part) => part.text || "")
        .join("");

    try {
        return JSON.parse(text);
    } catch {
        throw makeError("UPSTREAM", "Gemini returned an unreadable answer");
    }
}

const HINT_SCHEMA = {
    type: "OBJECT",
    properties: {
        title: { type: "STRING" },
        guidance: { type: "STRING" },
        nextQuestion: { type: "STRING" }
    },
    required: ["title", "guidance", "nextQuestion"]
};

async function getStepByStepHint({ problem, code, language, step = 1 }) {
    const safeStep = Math.min(3, Math.max(1, Number(step) || 1));
    const stepFocus =
        safeStep === 1
            ? "Step 1: Problem intuition and brute-force idea only."
            : safeStep === 2
              ? "Step 2: Optimal data structure or algorithm pattern."
              : "Step 3: Edge cases and time/space complexity check.";

    const prompt = [
        "You are a coding tutor on CodeArena giving a step-by-step hint.",
        `Problem: ${problem.title} (${problem.difficulty})`,
        `Description: ${problem.description}`,
        problem.constraints ? `Constraints: ${problem.constraints}` : "",
        `Language: ${LANGUAGE_NAMES[language] || language}`,
        code && code.trim() ? `Student's current attempt:\n\`\`\`\n${code}\n\`\`\`` : "",
        "",
        `Current focus: ${stepFocus}`,
        "STRICT RULES:",
        "- NEVER provide the full solution or complete working code.",
        "- Keep guidance to 2-3 short sentences.",
        "- End with one short thinking question in nextQuestion."
    ].filter(Boolean).join("\n");

    const parsed = await callGeminiJson({ prompt, schema: HINT_SCHEMA, temperature: 0.3 });
    return {
        step: safeStep,
        title: cleanText(parsed.title, `Hint Step ${safeStep}`, 80),
        guidance: cleanText(parsed.guidance, "Think about how to break the problem into smaller steps.", 600),
        nextQuestion: cleanText(parsed.nextQuestion, "What edge case should you check first?", 250)
    };
}

const EXPLAIN_SCHEMA = {
    type: "OBJECT",
    properties: {
        overview: { type: "STRING" },
        stepByStep: { type: "ARRAY", items: { type: "STRING" } },
        complexity: { type: "STRING" },
        keyTakeaway: { type: "STRING" }
    },
    required: ["overview", "stepByStep", "complexity", "keyTakeaway"]
};

async function explainUserCode({ problem, code, language }) {
    const prompt = [
        "You are a coding mentor on CodeArena explaining a student's code clearly.",
        `Problem: ${problem.title} (${problem.difficulty})`,
        `Language: ${LANGUAGE_NAMES[language] || language}`,
        "Student code:",
        "```",
        code,
        "```",
        "",
        "Explain what the code currently does in simple English.",
        "- overview: 1-2 sentences summarizing what the code does.",
        "- stepByStep: 2-5 short bullet points walking through the logic in order.",
        "- complexity: short Big-O time & space summary of this code.",
        "- keyTakeaway: 1 short sentence about its main strength or caveat."
    ].join("\n");

    const parsed = await callGeminiJson({ prompt, schema: EXPLAIN_SCHEMA, temperature: 0.2 });
    return {
        overview: cleanText(parsed.overview, "Explanation ready.", 500),
        stepByStep: cleanList(parsed.stepByStep, 5),
        complexity: cleanText(parsed.complexity, "Not clear", 120),
        keyTakeaway: cleanText(parsed.keyTakeaway, "", 300)
    };
}

const DEBUG_SCHEMA = {
    type: "OBJECT",
    properties: {
        rootCause: { type: "STRING" },
        whereItFails: { type: "STRING" },
        fixSuggestion: { type: "STRING" }
    },
    required: ["rootCause", "whereItFails", "fixSuggestion"]
};

async function debugUserCode({ problem, code, language, judgeError }) {
    const errorLines = [];
    if (judgeError && typeof judgeError === "object") {
        if (judgeError.verdict) errorLines.push(`Judge0 Verdict: ${judgeError.verdict}`);
        if (judgeError.reason) errorLines.push(`Reason: ${judgeError.reason}`);
        if (judgeError.compileMessage) errorLines.push(`Compiler Output: ${String(judgeError.compileMessage).slice(0, 800)}`);
        if (judgeError.runtimeMessage) errorLines.push(`Runtime Error: ${String(judgeError.runtimeMessage).slice(0, 800)}`);
        if (judgeError.failedTest && !judgeError.failedTest.isHidden) {
            const ft = judgeError.failedTest;
            errorLines.push(`Failed Visible Test #${ft.testNumber || 1}:`);
            if (ft.input !== undefined) errorLines.push(`Input: ${String(ft.input).slice(0, 300)}`);
            if (ft.expected !== undefined) errorLines.push(`Expected: ${String(ft.expected).slice(0, 300)}`);
            if (ft.got !== undefined) errorLines.push(`Your Output: ${String(ft.got).slice(0, 300)}`);
            if (ft.error) errorLines.push(`Error: ${String(ft.error).slice(0, 300)}`);
        }
    }

    const prompt = [
        "You are a debugging assistant on CodeArena.",
        `Problem: ${problem.title} (${problem.difficulty})`,
        `Description: ${problem.description}`,
        `Language: ${LANGUAGE_NAMES[language] || language}`,
        "Student code:",
        "```",
        code,
        "```",
        errorLines.length > 0 ? `\nReal Judge0 failure details:\n${errorLines.join("\n")}` : "\nNo Judge0 error attached; inspect the code for likely bugs.",
        "",
        "Rules:",
        "- Explain the root cause based on the Judge0 error/failed test above.",
        "- Do NOT paste a full replacement solution.",
        "- Keep each field concise (1-3 sentences)."
    ].join("\n");

    const parsed = await callGeminiJson({ prompt, schema: DEBUG_SCHEMA, temperature: 0.2 });
    return {
        rootCause: cleanText(parsed.rootCause, "Check how your code handles the failing input.", 500),
        whereItFails: cleanText(parsed.whereItFails, "Review boundary conditions and return values.", 500),
        fixSuggestion: cleanText(parsed.fixSuggestion, "Trace your code step-by-step on the failing test.", 500)
    };
}

const TEST_CASE_SCHEMA = {
    type: "OBJECT",
    properties: {
        testCases: {
            type: "ARRAY",
            items: {
                type: "OBJECT",
                properties: {
                    label: { type: "STRING" },
                    input: { type: "STRING" }
                },
                required: ["label", "input"]
            }
        }
    },
    required: ["testCases"]
};

async function generateTestCases({ problem }) {
    const prompt = [
        "Generate 3 useful test case INPUTS (edge cases or tricky cases) for this coding problem.",
        `Problem: ${problem.title} (${problem.difficulty})`,
        `Description: ${problem.description}`,
        problem.inputFormat ? `Input Format: ${problem.inputFormat}` : "",
        problem.constraints ? `Constraints: ${problem.constraints}` : "",
        "",
        "STRICT RULES:",
        "- Generate ONLY the raw stdin input strings matching the exact Input Format.",
        "- Do NOT include expected outputs or explanations in the input string.",
        "- Keep inputs small and valid within constraints."
    ].filter(Boolean).join("\n");

    const parsed = await callGeminiJson({ prompt, schema: TEST_CASE_SCHEMA, temperature: 0.4 });
    const raw = Array.isArray(parsed.testCases) ? parsed.testCases : [];
    const testCases = raw
        .filter((t) => t && typeof t.input === "string" && t.input.trim())
        .slice(0, 3)
        .map((t, idx) => ({
            label: cleanText(t.label, `Edge Case ${idx + 1}`, 60),
            input: t.input.trim().slice(0, 1000)
        }));

    return testCases;
}

async function mentorChat({ message, history = [], context = null }) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        throw makeError("MISSING_KEY", "GEMINI_API_KEY is not set");
    }

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;
    const contextLines = [];
    if (context && (context.page === "workspace" || context.page === "arena")) {
        contextLines.push(`Active page: ${context.page === "workspace" ? "Practice Workspace" : "Arena"}`);
        if (context.problemTitle) contextLines.push(`Problem: ${context.problemTitle}`);
        if (context.language) contextLines.push(`Language: ${LANGUAGE_NAMES[context.language] || context.language}`);
        if (context.lastVerdict) contextLines.push(`Last verdict: ${context.lastVerdict}`);
        if (context.lastError) contextLines.push(`Last error/output:\n${String(context.lastError).slice(0, 1500)}`);
        if (context.code) contextLines.push(`User code:\n\`\`\`${context.language || ""}\n${String(context.code).slice(0, 8000)}\n\`\`\``);
    } else {
        contextLines.push("Active page: General CodeArena page (no editor code attached).");
    }

    const historyText = (Array.isArray(history) ? history : [])
        .slice(-10)
        .map((m) => `${m.role === "assistant" ? "Mentor" : "Student"}: ${String(m.content || "").slice(0, 1500)}`)
        .join("\n\n");

    const prompt = `You are AI Mentor on CodeArena, a competitive programming platform.
Be concise, clear, and encouraging.
- When giving hints, guide step by step without dumping the entire final solution unless the student explicitly asks for an example snippet.
- When showing code, always use triple-backtick markdown code blocks with the language name (e.g. \`\`\`python).
- Never claim access to hidden test cases or reference solutions.

${contextLines.join("\n")}

${historyText ? `Recent conversation:\n${historyText}\n\n` : ""}Student: ${message}
Mentor:`;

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
            signal: controller.signal,
            body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }],
                generationConfig: { temperature: 0.35 }
            })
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

    const payload = await response.json();
    const reply = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!reply || typeof reply !== "string") {
        throw makeError("UPSTREAM", "Gemini returned an unreadable answer");
    }

    return reply.trim();
}

module.exports = {
    analyzeCode,
    getStepByStepHint,
    explainUserCode,
    debugUserCode,
    generateTestCases,
    mentorChat
};