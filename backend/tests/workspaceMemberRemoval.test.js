
jest.mock("../src/models/workspace", () => ({
  findById: jest.fn(),
}));

jest.mock("../src/models/User", () => ({}));

jest.mock("../src/models/Project", () => ({
  findOne: jest.fn(),
  updateMany: jest.fn(),
}));

jest.mock("../src/utils/deleteProjectData", () => jest.fn());

jest.mock("../src/models/Notification", () => ({
  deleteMany: jest.fn(),
}));

const Workspace = require("../src/models/workspace");
const Project = require("../src/models/Project");

const {
  removeWorkspaceMember,
} = require("../src/controllers/workspaceController");

describe("removeWorkspaceMember", () => {
  const workspaceId = "507f1f77bcf86cd799439011";
  const ownerId = "507f1f77bcf86cd799439012";
  const memberId = "507f1f77bcf86cd799439013";

  let workspace;
  let req;
  let res;
  let next;

  beforeEach(() => {
    jest.clearAllMocks();

    workspace = {
      _id: workspaceId,
      owner: ownerId,
      members: [
        { user: ownerId, role: "OWNER" },
        { user: memberId, role: "MEMBER" },
      ],
      save: jest.fn().mockResolvedValue(true),
    };

    Workspace.findById.mockResolvedValue(workspace);

    Project.findOne.mockReturnValue({
      select: jest.fn().mockResolvedValue(null),
    });

    Project.updateMany.mockResolvedValue({
      acknowledged: true,
      modifiedCount: 1,
    });

    req = {
      params: {
        id: workspaceId,
        userId: memberId,
      },
    };

    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };

    next = jest.fn();
  });

  test("successfully removes a normal workspace member", async () => {
    await removeWorkspaceMember(req, res, next);

    expect(res.status).toHaveBeenCalledWith(200);

    expect(res.json).toHaveBeenCalledWith({
      success: true,
      message: "Workspace member and project assignments removed",
    });

    expect(workspace.members).toHaveLength(1);
    expect(workspace.members[0].user).toBe(ownerId);

    expect(workspace.save).toHaveBeenCalledTimes(1);
    expect(next).not.toHaveBeenCalled();
  });

  test("prevents removing the workspace owner", async () => {
    req.params.userId = ownerId;

    await removeWorkspaceMember(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);

    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "The workspace owner cannot be removed",
    });

    expect(Project.findOne).not.toHaveBeenCalled();
    expect(Project.updateMany).not.toHaveBeenCalled();
    expect(workspace.save).not.toHaveBeenCalled();
  });

  test("returns 404 when the user is not a workspace member", async () => {
    req.params.userId = "507f1f77bcf86cd799439099";

    await removeWorkspaceMember(req, res, next);

    expect(res.status).toHaveBeenCalledWith(404);

    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "Workspace member not found",
    });

    expect(Project.findOne).not.toHaveBeenCalled();
    expect(workspace.save).not.toHaveBeenCalled();
  });

  test("prevents removing a member who owns a project", async () => {
    const ownedProject = {
      _id: "507f1f77bcf86cd799439014",
      name: "Member's Project",
    };

    Project.findOne.mockReturnValue({
      select: jest.fn().mockResolvedValue(ownedProject),
    });

    await removeWorkspaceMember(req, res, next);

    expect(Project.findOne).toHaveBeenCalledWith({
      workspace: workspaceId,
      owner: memberId,
    });

    expect(res.status).toHaveBeenCalledWith(409);

    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message:
        "This member owns projects. Transfer project ownership before removing them.",
    });

    expect(Project.updateMany).not.toHaveBeenCalled();
    expect(workspace.save).not.toHaveBeenCalled();
    expect(workspace.members).toHaveLength(2);
  });

  test("removes the member's project-level assignments", async () => {
    await removeWorkspaceMember(req, res, next);

    expect(Project.updateMany).toHaveBeenCalledWith(
      { workspace: workspaceId },
      { $pull: { members: { user: memberId } } }
    );

    expect(Project.updateMany).toHaveBeenCalledTimes(1);
    expect(workspace.save).toHaveBeenCalledTimes(1);
  });

  test("returns 404 when the workspace does not exist", async () => {
    Workspace.findById.mockResolvedValue(null);

    await removeWorkspaceMember(req, res, next);

    expect(res.status).toHaveBeenCalledWith(404);

    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "Workspace not found",
    });

    expect(Project.findOne).not.toHaveBeenCalled();
    expect(Project.updateMany).not.toHaveBeenCalled();
    expect(next).not.toHaveBeenCalled();
  });

  test("forwards database errors to error middleware", async () => {
    const error = new Error("Database connection failed");

    Project.findOne.mockReturnValue({
      select: jest.fn().mockRejectedValue(error),
    });

    await removeWorkspaceMember(req, res, next);

    expect(next).toHaveBeenCalledWith(error);
    expect(res.status).not.toHaveBeenCalled();
  });
});
