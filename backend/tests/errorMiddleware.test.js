
const errorMiddleware = require("../src/middleware/errorMiddleware");
const multer = require("multer");

describe("Centralized error middleware", () => {
  let req;
  let res;
  let next;

  beforeEach(() => {
    req = {
      method: "GET",
      originalUrl: "/api/test",
    };

    res = {
      headersSent: false,
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };

    next = jest.fn();
  });

  test("handles validation errors with HTTP 400", () => {
    const error = new Error("Invalid input");
    error.name = "ValidationError";

    errorMiddleware(error, req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "Invalid input data",
    });
  });

  test("handles invalid ObjectId errors with HTTP 400", () => {
    const error = new Error("Cast failed");
    error.name = "CastError";

    errorMiddleware(error, req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "Invalid resource ID or input value",
    });
  });

  test("handles duplicate key errors with HTTP 409", () => {
    const error = new Error("Duplicate key");
    error.code = 11000;

    errorMiddleware(error, req, res, next);

    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "A record with this value already exists",
    });
  });

  test("handles Multer file size errors with HTTP 400", () => {
    const error = new multer.MulterError("LIMIT_FILE_SIZE");

    errorMiddleware(error, req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "File size exceeds the allowed limit",
    });
  });

  test("does not expose internal server error details", () => {
    const error = new Error("Sensitive database information");

    const originalNodeEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = "production";

    const consoleSpy = jest.spyOn(console, "error").mockImplementation(() => {});

    errorMiddleware(error, req, res, next);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      message: "Internal server error",
    });

    expect(JSON.stringify(res.json.mock.calls))
      .not.toContain("Sensitive database information");

    consoleSpy.mockRestore();
    process.env.NODE_ENV = originalNodeEnv;
  });

  test("forwards errors when response headers have already been sent", () => {
    res.headersSent = true;

    const error = new Error("Headers already sent");

    errorMiddleware(error, req, res, next);

    expect(next).toHaveBeenCalledWith(error);
    expect(res.status).not.toHaveBeenCalled();
    expect(res.json).not.toHaveBeenCalled();
  });
});
