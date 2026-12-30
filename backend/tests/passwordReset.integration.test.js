
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");

const User = require("../src/models/User");
const { resetPassword } = require("../src/controllers/authController");

const TEST_DATABASE_URI = process.env.MONGODB_TEST_URI;

if (!TEST_DATABASE_URI) {
  throw new Error(
    "MONGODB_TEST_URI is missing. Configure a dedicated MongoDB Atlas test database in backend/.env."
  );
}

if (
  !TEST_DATABASE_URI.includes("devflow_password_reset_test")
) {
  throw new Error(
    "Safety check failed: MONGODB_TEST_URI must point to the dedicated devflow_password_reset_test database."
  );
}

describe("Password Reset Integration Tests", () => {
  let testUser;

  const originalPassword = "OldPassword123";
  const newPassword = "NewPassword123";

  const testEmail = "password-reset-integration@example.com";

  const createResetToken = () =>
    crypto.randomBytes(32).toString("hex");

  const hashResetToken = (token) =>
    crypto.createHash("sha256").update(token).digest("hex");

  const createResponse = () => {
    const res = {
      statusCode: 200,
      body: null,

      status(code) {
        this.statusCode = code;
        return this;
      },

      json(payload) {
        this.body = payload;
        return this;
      },
    };

    return res;
  };

  const executeResetPassword = async (
    token,
    password = newPassword
  ) => {
    const req = {
      body: {
        token,
        password,
      },
    };

    const res = createResponse();

    await resetPassword(req, res);

    return res;
  };

  beforeAll(async () => {
    await mongoose.connect(TEST_DATABASE_URI, {
      serverSelectionTimeoutMS: 15000,
    });
  }, 30000);

  beforeEach(async () => {
    await User.deleteMany({
      email: testEmail,
    });

    testUser = await User.create({
      name: "Password Reset Integration Test",
      email: testEmail,
      password: await bcrypt.hash(originalPassword, 12),
    });
  });

  afterAll(async () => {
    try {
      if (mongoose.connection.readyState === 1) {
        await User.deleteMany({
          email: testEmail,
        });
      }
    } finally {
      if (mongoose.connection.readyState !== 0) {
        await mongoose.disconnect();
      }
    }
  }, 30000);

  test("should reset password successfully with a valid token", async () => {
    const resetToken = createResetToken();

    testUser.passwordResetTokenHash = hashResetToken(resetToken);
    testUser.passwordResetExpires = new Date(
      Date.now() + 15 * 60 * 1000
    );

    await testUser.save();

    const res = await executeResetPassword(resetToken);

    expect(res.statusCode).toBe(200);

    const updatedUser = await User.findById(testUser._id).select(
      "+password +passwordResetTokenHash +passwordResetExpires"
    );

    expect(updatedUser).not.toBeNull();

    expect(
      await bcrypt.compare(newPassword, updatedUser.password)
    ).toBe(true);

    expect(
      await bcrypt.compare(originalPassword, updatedUser.password)
    ).toBe(false);

    expect(updatedUser.passwordResetTokenHash).toBeUndefined();
    expect(updatedUser.passwordResetExpires).toBeUndefined();
    expect(updatedUser.passwordChangedAt).toBeInstanceOf(Date);
  });

  test("should reject an invalid reset token", async () => {
    const validToken = createResetToken();

    testUser.passwordResetTokenHash = hashResetToken(validToken);
    testUser.passwordResetExpires = new Date(
      Date.now() + 15 * 60 * 1000
    );

    await testUser.save();

    const invalidToken = createResetToken();

    const res = await executeResetPassword(invalidToken);

    expect(res.statusCode).toBe(400);

    const unchangedUser = await User.findById(testUser._id).select(
      "+password"
    );

    expect(
      await bcrypt.compare(originalPassword, unchangedUser.password)
    ).toBe(true);
  });

  test("should reject an expired reset token", async () => {
    const resetToken = createResetToken();

    testUser.passwordResetTokenHash = hashResetToken(resetToken);
    testUser.passwordResetExpires = new Date(
      Date.now() - 60 * 1000
    );

    await testUser.save();

    const res = await executeResetPassword(resetToken);

    expect(res.statusCode).toBe(400);

    const unchangedUser = await User.findById(testUser._id).select(
      "+password"
    );

    expect(
      await bcrypt.compare(originalPassword, unchangedUser.password)
    ).toBe(true);
  });

  test("should reject a reset token that has already been used", async () => {
    const resetToken = createResetToken();

    testUser.passwordResetTokenHash = hashResetToken(resetToken);
    testUser.passwordResetExpires = new Date(
      Date.now() + 15 * 60 * 1000
    );

    await testUser.save();

    const firstResponse = await executeResetPassword(resetToken);

    const secondResponse = await executeResetPassword(resetToken);

    expect(firstResponse.statusCode).toBe(200);
    expect(secondResponse.statusCode).toBe(400);
  });

  test("should allow only one successful request when the same token is used concurrently", async () => {
    const resetToken = createResetToken();

    testUser.passwordResetTokenHash = hashResetToken(resetToken);
    testUser.passwordResetExpires = new Date(
      Date.now() + 15 * 60 * 1000
    );

    await testUser.save();

    const responses = await Promise.all([
      executeResetPassword(
        resetToken,
        "ConcurrentPassword123"
      ),
      executeResetPassword(
        resetToken,
        "ConcurrentPassword456"
      ),
    ]);

    const successfulResponses = responses.filter(
      (response) => response.statusCode === 200
    );

    const rejectedResponses = responses.filter(
      (response) => response.statusCode === 400
    );

    expect(successfulResponses).toHaveLength(1);
    expect(rejectedResponses).toHaveLength(1);

    const updatedUser = await User.findById(testUser._id).select(
      "+password +passwordResetTokenHash +passwordResetExpires"
    );

    expect(updatedUser).not.toBeNull();

    const matchesFirstPassword = await bcrypt.compare(
      "ConcurrentPassword123",
      updatedUser.password
    );

    const matchesSecondPassword = await bcrypt.compare(
      "ConcurrentPassword456",
      updatedUser.password
    );

    expect(
      matchesFirstPassword || matchesSecondPassword
    ).toBe(true);

    expect(
      matchesFirstPassword && matchesSecondPassword
    ).toBe(false);

    expect(updatedUser.passwordResetTokenHash).toBeUndefined();
    expect(updatedUser.passwordResetExpires).toBeUndefined();
  });
});
