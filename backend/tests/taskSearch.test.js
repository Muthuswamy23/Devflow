
const {
  parseTaskSearch,
  buildTaskSearchFilter,
  escapeRegex,
} = require("../src/utils/taskSearch");

describe("Task search utility", () => {
  test("uses default pagination when no query parameters are provided", () => {
    const result = parseTaskSearch({});

    expect(result.limit).toBe(50);
    expect(result.skip).toBe(0);
  });

  test("accepts valid status and priority filters", () => {
    const result = parseTaskSearch({
      status: "in-progress",
      priority: "high",
    });

    expect(result.status).toBe("in-progress");
    expect(result.priority).toBe("high");
  });

  test("rejects invalid status", () => {
    expect(() => parseTaskSearch({ status: "pending" }))
      .toThrow("Invalid task status");
  });

  test("rejects invalid priority", () => {
    expect(() => parseTaskSearch({ priority: "urgent" }))
      .toThrow("Invalid task priority");
  });

  test("rejects search queries longer than 100 characters", () => {
    expect(() => parseTaskSearch({ query: "a".repeat(101) }))
      .toThrow("Search query cannot exceed 100 characters");
  });

  test("rejects invalid pagination values", () => {
    expect(() => parseTaskSearch({ limit: "101" }))
      .toThrow();

    expect(() => parseTaskSearch({ page: "0" }))
      .toThrow();
  });

  test("rejects malformed workspace IDs", () => {
    expect(() => parseTaskSearch({ workspace: "invalid-id" }))
      .toThrow("Invalid workspace ID");
  });

  test("escapes regex special characters", () => {
    expect(escapeRegex("task.*(test)"))
      .toBe("task\\.\\*\\(test\\)");
  });

  test("builds a filter restricted to accessible projects", () => {
    const projectId = "507f1f77bcf86cd799439011";

    const filter = buildTaskSearchFilter({
      projectIds: [projectId],
      status: "todo",
      priority: "high",
      search: "frontend",
    });

    expect(filter.project.$in).toEqual([projectId]);
    expect(filter.status).toBe("todo");
    expect(filter.priority).toBe("high");
    expect(filter.$or).toHaveLength(2);
  });
});
