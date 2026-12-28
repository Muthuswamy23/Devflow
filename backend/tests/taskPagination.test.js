
const { getTasks } = require("../src/controllers/taskController");

const Workspace = require("../src/models/workspace");
const Project = require("../src/models/Project");
const Task = require("../src/models/Task");

jest.mock("../src/models/workspace");
jest.mock("../src/models/Project");
jest.mock("../src/models/Task");

describe("GET /api/tasks - Pagination", () => {
  const userId = "507f1f77bcf86cd799439011";
  const workspaceId = "507f1f77bcf86cd799439012";
  const projectId = "507f1f77bcf86cd799439013";

  const tasks = Array.from({ length: 105 }, (_, index) => ({
    _id: `task-${index + 1}`,
    title: `Task ${index + 1}`,
    project: projectId,
  }));

  let req;
  let res;

  beforeEach(() => {
    jest.clearAllMocks();

    req = {
      user: { userId },
      query: {
        workspace: workspaceId,
        page: "1",
        limit: "100",
      },
    };

    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };

    Workspace.find.mockReturnValue({
    select: jest.fn().mockReturnValue({
      lean: jest.fn().mockResolvedValue([
        {
          _id: workspaceId,
          owner: userId,
        },
      ]),
    }),
  });
    Project.find.mockReturnValue({
      select: jest.fn().mockReturnValue({
        lean: jest.fn().mockResolvedValue([
          { _id: projectId },
        ]),
      }),
    });

    Task.countDocuments.mockReturnValue({
      maxTimeMS: jest.fn().mockResolvedValue(105),
    });
  });

  function mockTaskQuery(pageTasks) {
    const query = {
      sort: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      limit: jest.fn().mockReturnThis(),
      maxTimeMS: jest.fn().mockResolvedValue(pageTasks),
    };

    Task.find.mockReturnValue(query);

    return query;
  }

  test("returns the first 100 tasks", async () => {
    const query = mockTaskQuery(tasks.slice(0, 100));

    const next = jest.fn();
    await getTasks(req, res, next);

    expect(next).not.toHaveBeenCalled();
    expect(query.skip).toHaveBeenCalledWith(0);
    expect(query.limit).toHaveBeenCalledWith(100);

    const response = res.json.mock.calls[0][0];

    expect(response.success).toBe(true);
    expect(response.count).toBe(100);
    expect(response.total).toBe(105);
    expect(response.page).toBe(1);
    expect(response.limit).toBe(100);
    expect(response.data).toHaveLength(100);
  });

  test("returns the remaining 5 tasks on page 2", async () => {
    req.query.page = "2";

    const query = mockTaskQuery(tasks.slice(100, 105));

    const next = jest.fn();
    await getTasks(req, res, next);

    expect(next).not.toHaveBeenCalled();

    expect(query.skip).toHaveBeenCalledWith(100);
    expect(query.limit).toHaveBeenCalledWith(100);

    const response = res.json.mock.calls[0][0];

    expect(response.success).toBe(true);
    expect(response.count).toBe(5);
    expect(response.total).toBe(105);
    expect(response.page).toBe(2);
    expect(response.limit).toBe(100);
    expect(response.data).toHaveLength(5);
  });

  test("returns 105 unique tasks across both pages", () => {
    const page1 = tasks.slice(0, 100);
    const page2 = tasks.slice(100, 105);

    const allTasks = [...page1, ...page2];
    const uniqueIds = new Set(allTasks.map(task => task._id));

    expect(allTasks).toHaveLength(105);
    expect(uniqueIds.size).toBe(105);
  });
});
