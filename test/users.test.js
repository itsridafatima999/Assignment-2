const request = require("supertest");
const app = require("../src/app");
const { pool, initializeDatabase } = require("../src/config/database");

let testEmail;

beforeAll(async () => {
    await initializeDatabase();
});

beforeEach(() => {
    testEmail = `test-${Date.now()}-${Math.random()}@example.com`;
});

afterEach(async () => {
    await pool.query(
        "DELETE FROM users WHERE email = $1",
        [testEmail]
    );
});

afterAll(async () => {
    await pool.end();
});

test("POST /users should create and store a user in PostgreSQL", async () => {
    const userData = {
        name: "Test User",
        email: testEmail,
        password: "TestPassword123"
    };

    const response = await request(app)
        .post("/users")
        .send(userData);

    expect(response.status).toBe(201);
    expect(response.body.message).toBe("User registered successfully");
    expect(response.body.user.name).toBe(userData.name);
    expect(response.body.user.email).toBe(userData.email);

    const result = await pool.query(
        "SELECT * FROM users WHERE email = $1",
        [testEmail]
    );

    expect(result.rows.length).toBe(1);
    expect(result.rows[0].name).toBe(userData.name);
    expect(result.rows[0].password).not.toBe(userData.password);
});
