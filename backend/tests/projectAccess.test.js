jest.mock("../src/models/Project", () => ({ findById: jest.fn() }));
jest.mock("../src/models/workspace", () => ({ findById: jest.fn() }));
const Project = require("../src/models/Project");
const Workspace = require("../src/models/workspace");
const getAccessibleProject = require("../src/utils/projectAccess");

describe("Project access authorization", () => {
  const userId = "507f1f77bcf86cd799439011";
  const projectId = "507f1f77bcf86cd799439012";
  const workspaceOwnerId = "507f1f77bcf86cd799439015";
  const projectOwnerId = "507f1f77bcf86cd799439013";
  const workspaceId = "507f1f77bcf86cd799439014";
  beforeEach(() => {
    jest.clearAllMocks();
    Project.findById.mockResolvedValue({ _id: projectId, owner: projectOwnerId, workspace: workspaceId, members: [] });
    Workspace.findById.mockResolvedValue({ owner: workspaceOwnerId, members: [{ user: userId, role: "MEMBER" }] });
  });
  test("allows workspace owner to access every project", async () => {
    Workspace.findById.mockResolvedValue({ owner: userId, members: [] });
    const result = await getAccessibleProject(projectId, userId);
    expect(result.role).toBe("WORKSPACE_OWNER");
    expect(result.canWrite).toBe(true);
  });
  test("allows project owner", async () => {
    Project.findById.mockResolvedValue({ _id: projectId, owner: userId, workspace: workspaceId, members: [] });
    const result = await getAccessibleProject(projectId, userId);
    expect(result.role).toBe("PROJECT_OWNER");
  });
  test("denies workspace member who is not assigned to project", async () => {
    const result = await getAccessibleProject(projectId, userId);
    expect(result.status).toBe(403);
  });
  test("allows assigned contributor", async () => {
    Project.findById.mockResolvedValue({ _id: projectId, owner: projectOwnerId, workspace: workspaceId, members: [{ user: userId, role: "CONTRIBUTOR" }] });
    const result = await getAccessibleProject(projectId, userId);
    expect(result.role).toBe("CONTRIBUTOR");
    expect(result.canWrite).toBe(true);
  });
  test("allows assigned viewer as read-only", async () => {
    Project.findById.mockResolvedValue({ _id: projectId, owner: projectOwnerId, workspace: workspaceId, members: [{ user: userId, role: "VIEWER" }] });
    const result = await getAccessibleProject(projectId, userId);
    expect(result.role).toBe("VIEWER");
    expect(result.canWrite).toBe(false);
  });
  test("returns 404 for missing project", async () => {
    Project.findById.mockResolvedValue(null);
    const result = await getAccessibleProject(projectId, userId);
    expect(result.status).toBe(404);
    expect(Workspace.findById).not.toHaveBeenCalled();
  });
  test("returns 404 for missing workspace", async () => {
    Workspace.findById.mockResolvedValue(null);
    const result = await getAccessibleProject(projectId, userId);
    expect(result.status).toBe(404);
  });
});
