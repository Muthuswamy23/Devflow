
const request = require("supertest");
const app = require("../app");

describe("DevFlow API - HTTP behavior", () => {
  test("GET / should return API running message", async () => {
    const response = await request(app).get("/");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      message: "DevFlow API Running",
    });
  });

  test("unknown routes should return HTTP 404", async () => {
    const response = await request(app)
      .get("/api/this-route-does-not-exist");

    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe("API endpoint not found");
  });

  test("malformed JSON should return HTTP 400", async () => {
    const response = await request(app)
      .post("/api/tasks")
      .set("Content-Type", "application/json")
      .send('{"title":');

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
  });
});
