
const jwt = require("jsonwebtoken");

jest.mock("../src/models/RevokedToken", () => ({
  findOne: jest.fn(),
}));

jest.mock("../src/models/User", () => ({
  findById: jest.fn(),
}));

const RevokedToken = require("../src/models/RevokedToken");
const User = require("../src/models/User");
const authMiddleware = require("../src/middleware/authmiddleware");

const secret = "test-secret-key-for-auth-middleware";

let req;
let res;
let next;

const createToken = (issuedAt = Math.floor(Date.now() / 1000)) => {
  return jwt.sign(
    {
      userId: "user-123",
      iat: issuedAt,
    },
    secret,
    {
      algorithm: "HS256",
      expiresIn: "2h",
    }
  );
};

beforeEach(() => {
  jest.clearAllMocks();

  process.env.JWT_SECRET = secret;

  req = {
    headers: {
      authorization: `Bearer ${createToken()}`,
    },
  };

  res = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
  };

  next = jest.fn();

  RevokedToken.findOne.mockResolvedValue(null);

  User.findById.mockReturnValue({
    select: jest.fn().mockResolvedValue({
      passwordChangedAt: null,
    }),
  });
});

afterEach(() => {
  jest.restoreAllMocks();
});

describe("authMiddleware - password change validation", () => {
  test("allows a valid token when the password has not changed", async () => {
    await authMiddleware(req, res, next);

    expect(RevokedToken.findOne).toHaveBeenCalled();
    expect(User.findById).toHaveBeenCalledWith("user-123");
    expect(next).toHaveBeenCalledTimes(1);
    expect(res.status).not.toHaveBeenCalled();
  });

  test("rejects a token issued before password change", async () => {
    const oldIssuedAt = Math.floor(Date.now() / 1000) - 600;

    const token = createToken(oldIssuedAt);

    req.headers.authorization = `Bearer ${token}`;

    User.findById.mockReturnValue({
      select: jest.fn().mockResolvedValue({
        passwordChangedAt: new Date((oldIssuedAt + 60) * 1000),
      }),
    });

    await authMiddleware(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: false,
      })
    );
    expect(next).not.toHaveBeenCalled();
  });

  test("rejects a token when the user no longer exists", async () => {
    User.findById.mockReturnValue({
      select: jest.fn().mockResolvedValue(null),
    });

    await authMiddleware(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  test("returns 500 when the user database lookup fails", async () => {
    const consoleSpy = jest
      .spyOn(console, "error")
      .mockImplementation(() => {});

    User.findById.mockReturnValue({
      select: jest
        .fn()
        .mockRejectedValue(new Error("Database unavailable")),
    });

    await authMiddleware(req, res, next);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        success: false,
      })
    );
    expect(next).not.toHaveBeenCalled();

    consoleSpy.mockRestore();
  });
});
