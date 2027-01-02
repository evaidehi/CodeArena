// Runs the student's code on all test cases (visible and hidden) using Judge0.
// Judge0 returns the real verdict. AI review does not decide pass or fail.

const pool = require("../config/db");
const { buildProgram } = require("./judgeWrappers");
const { getReferenceSolution } = require("./referenceSolutions");

// Preferred Judge0 language ids, newest first. The first one that the running
// Judge0 supports is used.
const LANGUAGE_PREFS = {
    javascript: [102, 97, 93, 63],
    python: [113, 109, 100, 92, 71],
    cpp: [105, 54],
    java: [91, 62]
};

const PENDING_STATUS_IDS = [1, 2];
const POLL_INTERVAL_MS = 700;
const MAX_WAIT_MS = 45000;
const REQUEST_TIMEOUT_MS = 15000;

function makeError(code, message) {
    const error = new Error(message);
    error.code = code;
    return error;
}

function getConfig() {
    const baseUrl = (process.env.JUDGE0_URL || "http://localhost:2358").replace(/\/+$/, "");
    const headers = { "Content-Type": "application/json" };
    if (process.env.JUDGE0_AUTH_TOKEN) {
        headers["X-Auth-Token"] = process.env.JUDGE0_AUTH_TOKEN;
    }
    return { baseUrl, headers };
}

async function judgeRequest(url, options) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    let response;
    try {
        response = await fetch(url, { ...options, signal: controller.signal });
    } catch (error) {
        throw makeError(
            "JUDGE_UNAVAILABLE",
            error.name === "AbortError" ? "Judge0 did not answer in time" : "Could not reach Judge0"
        );
    } finally {
        clearTimeout(timer);
    }

    if (!response.ok) {
        const body = await response.text().catch(() => "");
        throw makeError("JUDGE_ERROR", `Judge0 returned ${response.status}: ${body.slice(0, 200)}`);
    }

    return response.json().catch(() => null);
}

// Finds the best language id that this Judge0 instance supports.
async function resolveLanguageIds() {
    const { baseUrl, headers } = getConfig();
    const languages = await judgeRequest(`${baseUrl}/languages`, { method: "GET", headers });

    if (!Array.isArray(languages)) {
        throw makeError("JUDGE_ERROR", "Judge0 returned an unreadable language list");
    }

    const available = new Set(languages.map((item) => Number(item.id)));
    const resolved = {};

    for (const [language, prefs] of Object.entries(LANGUAGE_PREFS)) {
        const found = prefs.find((id) => available.has(id));
        if (found) resolved[language] = found;
    }

    return resolved;
}

function normalizeOutput(value) {
    return String(value === null || value === undefined ? "" : value)
        .replace(/\r\n/g, "\n")
        .trim();
}

function firstLines(text, maxLength) {
    const clean = normalizeOutput(text);
    if (!clean) return "";
    return clean.slice(0, maxLength);
}

async function submitAndPollBatch(submissions) {
    const { baseUrl, headers } = getConfig();
    const created = await judgeRequest(`${baseUrl}/submissions/batch?base64_encoded=false`, {
        method: "POST",
        headers,
        body: JSON.stringify({ submissions })
    });

    const tokens = Array.isArray(created)
        ? created.map((item) => item && item.token).filter(Boolean)
        : [];

    if (tokens.length !== submissions.length) {
        throw makeError("JUDGE_ERROR", "Judge0 did not accept the batch");
    }

    const deadline = Date.now() + MAX_WAIT_MS;

    while (Date.now() < deadline) {
        const polled = await judgeRequest(
            `${baseUrl}/submissions/batch?tokens=${encodeURIComponent(tokens.join(","))}&base64_encoded=false`,
            { method: "GET", headers }
        );

        const batch = polled && Array.isArray(polled.submissions) ? polled.submissions : null;
        if (!batch || batch.length !== tokens.length) {
            throw makeError("JUDGE_ERROR", "Judge0 returned an unreadable batch");
        }

        const allDone = batch.every(
            (item) => item && item.status && !PENDING_STATUS_IDS.includes(Number(item.status.id))
        );

        if (allDone) {
            return batch;
        }

        await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));
    }

    throw makeError("JUDGE_ERROR", "Judge0 took too long to check the code");
}

function verdictFromStatusId(statusId) {
    if (statusId === 6) return "Compile Error";
    if (statusId === 5) return "Time Limit Exceeded";
    if (statusId >= 7 && statusId <= 14) return "Runtime Error";
    return null;
}

// Runs code on either a custom input (against the backend reference solution)
// or the problem's visible sample test cases. Does not save a submission or award XP.
async function runSample({ problem, code, language, customInput }) {
    const program = buildProgram(problem.slug, language, code);
    if (!program) {
        throw makeError("UNSUPPORTED", "This problem does not have a real code checker yet.");
    }

    const languageIds = await resolveLanguageIds();
    const languageId = languageIds[language];
    if (!languageId) {
        throw makeError("JUDGE_ERROR", `Judge0 does not support ${language} right now`);
    }

    const hasCustom = typeof customInput === "string" && customInput.trim().length > 0;

    if (hasCustom) {
        const refCode = getReferenceSolution(problem.slug);
        if (!refCode) {
            throw makeError("UNSUPPORTED", "This problem does not have a reference solution yet.");
        }

        const refProgram = buildProgram(problem.slug, "javascript", refCode);
        const refLangId = languageIds.javascript;
        if (!refProgram || !refLangId) {
            throw makeError("JUDGE_ERROR", "Reference checker is unavailable right now.");
        }

        const results = await submitAndPollBatch([
            {
                language_id: languageId,
                source_code: program,
                stdin: customInput,
                cpu_time_limit: 2,
                wall_time_limit: 5,
                memory_limit: 128000
            },
            {
                language_id: refLangId,
                source_code: refProgram,
                stdin: customInput,
                cpu_time_limit: 2,
                wall_time_limit: 5,
                memory_limit: 128000
            }
        ]);

        const userResult = results[0];
        const refResult = results[1];

        const refStatusId = Number(refResult && refResult.status && refResult.status.id);
        const refOutput = normalizeOutput(refResult && refResult.stdout);
        const badInput = refStatusId !== 3 || !refOutput;
        const expected = badInput ? null : refOutput;

        const userStatusId = Number(userResult && userResult.status && userResult.status.id);
        const userOutput = normalizeOutput(userResult && userResult.stdout);
        const time = Math.round((Number(userResult && userResult.time) || 0) * 1000) / 1000;
        const memory = Number(userResult && userResult.memory) || 0;

        let compileMessage = "";
        let runtimeMessage = "";
        if (userStatusId === 6) {
            compileMessage = firstLines(userResult.compile_output || userResult.message, 600);
        } else if (userStatusId >= 7 && userStatusId <= 14) {
            runtimeMessage = firstLines(userResult.stderr || userResult.message, 400);
        }

        const errorVerdict = verdictFromStatusId(userStatusId);
        const passed = !badInput && !errorVerdict && userOutput === expected;

        let verdict = passed ? "Accepted" : "Wrong Answer";
        if (errorVerdict) verdict = errorVerdict;
        else if (badInput) verdict = "Check the input format";

        return {
            isCustom: true,
            verdict,
            passed,
            passedCount: passed ? 1 : 0,
            totalCount: 1,
            time,
            memory,
            compileMessage,
            runtimeMessage,
            message: badInput
                ? "Check the input format"
                : passed
                    ? "Custom testcase passed."
                    : errorVerdict || "Your output does not match expected output.",
            results: [
                {
                    id: "custom",
                    label: "Custom Testcase",
                    input: customInput,
                    expected,
                    output: userOutput,
                    passed,
                    error: compileMessage || runtimeMessage || (badInput ? "Check the input format" : "")
                }
            ]
        };
    }

    const caseResult = await pool.query(
        `SELECT id, input, expected_output
         FROM test_cases
         WHERE problem_id = $1 AND is_hidden = FALSE
         ORDER BY order_index ASC NULLS LAST, id ASC`,
        [problem.id]
    );

    const testCases = caseResult.rows;
    if (testCases.length === 0) {
        throw makeError("UNSUPPORTED", "This problem has no sample test cases yet.");
    }

    const results = await submitAndPollBatch(
        testCases.map((testCase) => ({
            language_id: languageId,
            source_code: program,
            stdin: testCase.input,
            expected_output: testCase.expected_output,
            cpu_time_limit: 2,
            wall_time_limit: 5,
            memory_limit: 128000
        }))
    );

    let passedCount = 0;
    let maxTime = 0;
    let maxMemory = 0;
    let compileMessage = "";
    let runtimeMessage = "";
    let firstErrorVerdict = null;

    const itemResults = results.map((result, index) => {
        const testCase = testCases[index];
        const statusId = Number(result && result.status && result.status.id);
        const time = Number(result && result.time) || 0;
        const memory = Number(result && result.memory) || 0;

        if (time > maxTime) maxTime = time;
        if (memory > maxMemory) maxMemory = memory;

        const errorVerdict = verdictFromStatusId(statusId);
        if (errorVerdict && !firstErrorVerdict) firstErrorVerdict = errorVerdict;

        if (statusId === 6 && !compileMessage) {
            compileMessage = firstLines(result.compile_output || result.message, 600);
        } else if (statusId >= 7 && statusId <= 14 && !runtimeMessage) {
            runtimeMessage = firstLines(result.stderr || result.message, 400);
        }

        const output = normalizeOutput(result && result.stdout);
        const expected = normalizeOutput(testCase.expected_output);
        const ok = !errorVerdict && output === expected;
        if (ok) passedCount += 1;

        return {
            id: testCase.id,
            label: `Case ${index + 1}`,
            input: testCase.input,
            expected,
            output,
            passed: ok,
            error: errorVerdict || ""
        };
    });

    const allPassed = passedCount === testCases.length && !firstErrorVerdict;
    const verdict = firstErrorVerdict || (allPassed ? "Accepted" : "Wrong Answer");

    return {
        isCustom: false,
        verdict,
        passed: allPassed,
        passedCount,
        totalCount: testCases.length,
        time: Math.round(maxTime * 1000) / 1000,
        memory: maxMemory,
        compileMessage,
        runtimeMessage,
        message: allPassed
            ? "All sample test cases passed."
            : firstErrorVerdict || "Some sample test cases failed.",
        results: itemResults
    };
}

// Runs code against every test case of the problem. Returns the real verdict.
async function runJudge({ problem, code, language }) {
    const wrapped = buildProgram(problem.slug, language, code);
    const program = wrapped || String(code || "").replace(/\r\n/g, "\n");
    if (!program.trim()) {
        throw makeError("UNSUPPORTED", "Write some code first.");
    }

    const caseResult = await pool.query(
        `SELECT input, expected_output, is_hidden
         FROM test_cases
         WHERE problem_id = $1
         ORDER BY is_hidden ASC, order_index ASC NULLS LAST, id ASC`,
        [problem.id]
    );

    const testCases = caseResult.rows;
    if (testCases.length === 0) {
        throw makeError("UNSUPPORTED", "This problem has no test cases yet.");
    }

    const languageIds = await resolveLanguageIds();
    const languageId = languageIds[language];
    if (!languageId) {
        throw makeError("JUDGE_ERROR", `Judge0 does not support ${language} right now`);
    }

    const results = await submitAndPollBatch(
        testCases.map((testCase) => ({
            language_id: languageId,
            source_code: program,
            stdin: testCase.input,
            expected_output: testCase.expected_output,
            cpu_time_limit: 2,
            wall_time_limit: 5,
            memory_limit: 128000
        }))
    );

    let passed = 0;
    let maxTime = 0;
    let maxMemory = 0;
    let compileMessage = "";
    let runtimeMessage = "";
    let firstFailedTest = null;
    let hasTimeLimit = false;
    let hasRuntimeError = false;
    let hasCompileError = false;

    const testResults = results.map((result, index) => {
        const testCase = testCases[index];
        const testNumber = index + 1;
        const isHidden = Boolean(testCase.is_hidden);
        const statusId = Number(result && result.status && result.status.id);
        const time = Number(result && result.time) || 0;
        const memory = Number(result && result.memory) || 0;

        if (time > maxTime) maxTime = time;
        if (memory > maxMemory) maxMemory = memory;

        const stderrText = firstLines(result && (result.stderr || result.message), 400);
        const compileText = firstLines(result && (result.compile_output || result.message), 600);
        const isSyntaxError = statusId === 6 || /\b(SyntaxError|IndentationError|TabError)\b/.test(stderrText);

        let itemVerdict = "Accepted";
        let ok = false;
        let itemError = "";
        let output = "";
        const expected = normalizeOutput(testCase.expected_output);

        if (isSyntaxError) {
            hasCompileError = true;
            itemVerdict = "Compilation Error";
            itemError = compileText || stderrText;
            if (!compileMessage) compileMessage = itemError;
        } else if (statusId === 5) {
            hasTimeLimit = true;
            itemVerdict = "Time Limit Exceeded";
            itemError = "Execution exceeded the 2 second time limit.";
        } else if (statusId >= 7 && statusId <= 14) {
            hasRuntimeError = true;
            itemVerdict = "Runtime Error";
            itemError = stderrText;
            if (!runtimeMessage) runtimeMessage = stderrText;
        } else {
            output = normalizeOutput(result && result.stdout);
            ok = output === expected;
            if (ok) {
                passed += 1;
            } else {
                itemVerdict = "Wrong Answer";
            }
        }

        if (!ok && !firstFailedTest) {
            firstFailedTest = isHidden
                ? {
                    testNumber,
                    verdict: itemVerdict,
                    isHidden: true
                }
                : {
                    testNumber,
                    verdict: itemVerdict,
                    isHidden: false,
                    input: testCase.input,
                    expected,
                    got: output,
                    error: itemError
                };
        }

        return {
            testNumber,
            passed: ok,
            verdict: itemVerdict,
            isHidden
        };
    });

    let verdict = "Accepted";
    let reason = "All test cases passed.";
    if (hasCompileError) {
        verdict = "Compilation Error";
        reason = "Your code could not compile or has a syntax error.";
    } else if (hasTimeLimit) {
        verdict = "Time Limit Exceeded";
        reason = "Your code took too long to finish on a test case.";
    } else if (hasRuntimeError) {
        verdict = "Runtime Error";
        reason = "Your code crashed while running a test case.";
    } else if (passed !== testCases.length) {
        verdict = "Wrong Answer";
        reason = "Your output did not match the expected output.";
    }

    return {
        verdict,
        reason,
        accepted: verdict === "Accepted",
        passed,
        total: testCases.length,
        time: Math.round(maxTime * 1000) / 1000,
        memory: maxMemory,
        compileMessage,
        runtimeMessage,
        firstFailedTest,
        failedTest: firstFailedTest && !firstFailedTest.isHidden ? firstFailedTest : null,
        hiddenFailed: Boolean(firstFailedTest && firstFailedTest.isHidden),
        testResults
    };
}

async function runRawProgramOnTests({ code, language, tests }) {
    const program = String(code || "").replace(/\r\n/g, "\n");
    if (!program.trim()) {
        throw makeError("UNSUPPORTED", "Reference solution cannot be empty.");
    }
    if (!Array.isArray(tests) || tests.length === 0) {
        throw makeError("UNSUPPORTED", "At least one test case is required.");
    }

    const languageIds = await resolveLanguageIds();
    const languageId = languageIds[language];
    if (!languageId) {
        throw makeError("JUDGE_ERROR", `Judge0 does not support ${language} right now.`);
    }

    const results = await submitAndPollBatch(
        tests.map((t) => ({
            language_id: languageId,
            source_code: program,
            stdin: String(t.input || ""),
            expected_output: String(t.output || ""),
            cpu_time_limit: 2,
            wall_time_limit: 5,
            memory_limit: 128000
        }))
    );

    let passed = 0;
    let firstError = "";
    results.forEach((res, idx) => {
        const statusId = Number(res && res.status && res.status.id);
        const errVerdict = verdictFromStatusId(statusId);
        const out = normalizeOutput(res && res.stdout);
        const exp = normalizeOutput(tests[idx].output);
        if (!errVerdict && out === exp) {
            passed += 1;
        } else if (!firstError) {
            const detail = firstLines(res?.compile_output || res?.stderr || res?.message, 200);
            firstError = `Test #${idx + 1}: ${errVerdict || `Expected "${exp}", got "${out}"`}${detail ? ` (${detail})` : ""}`;
        }
    });

    return {
        passedAll: passed === tests.length,
        passed,
        total: tests.length,
        summary: passed === tests.length
            ? `Passed ${passed}/${tests.length} tests on Judge0.`
            : `Failed (${passed}/${tests.length} passed). ${firstError}`
    };
}

async function runArena({ code, language, stdin = "" }) {
    const languageIds = await resolveLanguageIds();
    const languageId = languageIds[language];
    if (!languageId) {
        throw makeError("JUDGE_ERROR", `Judge0 does not support ${language} right now.`);
    }

    const batch = await submitAndPollBatch([
        {
            source_code: code,
            language_id: languageId,
            stdin: String(stdin || ""),
            cpu_time_limit: 2,
            cpu_extra_time: 0.5,
            wall_time_limit: 5,
            memory_limit: 128000,
            max_file_size: 1024,
            enable_network: false
        }
    ]);

    const res = batch[0] || {};
    const statusId = Number(res.status && res.status.id);
    const errVerdict = verdictFromStatusId(statusId);
    const MAX_OUT = 10000;
    const clip = (val) => {
        if (val === null || val === undefined) return "";
        const str = String(val).replace(/\r\n/g, "\n");
        return str.length > MAX_OUT ? `${str.slice(0, MAX_OUT)}\n...[output truncated]` : str;
    };

    const stdout = clip(res.stdout);
    const stderr = clip(res.stderr);
    const compileOutput = clip(res.compile_output);
    const message = clip(res.message);

    return {
        verdict: errVerdict || "Finished",
        statusDescription: res.status?.description || (errVerdict || "Accepted"),
        stdout,
        stderr: stderr || (!compileOutput && errVerdict ? message : ""),
        compileOutput,
        time: res.time !== null && res.time !== undefined ? Number(res.time) : null,
        memory: res.memory !== null && res.memory !== undefined ? Number(res.memory) : null
    };
}

module.exports = { runJudge, runSample, runRawProgramOnTests, runArena };
