// AWAI-4162: an external observer of the Inga /health contract.
// The caller supplies an approved transport and a custody-backed signer.
// No signing key, endpoint discovery, deployment or scheduling here.
import { createHash, randomUUID, verify, type KeyObject } from "node:crypto";
import {
  linkSync,
  openSync,
  closeSync,
  fsyncSync,
  readFileSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";

export const minute = 60_000;
export const monthMinutes = 30 * 24 * 60;
const tag = "inga.external.health.v1";
const hash = (data: string) => createHash("sha256").update(data).digest("hex");
const uint = (n: number) => Number.isSafeInteger(n) && n >= 0;
const check = (ok: boolean, label: string) => {
  if (!ok) throw new Error(label);
};
const identifier = (s: string) =>
  typeof s === "string" && /^[a-zA-Z0-9_.:-]{1,160}$/.test(s);
export type Policy = {
  chain: string;
  genesis: string;
  witnesses: readonly string[];
  observer: KeyObject;
};
export type Pin = { slot: number; digest: string };
type Sample = [string, number, number] | [string, null, null];
type Read = (witness: string, signal: AbortSignal) => Promise<unknown>;
type Sign = (message: Buffer) => Promise<Uint8Array>;
const path = (dir: string, slot: number) => join(dir, String(slot) + ".json");

function scope(p: Policy) {
  check(identifier(p.chain) && identifier(p.genesis), "invalid chain scope");
  check(
    p.observer.type === "public" && p.observer.asymmetricKeyType === "ed25519",
    "observer key",
  );
  check(
    p.witnesses.length === 7 &&
      new Set(p.witnesses).size === 7 &&
      p.witnesses.every(identifier),
    "expected seven distinct witnesses",
  );
  return hash(
    JSON.stringify([
      tag,
      p.chain,
      p.genesis,
      p.witnesses,
      p.observer.export({ format: "der", type: "spki" }).toString("hex"),
    ]),
  );
}

function decode(text: string, p: Policy, domain: string, slot: number) {
  check(uint(slot) && text.length < 8192, "record bounds");
  const [body, signature] = JSON.parse(text);
  const [version, context, index, at, end, previous, samples] = body;
  check(
    Array.isArray(body) &&
      body.length === 7 &&
      version === tag &&
      context === domain &&
      index === slot &&
      text === JSON.stringify([body, signature]),
    "record context",
  );
  check(
    typeof signature === "string" &&
      /^[a-f0-9]{128}$/.test(signature) &&
      verify(
        null,
        Buffer.from(JSON.stringify(body)),
        p.observer,
        Buffer.from(signature, "hex"),
      ),
    "signature",
  );
  check(
    uint(at) &&
      uint(end) &&
      at <= end &&
      Math.floor(at / minute) === slot &&
      Math.floor(end / minute) === slot &&
      end - at <= 15_000,
    "sample time",
  );
  check(
    previous === null ||
      (typeof previous === "string" && /^[a-f0-9]{64}$/.test(previous)),
    "predecessor",
  );
  check(
    Array.isArray(samples) &&
      samples.length === 7 &&
      samples.every(
        (s: Sample, i: number) =>
          Array.isArray(s) &&
          s.length === 3 &&
          s[0] === p.witnesses[i] &&
          ((s[1] === null && s[2] === null) || (uint(s[1]) && uint(s[2]))),
      ),
    "sample schema",
  );
  return {
    at: at as number,
    end: end as number,
    previous,
    samples: samples as Sample[],
    digest: hash(text),
  };
}

async function sample(
  p: Policy,
  w: string,
  read: Read,
  signal: AbortSignal,
): Promise<Sample> {
  const missed: Sample = [w, null, null];
  let cancel: () => void;
  const aborted = new Promise<null>((resolve) => {
    cancel = () => resolve(null);
    signal.addEventListener("abort", cancel, { once: true });
  });
  try {
    const x = (await Promise.race([read(w, signal), aborted])) as Record<
      string,
      any
    > | null;
    if (
      !x ||
      x.ok !== true ||
      x.service !== "inga-node" ||
      x.witness !== w ||
      x["chain-id"] !== p.chain ||
      !uint(x["committed-height"]) ||
      !uint(x.equivocations)
    )
      return missed;
    return [w, x["committed-height"], x.equivocations];
  } catch {
    return missed;
  } finally {
    signal.removeEventListener("abort", cancel!);
  }
}

// Single writer. Previous is the last independently retained pin, null at
// commissioning. Missed minutes remain holes. Do not synthesize past samples.
export async function observe(
  dir: string,
  policy: Policy,
  previous: Pin | null,
  read: Read,
  sign: Sign,
  clock = Date.now,
): Promise<Pin> {
  const p = { ...policy, witnesses: [...policy.witnesses] };
  const domain = scope(p);
  const at = clock(),
    slot = Math.floor(at / minute);
  check(uint(at), "clock");
  const prev = previous && { ...previous };
  if (prev) {
    check(uint(prev.slot) && prev.slot < slot, "non-increasing slot");
    const old = decode(
      readFileSync(path(dir, prev.slot), "utf8"),
      p,
      domain,
      prev.slot,
    );
    check(old.digest === prev.digest, "previous pin");
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10_000);
  let samples: Sample[];
  try {
    samples = await Promise.all(
      p.witnesses.map((w) => sample(p, w, read, controller.signal)),
    );
  } finally {
    clearTimeout(timer);
  }
  const body = [tag, domain, slot, at, clock(), prev?.digest ?? null, samples];
  const signature = await sign(Buffer.from(JSON.stringify(body)));
  const text = JSON.stringify([body, Buffer.from(signature).toString("hex")]);
  const record = decode(text, p, domain, slot);
  const tmp = join(dir, "." + randomUUID());
  const fd = openSync(tmp, "wx", 0o600);
  try {
    try {
      writeFileSync(fd, text);
      fsyncSync(fd);
    } finally {
      closeSync(fd);
    }
    linkSync(tmp, path(dir, slot)); // atomic create, never replace a published minute
  } finally {
    unlinkSync(tmp);
  }
  const parent = openSync(dir, "r");
  try {
    fsyncSync(parent);
  } finally {
    closeSync(parent);
  }
  return { slot, digest: record.digest };
}

// The window and its endpoints must come from outside the observation directory.
// A signed health statement is neither a witness QC nor evidence of fork freedom.
export function review(
  dir: string,
  p: Policy,
  first: Pin,
  last: Pin,
  now = Date.now(),
) {
  const domain = scope(p);
  check(
    uint(now) &&
      uint(first.slot) &&
      uint(last.slot) &&
      last.slot >= first.slot &&
      last.slot - first.slot <= monthMinutes + 1 &&
      last.slot <= Math.floor(now / minute),
    "window bounds",
  );
  let parent: string | undefined;
  const highs = new Map<string, { height: number; since: number }>();
  let start = 0,
    end = 0;
  for (let i = first.slot; i <= last.slot; i++) {
    const r = decode(readFileSync(path(dir, i), "utf8"), p, domain, i);
    check(r.end <= now, "future observation");
    if (i === first.slot) {
      start = r.end;
      check(r.digest === first.digest, "first pin");
    } else {
      check(r.previous === parent, "broken history");
      check(r.at - end <= 75000, "observation gap");
    }
    parent = r.digest;
    end = r.at;
    for (const [w, h, e] of r.samples) {
      if (h === null)
        throw new Error("measurement missing at " + i + " for " + w);
      check(e === 0, "equivocation reported at " + i + " for " + w);
      const old = highs.get(w);
      if (old) {
        check(h >= old.height, "height regression at " + i + " for " + w);
        if (h === old.height) {
          check(
            r.end - old.since < 10 * minute,
            "height stall at " + i + " for " + w,
          );
          continue;
        }
      }
      highs.set(w, { height: h, since: r.at });
    }
  }
  check(parent === last.digest, "last pin");
  return {
    observations: last.slot - first.slot + 1,
    elapsedLowerBoundMs: Math.max(0, end - start),
    covers30Days: end - start >= monthMinutes * minute,
    forkStatus: "unmeasured",
    qualifiesS1: false,
  };
}
