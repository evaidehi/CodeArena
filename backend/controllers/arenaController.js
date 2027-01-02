const {
    listMySnippets,
    createSnippet,
    updateSnippet,
    deleteSnippet,
    setSnippetShare,
    getSharedSnippet,
    forkSharedSnippet
} = require("../services/arenaService");
const { runArena } = require("../services/judgeService");

const ALLOWED_LANGUAGES = ["javascript", "python", "cpp", "java"];
const MAX_CODE_LENGTH = 20000;
const MAX_STDIN_LENGTH = 10000;
const MAX_TITLE_LENGTH = 120;

function parseId(raw) {
    const id = Number(raw);
    return Number.isInteger(id) && id > 0 ? id : null;
}

function handleArenaError(res, error, fallback) {
    if (error.code === "NOT_FOUND") return res.status(404).json({ error: error.message });
    if (error.code === "FORBIDDEN") return res.status(403).json({ error: error.message });
    if (error.code === "LIMIT_REACHED") return res.status(400).json({ error: error.message });
    if (error.code === "JUDGE_UNAVAILABLE") {
        return res.status(503).json({ error: "The code runner (Judge0) is not running. Start Judge0 and try again." });
    }
    if (error.code === "JUDGE_ERROR") {
        console.error("Arena judge error:", error.message);
        return res.status(502).json({ error: "The code runner could not execute your code. Please try again." });
    }
    console.error("Arena error:", error.message);
    return res.status(500).json({ error: fallback });
}

async function listSnippets(req, res) {
    try {
        const snippets = await listMySnippets(req.user.id);
        return res.status(200).json({ snippets });
    } catch (error) {
        return handleArenaError(res, error, "Could not load your snippets.");
    }
}

async function create(req, res) {
    const { title, language, code, stdin } = req.body || {};
    const cleanTitle = typeof title === "string" ? title.trim() : "";
    if (!cleanTitle || cleanTitle.length > MAX_TITLE_LENGTH) {
        return res.status(400).json({ error: `Title must be between 1 and ${MAX_TITLE_LENGTH} characters.` });
    }
    if (!ALLOWED_LANGUAGES.includes(language)) {
        return res.status(400).json({ error: "This language is not supported." });
    }
    const cleanCode = typeof code === "string" ? code : "";
    if (cleanCode.length > MAX_CODE_LENGTH) {
        return res.status(400).json({ error: `Code is too long (max ${MAX_CODE_LENGTH} characters).` });
    }
    const cleanStdin = typeof stdin === "string" ? stdin : "";
    if (cleanStdin.length > MAX_STDIN_LENGTH) {
        return res.status(400).json({ error: `Input is too long (max ${MAX_STDIN_LENGTH} characters).` });
    }

    try {
        const snippet = await createSnippet({
            userId: req.user.id,
            title: cleanTitle,
            language,
            code: cleanCode,
            stdin: cleanStdin
        });
        return res.status(201).json({ snippet });
    } catch (error) {
        return handleArenaError(res, error, "Could not create snippet.");
    }
}

async function update(req, res) {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: "Invalid snippet id." });

    const { title, language, code, stdin } = req.body || {};
    let cleanTitle;
    if (title !== undefined) {
        if (typeof title !== "string" || !title.trim() || title.trim().length > MAX_TITLE_LENGTH) {
            return res.status(400).json({ error: `Title must be between 1 and ${MAX_TITLE_LENGTH} characters.` });
        }
        cleanTitle = title.trim();
    }
    if (language !== undefined && !ALLOWED_LANGUAGES.includes(language)) {
        return res.status(400).json({ error: "This language is not supported." });
    }
    if (code !== undefined) {
        if (typeof code !== "string" || code.length > MAX_CODE_LENGTH) {
            return res.status(400).json({ error: `Code is too long (max ${MAX_CODE_LENGTH} characters).` });
        }
    }
    if (stdin !== undefined) {
        if (typeof stdin !== "string" || stdin.length > MAX_STDIN_LENGTH) {
            return res.status(400).json({ error: `Input is too long (max ${MAX_STDIN_LENGTH} characters).` });
        }
    }

    try {
        const snippet = await updateSnippet({
            id,
            userId: req.user.id,
            title: cleanTitle,
            language,
            code,
            stdin
        });
        return res.status(200).json({ snippet });
    } catch (error) {
        return handleArenaError(res, error, "Could not update snippet.");
    }
}

async function remove(req, res) {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: "Invalid snippet id." });

    try {
        const result = await deleteSnippet({ id, userId: req.user.id });
        return res.status(200).json(result);
    } catch (error) {
        return handleArenaError(res, error, "Could not delete snippet.");
    }
}

async function toggleShare(req, res) {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ error: "Invalid snippet id." });
    const isShared = Boolean(req.body?.isShared);

    try {
        const snippet = await setSnippetShare({ id, userId: req.user.id, isShared });
        return res.status(200).json({ snippet });
    } catch (error) {
        return handleArenaError(res, error, "Could not update share settings.");
    }
}

async function viewShared(req, res) {
    const shareCode = String(req.params.shareCode || "").trim();
    if (!/^[a-f0-9]{8,32}$/i.test(shareCode)) {
        return res.status(400).json({ error: "Invalid share link." });
    }

    try {
        const snippet = await getSharedSnippet({ shareCode, viewerId: req.user.id });
        return res.status(200).json({ snippet });
    } catch (error) {
        return handleArenaError(res, error, "Could not load shared snippet.");
    }
}

async function forkShared(req, res) {
    const shareCode = String(req.params.shareCode || "").trim();
    if (!/^[a-f0-9]{8,32}$/i.test(shareCode)) {
        return res.status(400).json({ error: "Invalid share link." });
    }

    try {
        const snippet = await forkSharedSnippet({ shareCode, userId: req.user.id });
        return res.status(201).json({ snippet });
    } catch (error) {
        return handleArenaError(res, error, "Could not copy shared snippet.");
    }
}

async function runCode(req, res) {
    const { code, language, stdin } = req.body || {};
    if (typeof code !== "string" || !code.trim()) {
        return res.status(400).json({ error: "Write some code first, then run." });
    }
    if (code.length > MAX_CODE_LENGTH) {
        return res.status(400).json({ error: `Code is too long (max ${MAX_CODE_LENGTH} characters).` });
    }
    if (!ALLOWED_LANGUAGES.includes(language)) {
        return res.status(400).json({ error: "This language is not supported." });
    }
    const cleanStdin = typeof stdin === "string" ? stdin : "";
    if (cleanStdin.length > MAX_STDIN_LENGTH) {
        return res.status(400).json({ error: `Input is too long (max ${MAX_STDIN_LENGTH} characters).` });
    }

    try {
        const result = await runArena({ code, language, stdin: cleanStdin });
        return res.status(200).json(result);
    } catch (error) {
        return handleArenaError(res, error, "Could not run your code.");
    }
}

module.exports = {
    listSnippets,
    create,
    update,
    remove,
    toggleShare,
    viewShared,
    forkShared,
    runCode
};
