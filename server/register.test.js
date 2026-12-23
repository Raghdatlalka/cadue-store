const { test } = require("node:test");
const assert = require("node:assert/strict");

const URL = "http://localhost:5000/api/register";

async function register(email, password) {
  return fetch(URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Test User",
      email,
      phone: "0500000000",
      password
    })
  });
}

test("Invalid email is rejected", async () => {
  const res = await register("invalid-email", "12345678");
  assert.equal(res.status, 400);
  const data = await res.json();
  assert.equal(data.message, "Invalid email address");
});

test("Short password is rejected", async () => {
  const res = await register("test@example.com", "12345");
  assert.equal(res.status, 400);
  const data = await res.json();
  assert.equal(data.message, "Password must be at least 8 characters");
});