
const { test } = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("crypto");

process.env.CHAT_ENCRYPTION_KEY =
  crypto.randomBytes(32).toString("hex");

const {
  encryptMessage,
  decryptMessage,
} = require("./chatEncryption");

test("Message is encrypted", () => {
  const text = "Hello CADEAU";
  const encrypted = encryptMessage(text);

  assert.notEqual(encrypted, text);
  assert.ok(encrypted.startsWith("enc:v1:"));
});

test("Message is decrypted correctly", () => {
  const text = "Hello CADEAU";
  assert.equal(decryptMessage(encryptMessage(text)), text);
});

test("Same message produces different ciphertext", () => {
  const text = "Hello CADEAU";
  assert.notEqual(encryptMessage(text), encryptMessage(text));
});

test("Old messages remain readable", () => {
  assert.equal(decryptMessage("Old message"), "Old message");
});

test("Tampered message is rejected", () => {
  const encrypted = encryptMessage("Hello CADEAU");
  const last = encrypted.slice(-1);
  const tampered =
    encrypted.slice(0, -1) + (last === "0" ? "1" : "0");

  assert.throws(() => decryptMessage(tampered));
});
