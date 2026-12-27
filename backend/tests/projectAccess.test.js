
jest.mock("../src/models/Project", () => ({
  findById: jest.fn(),
}));

jest.mock("../src/models/workspace", () => ({
  findById: jest.fn(),
}));

const Project = require("../src/models/Project");
const Workspace = require("../src/models/workspace");
const getAccessibleProject = require("../src/utils/projectAccess");

describe("Project access authorization", () => {
  const userId = "507f1f77bcf86cd799439011";
  const projectId = "507f1f77bcf86cd799439012";
  const workspaceOwnerId = "507f1f77bcf86cd799439015";
  const projectOwnerId = "507f1f77bcf86cd799439013";

  beforeEach(() => {
    jest.clearAllMocks();

    Project.findById.mockResolvedValue({
      _id: projectId,
      owner: projectOwnerId,
      workspace: "507f1f77bcf86cd799439014",
    });
  });

  test("allows workspace owner", async () => {
    Workspace.findById.mockResolvedValue({
      owner: userId,
      members: [],
    });

    const result = await getAccessibleProject(projectId, userId);

    expect(result.error).toBeUndefined();
    expect(result.project).toBeDefined();
    expect(result.role).toBe("OWNER");
    expect(result.isWorkspaceOwner).toBe(true);
  });

  test("allows workspace member", async () => {
    Workspace.findById.mockResolvedValue({
      owner: workspaceOwnerId,
      members: [{ user: userId, role: "MEMBER" }],
    });

    const result = await getAccessibleProject(projectId, userId);

    expect(result.error).toBeUndefined();
    expect(result.project).toBeDefined();
    expect(result.role).toBe("MEMBER");
    expect(result.isWorkspaceOwner).toBe(false);
  });

  test("rejects project owner who is not a workspace member", async () => {
    Project.findById.mockResolvedValue({
      _id: projectId,
      owner: userId,
      workspace: "507f1f77bcf86cd799439014",
    });

    Workspace.findById.mockResolvedValue({
      owner: workspaceOwnerId,
      members: [],
    });

    const result = await getAccessibleProject(projectId, userId);

    expect(result.status).toBe(403);
    expect(result.error).toBe("Access denied");
  });

  test("rejects unrelated users", async () => {
    Workspace.findById.mockResolvedValue({
      owner: workspaceOwnerId,
      members: [],
    });

    const result = await getAccessibleProject(projectId, userId);

    expect(result.status).toBe(403);
    expect(result.error).toBe("Access denied");
  });

  test("returns 404 for missing projects", async () => {
    Project.findById.mockResolvedValue(null);

    const result = await getAccessibleProject(projectId, userId);

    expect(result.status).toBe(404);
    expect(result.error).toBe("Project not found");
    expect(Workspace.findById).not.toHaveBeenCalled();
  });

  test("returns 404 for missing workspaces", async () => {
    Workspace.findById.mockResolvedValue(null);

    const result = await getAccessibleProject(projectId, userId);

    expect(result.status).toBe(404);
    expect(result.error).toBe("Workspace not found");
  });
});
