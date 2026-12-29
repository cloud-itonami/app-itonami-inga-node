import test from "node:test";
import assert from "node:assert/strict";
import { generateKeyPairSync, sign } from "node:crypto";
import {
  mkdtempSync,
  rmSync,
  readFileSync,
  writeFileSync,
  readdirSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { minute, observe, review, type Pin } from "./observe-v2.mts";

const epoch = 30_000_000 * minute;
const witnesses = Array.from({ length: 7 }, (_, i) => "w" + i);
const pair = generateKeyPairSync("ed25519");
const policy = {
  chain: "fixture",
  genesis: "fixture-g1",
  witnesses,
  observer: pair.publicKey,
};
const signer = async (bytes: Buffer) => sign(null, bytes, pair.privateKey);
function lab(t: test.TestContext) {
  const dir = mkdtempSync(join(tmpdir(), "inga-health-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  function tick(
    i: number,
    prev: Pin | null,
    extra: Record<string, unknown> = {},
    offset = 0,
  ) {
    return observe(
      dir,
      policy,
      prev,
      async (w) => ({
        service: "inga-node",
        ok: true,
        witness: w,
        "chain-id": "fixture",
        "committed-height": 100 + i,
        equivocations: 0,
        unrecorded: "private",
        ...(w === "w5" ? extra : {}),
      }),
      signer,
      () => epoch + i * minute + offset,
    );
  }
  return {
    dir,
    tick,
    read: (a: Pin, b: Pin) => review(dir, policy, a, b, epoch + 90 * minute),
  };
}

test("complete short window, no raw fields, no claim of live acceptance", async (t) => {
  const { dir, tick, read } = lab(t);
  const first = await tick(0, null);
  let tail = first;
  for (let i = 1; i <= 12; i++) tail = await tick(i, tail);
  assert.deepEqual(read(first, tail), {
    observations: 13,
    elapsedLowerBoundMs: 12 * minute,
    covers30Days: false,
    forkStatus: "unmeasured",
    qualifiesS1: false,
  });
  assert(
    !readFileSync(join(dir, first.slot + ".json"), "utf8").includes("private"),
  );
  assert.throws(
    () =>
      review(
        dir,
        { ...policy, genesis: "other" },
        first,
        tail,
        epoch + 20 * minute,
      ),
    /context/,
  );
  assert.throws(() => review(dir, policy, first, tail, epoch), /bounds/);
  assert.throws(
    () => read(first, { ...tail, digest: first.digest }),
    /last pin/,
  );
  await assert.rejects(
    tick(13, { ...tail, digest: first.digest }),
    /previous pin/,
  );
  await assert.rejects(tick(12, tail), /non-increasing/);
  const file = join(dir, first.slot + 1 + ".json");
  const changed = JSON.parse(readFileSync(file, "utf8"));
  changed[0][6][1][1]++;
  writeFileSync(file, JSON.stringify(changed));
  assert.throws(() => read(first, tail), /signature/);
});

test("a missing minute or a delayed sample cannot fill an uninterrupted window", async (t) => {
  const { tick, read } = lab(t);
  const first = await tick(0, null),
    second = await tick(1, first, {}, 16000);
  assert.throws(() => read(first, second), /gap/);
  const fourth = await tick(3, second);
  assert.throws(() => read(second, fourth), /ENOENT/);
});

test("exact ten minute stall on one witness", async (t) => {
  const { tick, read } = lab(t);
  const first = await tick(0, null);
  let tail = first;
  for (let i = 1; i <= 9; i++)
    tail = await tick(i, tail, { "committed-height": 100 });
  assert.equal(read(first, tail).observations, 10);
  tail = await tick(10, tail, { "committed-height": 100 });
  assert.throws(() => read(first, tail), /stall.*w5/);
});

for (const [field, value, reason] of [
  ["chain-id", "other", /missing/],
  ["ok", false, /missing/],
  ["service", "other", /missing/],
  ["witness", "w2", /missing/],
  ["committed-height", 99, /regression/],
  ["committed-height", -1, /missing/],
  ["equivocations", 1, /equivocation/],
] as const)
  test(field + " " + value, async (t) => {
    const { tick, read } = lab(t);
    const first = await tick(0, null),
      next = await tick(1, first, { [field]: value });
    assert.throws(() => read(first, next), reason);
  });

test("unavailable transport yields signed missing data", async (t) => {
  const { dir, read } = lab(t);
  const first = await observe(
    dir,
    policy,
    null,
    async () => {
      throw Error("private");
    },
    signer,
    () => epoch,
  );
  assert.throws(() => read(first, first), /missing/);
});

test("wrong signer, duplicate identities and concurrent creation", async (t) => {
  const { dir, tick } = lab(t);
  await assert.rejects(
    observe(
      dir,
      policy,
      null,
      async () => null,
      async () => Buffer.alloc(64),
      () => epoch,
    ),
    /signature/,
  );
  await assert.rejects(
    observe(
      dir,
      { ...policy, witnesses: witnesses.map(() => "a") },
      null,
      async () => null,
      signer,
      () => epoch,
    ),
    /distinct/,
  );
  const results = await Promise.allSettled([tick(0, null), tick(0, null)]);
  assert.equal(results.filter((x) => x.status === "fulfilled").length, 1);
  assert.equal(readdirSync(dir).length, 1);
});

test("splicing a validly signed minute from another history fails", async (t) => {
  const a = lab(t),
    b = lab(t);
  const start = await a.tick(0, null),
    end = await a.tick(1, start);
  const other = await b.tick(0, null, { "committed-height": 99 });
  const fork = await b.tick(1, other);
  const name = end.slot + ".json";
  writeFileSync(join(a.dir, name), readFileSync(join(b.dir, name)));
  assert.throws(() => a.read(start, fork), /broken history/);
});

test("signing failure leaves no published file", async (t) => {
  const { dir } = lab(t);
  await assert.rejects(
    observe(
      dir,
      policy,
      null,
      async () => null,
      async () => {
        throw Error("custody offline");
      },
      () => epoch,
    ),
    /custody offline/,
  );
  assert.deepEqual(readdirSync(dir), []);
});
