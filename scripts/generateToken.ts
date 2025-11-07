// scripts/generateToken.ts
import crypto from "crypto";

// Read your secret key (use environment variable in Vercel)
const secret = process.env.PGF25Z_SECRET || "local-secret";
const expiresInMinutes = 30; // validity period

const payload = {
  exp: Date.now() + expiresInMinutes * 60 * 1000
};

const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
const signature = crypto
  .createHmac("sha256", secret)
  .update(encoded)
  .digest("base64url");

const token = `${encoded}.${signature}`;

console.log(`One-use link: https://pgf25z.vercel.app/?key=${token}`);
