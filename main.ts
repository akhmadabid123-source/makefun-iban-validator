// Bulk IBAN checksum validator: strip spaces, uppercase, then a single
// char scan computing the rearranged mod-97 incrementally (letters expand
// to two digits). No regex, no BigInt, no per-line allocation beyond output.
import {readFileSync, writeFileSync} from "node:fs";
const id = (process.argv[2] ?? "").replace(/\.in$/, "");
const text = readFileSync(`/input/${id}.in`, "utf8");
const lines = text.split("\n");
if (lines.length && lines[lines.length - 1] === "") lines.pop();
const out = new Array(lines.length);
for (let li = 0; li < lines.length; li++) {
  const raw = lines[li];
  let cc0 = 0, cc1 = 0, len = 0, ok = true, rem = 0;
  // first pass over stripped/uppercased chars, remembering first four
  const head = [0, 0, 0, 0];
  for (let i = 0; i < raw.length; i++) {
    let c = raw.charCodeAt(i);
    if (c === 32) continue;
    if (c >= 97 && c <= 122) c -= 32;
    if (len < 2) { if (len === 0) cc0 = c; else cc1 = c; }
    if (len < 4) head[len] = c;
    else {
      if (c >= 48 && c <= 57) rem = (rem * 10 + (c - 48)) % 97;
      else if (c >= 65 && c <= 90) rem = (rem * 100 + (c - 55)) % 97;
      else ok = false;
    }
    len++;
  }
  const isLetter = (c) => c >= 65 && c <= 90;
  const isDigit = (c) => c >= 48 && c <= 57;
  if (!isLetter(cc0) || !isLetter(cc1)) { out[li] = "XX INVALID"; continue; }
  if (len < 15 || len > 34 || !isDigit(head[2]) || !isDigit(head[3])) ok = false;
  if (ok) {
    // append the first four chars (rearrangement tail) to the remainder
    for (let k = 0; k < 4; k++) {
      const c = head[k];
      if (isDigit(c)) rem = (rem * 10 + (c - 48)) % 97;
      else rem = (rem * 100 + (c - 55)) % 97;
    }
    ok = rem === 1;
  }
  out[li] = String.fromCharCode(cc0, cc1) + (ok ? " VALID" : " INVALID");
}
writeFileSync(`/output/${id}.out`, out.length ? out.join("\n") + "\n" : "");
