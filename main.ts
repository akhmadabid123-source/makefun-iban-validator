// Bulk IBAN checksum validator. Each line is space-stripped and
// uppercased on the fly while the mod-97 remainder of the rearranged
// IBAN (body first, then the leading four characters) accumulates
// digit by digit; letters count as two digits (A=10 .. Z=35).
// Output per line: "<CC> VALID" or "<CC> INVALID", XX when the line
// does not start with two letters.
import { readFileSync, writeFileSync } from "node:fs";

const isUpperLetter = (c: number) => c >= 65 && c <= 90;
const isDigit = (c: number) => c >= 48 && c <= 57;

function foldChar(rem: number, c: number): number {
  // append one alphanumeric char's numeric value to the remainder
  return isDigit(c) ? (rem * 10 + (c - 48)) % 97 : (rem * 100 + (c - 55)) % 97;
}

function verdict(raw: string): string {
  const head = [0, 0, 0, 0]; // first four significant chars, folded last
  let len = 0;
  let rem = 0;
  let ok = true;
  for (let i = 0; i < raw.length; i++) {
    let c = raw.charCodeAt(i);
    if (c === 32) continue; // spaces are formatting only
    if (c >= 97 && c <= 122) c -= 32;
    if (len < 4) {
      head[len] = c;
    } else if (isDigit(c) || isUpperLetter(c)) {
      rem = foldChar(rem, c);
    } else {
      ok = false;
    }
    len++;
  }
  if (!isUpperLetter(head[0]) || !isUpperLetter(head[1])) return "XX INVALID";
  if (len < 15 || len > 34 || !isDigit(head[2]) || !isDigit(head[3])) {
    ok = false;
  }
  if (ok) {
    for (const c of head) rem = foldChar(rem, c);
    ok = rem === 1;
  }
  const cc = String.fromCharCode(head[0], head[1]);
  return cc + (ok ? " VALID" : " INVALID");
}

// the job id arrives with or without its .in suffix
const id = (process.argv[2] ?? "").replace(/\.in$/, "");
const text = readFileSync(`/input/${id}.in`, "utf8");
const lines = text.split("\n");
if (lines.length && lines[lines.length - 1] === "") lines.pop();
const out = lines.map(verdict);
writeFileSync(`/output/${id}.out`, out.length ? out.join("\n") + "\n" : "");
