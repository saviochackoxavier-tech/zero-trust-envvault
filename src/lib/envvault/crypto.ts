export type EncryptedPayload = {
  data: string;
  key: string;
};

type Bytes = Uint8Array<ArrayBuffer>;

function toBase64(bytes: Bytes): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}

function fromBase64(value: string): Bytes {
  const binary = atob(value);
  const out = new Uint8Array(new ArrayBuffer(binary.length));
  for (let i = 0; i < binary.length; i += 1) out[i] = binary.charCodeAt(i);
  return out;
}

function randomBytes(length: number): Bytes {
  const bytes = new Uint8Array(new ArrayBuffer(length));
  crypto.getRandomValues(bytes);
  return bytes;
}

export async function encryptEnv(plaintext: string): Promise<EncryptedPayload> {
  const rawKey = randomBytes(32);
  const iv = randomBytes(12);
  const key = await crypto.subtle.importKey("raw", rawKey, "AES-GCM", false, ["encrypt"]);
  const cipher = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    new TextEncoder().encode(plaintext),
  );
  const combined = new Uint8Array(new ArrayBuffer(iv.length + cipher.byteLength));
  combined.set(iv, 0);
  combined.set(new Uint8Array(cipher), iv.length);
  return { data: toBase64(combined), key: toBase64(rawKey) };
}

export async function decryptEnv(data: string, keyB64: string): Promise<string> {
  const combined = fromBase64(data);
  const iv = combined.slice(0, 12);
  const ciphertext = combined.slice(12);
  const ivBytes = new Uint8Array(new ArrayBuffer(iv.byteLength));
  ivBytes.set(iv);
  const cipherBytes = new Uint8Array(new ArrayBuffer(ciphertext.byteLength));
  cipherBytes.set(ciphertext);
  const rawKey = fromBase64(keyB64);
  const key = await crypto.subtle.importKey("raw", rawKey, "AES-GCM", false, ["decrypt"]);
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: ivBytes }, key, cipherBytes);
  return new TextDecoder().decode(plain);
}

export function buildShareUrl(payload: EncryptedPayload): string {
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const path = typeof window !== "undefined" ? window.location.pathname : "/";
  return `${origin}${path}#d=${payload.data}&k=${payload.key}`;
}

export function readHashPayload(hash: string): EncryptedPayload | null {
  const cleaned = hash.replace(/^#/, "");
  if (!cleaned) return null;
  const params = new URLSearchParams(cleaned);
  const data = params.get("d");
  const key = params.get("k");
  if (!data || !key) return null;
  return { data, key };
}
