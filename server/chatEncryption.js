const crypto = require("crypto");

const ALGORITHM = "aes-256-gcm";
const PREFIX = "enc:v1:";

function getKey() {
  const key = process.env.CHAT_ENCRYPTION_KEY;

  if (!key || !/^[a-fA-F0-9]{64}$/.test(key)) {
    throw new Error("Invalid chat encryption key");
  }

  return Buffer.from(key, "hex");
}

function encryptMessage(text) {
  const iv = crypto.randomBytes(12);

  const cipher = crypto.createCipheriv(
    ALGORITHM,
    getKey(),
    iv
  );

  const encrypted = Buffer.concat([
    cipher.update(text, "utf8"),
    cipher.final(),
  ]);

  const authTag = cipher.getAuthTag();

  return PREFIX +
    iv.toString("hex") + ":" +
    authTag.toString("hex") + ":" +
    encrypted.toString("hex");
}

function decryptMessage(text) {
  if (!text.startsWith(PREFIX)) {
    return text;
  }

  const [iv, authTag, encrypted] =
    text.slice(PREFIX.length).split(":");

  const decipher = crypto.createDecipheriv(
    ALGORITHM,
    getKey(),
    Buffer.from(iv, "hex")
  );

  decipher.setAuthTag(
    Buffer.from(authTag, "hex")
  );

  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(encrypted, "hex")),
    decipher.final(),
  ]);

  return decrypted.toString("utf8");
}

module.exports = {
  encryptMessage,
  decryptMessage,
};