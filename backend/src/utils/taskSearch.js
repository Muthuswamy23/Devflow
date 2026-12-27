
const mongoose = require("mongoose");

const ALLOWED_STATUSES = new Set([
    "todo",
    "in-progress",
    "completed",
]);

const ALLOWED_PRIORITIES = new Set([
    "low",
    "medium",
    "high",
]);

const MAX_QUERY_LENGTH = 100;
const MAX_LIMIT = 100;
const DEFAULT_LIMIT = 50;
const MAX_PAGE = 10000;

const escapeRegex = (value) =>
    value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function parseTaskSearch(query = {}) {
    const { status, priority, query: search, workspace } = query;

    for (const [key, value] of Object.entries({
        status,
        priority,
        query: search,
        workspace,
    })) {
        if (value !== undefined && typeof value !== "string") {
            const error = new Error(
                `${key} must be a single string value`
            );
            error.statusCode = 400;
            throw error;
        }
    }

    if (status && !ALLOWED_STATUSES.has(status)) {
        const error = new Error("Invalid task status");
        error.statusCode = 400;
        throw error;
    }

    if (priority && !ALLOWED_PRIORITIES.has(priority)) {
        const error = new Error("Invalid task priority");
        error.statusCode = 400;
        throw error;
    }

    if (search !== undefined && search.length > MAX_QUERY_LENGTH) {
        const error = new Error(
            `Search query cannot exceed ${MAX_QUERY_LENGTH} characters`
        );
        error.statusCode = 400;
        throw error;
    }

    if (workspace && !mongoose.isObjectIdOrHexString(workspace)) {
        const error = new Error("Invalid workspace ID");
        error.statusCode = 400;
        throw error;
    }

    const rawLimit =
        query.limit === undefined ? String(DEFAULT_LIMIT) : query.limit;

    const rawPage =
        query.page === undefined ? "1" : query.page;

    if (typeof rawLimit !== "string" || !/^\d+$/.test(rawLimit)) {
        const error = new Error("Limit must be a positive integer");
        error.statusCode = 400;
        throw error;
    }

    if (typeof rawPage !== "string" || !/^\d+$/.test(rawPage)) {
        const error = new Error("Page must be a positive integer");
        error.statusCode = 400;
        throw error;
    }

    const limit = Number(rawLimit);
    const page = Number(rawPage);

    if (
        limit < 1 ||
        limit > MAX_LIMIT ||
        page < 1 ||
        page > MAX_PAGE
    ) {
        const error = new Error(
            `Limit must be 1-${MAX_LIMIT} and page must be 1-${MAX_PAGE}`
        );
        error.statusCode = 400;
        throw error;
    }

    return {
        status,
        priority,
        workspace,
        search: search?.trim(),
        limit,
        skip: (page - 1) * limit,
    };
}

function buildTaskSearchFilter({
    projectIds,
    status,
    priority,
    search,
}) {
    const filter = {
        project: { $in: projectIds },
    };

    if (status) filter.status = status;
    if (priority) filter.priority = priority;

    if (search) {
        const safeSearch = escapeRegex(search);

        filter.$or = [
            {
                title: {
                    $regex: safeSearch,
                    $options: "i",
                },
            },
            {
                description: {
                    $regex: safeSearch,
                    $options: "i",
                },
            },
        ];
    }

    return filter;
}

module.exports = {
    parseTaskSearch,
    buildTaskSearchFilter,
    escapeRegex,
};
