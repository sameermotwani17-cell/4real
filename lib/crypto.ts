// Small crypto helpers: Ed25519 signatures and salted SHA-256 digests.
// Works in the browser (the simulated chip) and on the server (issuers, verifier).
import * as ed from "@noble/ed25519";
import { sha256 } from "@noble/hashes/sha256";
import { sha512 } from "@noble/hashes/sha512";

ed.etc.sha512Sync = (...m: Uint8Array[]) => sha512(ed.etc.concatBytes(...m));

const enc = new TextEncoder();

export function b64url(bytes: Uint8Array): string {
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  const b64 = typeof btoa === "function" ? btoa(s) : Buffer.from(bytes).toString("base64");
  return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function fromB64url(s: string): Uint8Array {
  const b64 = s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4);
  if (typeof atob === "function") {
    const bin = atob(b64);
    return Uint8Array.from(bin, (c) => c.charCodeAt(0));
  }
  return new Uint8Array(Buffer.from(b64, "base64"));
}

/** JSON with sorted keys, so the same data always signs to the same bytes. */
export function canonical(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return "[" + value.map(canonical).join(",") + "]";
  const obj = value as Record<string, unknown>;
  return (
    "{" +
    Object.keys(obj)
      .filter((k) => obj[k] !== undefined)
      .sort()
      .map((k) => JSON.stringify(k) + ":" + canonical(obj[k]))
      .join(",") +
    "}"
  );
}

export interface KeyPair {
  privateKey: Uint8Array;
  publicKey: Uint8Array;
  did: string;
}

/** Deterministic demo keys from a seed phrase (so every run of the demo matches). */
export function keyPairFromSeed(seed: string): KeyPair {
  const privateKey = sha256(enc.encode("4real-demo-key:" + seed));
  const publicKey = ed.getPublicKey(privateKey);
  return { privateKey, publicKey, did: "did:key:z" + b64url(publicKey) };
}

export function publicKeyFromDid(did: string): Uint8Array {
  if (!did.startsWith("did:key:z")) throw new Error("Unsupported DID: " + did);
  return fromB64url(did.slice("did:key:z".length));
}

export function sign(data: unknown, privateKey: Uint8Array): string {
  return b64url(ed.sign(enc.encode(canonical(data)), privateKey));
}

export function verify(data: unknown, signature: string, publicKey: Uint8Array): boolean {
  try {
    return ed.verify(fromB64url(signature), enc.encode(canonical(data)), publicKey);
  } catch {
    return false;
  }
}

export function digest(text: string): string {
  return b64url(sha256(enc.encode(text)));
}

export function randomSalt(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return b64url(bytes);
}

export function byteLength(value: unknown): number {
  return enc.encode(typeof value === "string" ? value : JSON.stringify(value)).length;
}
