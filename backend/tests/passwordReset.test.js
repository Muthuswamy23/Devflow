
const crypto = require("crypto");
const bcrypt = require("bcryptjs");

jest.mock("../src/models/User", () => ({
  findOne: jest.fn(),
  findOneAndUpdate: jest.fn(),
}));

jest.mock("../src/services/emailService", () => ({
  sendPasswordResetEmail: jest.fn(),
}));

const User = require("../src/models/User");
const {
  sendPasswordResetEmail,
} = require("../src/services/emailService");

const {
  forgotPassword,
  resetPassword,
} = require("../src/controllers/authController");

describe("Password Reset", () => {
  let req;
  let res;
  let next;

  beforeEach(() => {
    jest.clearAllMocks();

    req = {
      body: {},
    };

    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };

    next = jest.fn();

    process.env.PASSWORD_RESET_URL =
      "http://localhost:5173/reset-password";

    process.env.RESEND_API_KEY = "test-api-key";
    process.env.EMAIL_FROM =
      "DevFlow <onboarding@resend.dev>";
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe("forgotPassword", () => {
    test("rejects missing email", async () => {
      req.body = {};

      await forgotPassword(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(next).not.toHaveBeenCalled();
    });

    test("rejects invalid email", async () => {
      req.body = {
        email: "invalid-email",
      };

      await forgotPassword(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(next).not.toHaveBeenCalled();
    });

    test("returns generic response when user does not exist", async () => {
      User.findOne.mockResolvedValue(null);

      req.body = {
        email: "unknown@example.com",
      };

      await forgotPassword(req, res, next);

      expect(User.findOne).toHaveBeenCalledWith({
        email: "unknown@example.com",
      });

      expect(res.status).toHaveBeenCalledWith(200);
      expect(sendPasswordResetEmail).not.toHaveBeenCalled();
    });

    test("normalizes email before searching", async () => {
      User.findOne.mockResolvedValue(null);

      req.body = {
        email: "  USER@Example.COM  ",
      };

      await forgotPassword(req, res, next);

      expect(User.findOne).toHaveBeenCalledWith({
        email: "user@example.com",
      });
    });

    test("generates and stores hashed reset token and sends email", async () => {
      const user = {
        email: "user@example.com",
        passwordResetTokenHash: null,
        passwordResetExpires: null,
        save: jest.fn().mockResolvedValue(true),
      };

      User.findOne.mockResolvedValue(user);

      sendPasswordResetEmail.mockResolvedValue({
        id: "email-123",
      });

      req.body = {
        email: "user@example.com",
      };

      await forgotPassword(req, res, next);

      expect(user.passwordResetTokenHash).toEqual(
        expect.any(String)
      );

      expect(user.passwordResetTokenHash).toMatch(
        /^[a-f0-9]{64}$/
      );

      expect(user.passwordResetExpires).toBeInstanceOf(Date);

      expect(
        user.passwordResetExpires.getTime()
      ).toBeGreaterThan(Date.now());

      expect(user.save).toHaveBeenCalled();

      expect(sendPasswordResetEmail).toHaveBeenCalledWith(
        "user@example.com",
        expect.stringContaining("reset-password?token=")
      );

      expect(res.status).toHaveBeenCalledWith(200);
    });

    test("clears reset token when email delivery fails", async () => {
      const consoleSpy = jest
        .spyOn(console, "error")
        .mockImplementation(() => {});

      const user = {
        email: "user@example.com",
        passwordResetTokenHash: null,
        passwordResetExpires: null,
        save: jest.fn().mockResolvedValue(true),
      };

      User.findOne.mockResolvedValue(user);

      sendPasswordResetEmail.mockRejectedValue(
        new Error("Email delivery failed")
      );

      req.body = {
        email: "user@example.com",
      };

      await forgotPassword(req, res, next);

      expect(user.passwordResetTokenHash).toBeUndefined();
      expect(user.passwordResetExpires).toBeUndefined();

      expect(user.save).toHaveBeenCalled();

      expect(consoleSpy).toHaveBeenCalled();

      expect(res.status).toHaveBeenCalledWith(200);
      expect(next).not.toHaveBeenCalled();
    });

    test("forwards database errors to error middleware", async () => {
      const error = new Error("Database failure");

      User.findOne.mockRejectedValue(error);

      req.body = {
        email: "user@example.com",
      };

      await forgotPassword(req, res, next);

      expect(next).toHaveBeenCalledWith(error);
    });
  });

  describe("resetPassword", () => {
    test("rejects missing reset token", async () => {
      req.body = {
        password: "NewPassword123",
      };

      await resetPassword(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);

      expect(
        User.findOneAndUpdate
      ).not.toHaveBeenCalled();
    });

    test("rejects missing password", async () => {
      req.body = {
        token: "valid-reset-token",
      };

      await resetPassword(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);

      expect(
        User.findOneAndUpdate
      ).not.toHaveBeenCalled();
    });

    test("rejects passwords shorter than 8 bytes", async () => {
      req.body = {
        token: "valid-reset-token",
        password: "short",
      };

      await resetPassword(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);

      expect(
        User.findOneAndUpdate
      ).not.toHaveBeenCalled();
    });

    test("rejects passwords longer than 72 bytes", async () => {
      req.body = {
        token: "valid-reset-token",
        password: "a".repeat(73),
      };

      await resetPassword(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);

      expect(
        User.findOneAndUpdate
      ).not.toHaveBeenCalled();
    });

    test("rejects invalid reset token", async () => {
      User.findOneAndUpdate.mockResolvedValue(null);

      req.body = {
        token: "invalid-token",
        password: "NewPassword123",
      };

      await resetPassword(req, res, next);

      expect(User.findOneAndUpdate).toHaveBeenCalled();

      expect(res.status).toHaveBeenCalledWith(400);
      expect(next).not.toHaveBeenCalled();
    });

    test("rejects expired reset token", async () => {
      User.findOneAndUpdate.mockResolvedValue(null);

      req.body = {
        token: "expired-token",
        password: "NewPassword123",
      };

      await resetPassword(req, res, next);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(next).not.toHaveBeenCalled();
    });

    test("successfully resets password using a valid token", async () => {
      User.findOneAndUpdate.mockResolvedValue({
        _id: "user-123",
      });

      req.body = {
        token: "valid-reset-token",
        password: "NewPassword123",
      };

      await resetPassword(req, res, next);

      const expectedHash = crypto
        .createHash("sha256")
        .update("valid-reset-token")
        .digest("hex");

      expect(User.findOneAndUpdate).toHaveBeenCalledWith(
        {
          passwordResetTokenHash: expectedHash,
          passwordResetExpires: {
            $gt: expect.any(Date),
          },
        },
        {
          $set: {
            password: expect.any(String),
            passwordChangedAt: expect.any(Date),
          },
          $unset: {
            passwordResetTokenHash: 1,
            passwordResetExpires: 1,
          },
        },
        {
        returnDocument: "after",
        runValidators: true,
        }
      );

      const update =
        User.findOneAndUpdate.mock.calls[0][1];

      const passwordMatches = await bcrypt.compare(
        "NewPassword123",
        update.$set.password
      );

      expect(passwordMatches).toBe(true);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(next).not.toHaveBeenCalled();
    });

    test("forwards database errors to error middleware", async () => {
      const error = new Error("Database failure");

      User.findOneAndUpdate.mockRejectedValue(error);

      req.body = {
        token: "valid-reset-token",
        password: "NewPassword123",
      };

      await resetPassword(req, res, next);

      expect(next).toHaveBeenCalledWith(error);
    });
  });
});
