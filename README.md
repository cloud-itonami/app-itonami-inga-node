# inga-node

The mechanism layer of [`inga`](https://github.com/kotoba-lang/inga): one
witness, one long-lived process, one socket to every peer, one disk.
**`inga` decides; this executes.** Nothing here casts a vote, orders a block
or picks a leader.

Design: superproject
[ADR-2608670000](https://github.com/com-junkawasaki/root/blob/main/90-docs/adr/2608670000-inga-witnesses-are-processes-not-durable-objects.edn).

## Why it exists

The ref plane's first deployment ran its witnesses as Cloudflare **Durable
Objects**. A DO passes the deletion test the wrong way: remove it and the
plane does not merely slow down, it stops — the witness has no identity and
no serialiser without it. That makes it a *premise*, which is exactly what
superproject ADR-2608039000 forbids on a path that calls itself
decentralised, and it is the same objection that already retired D1.

A DO was being asked for three things. A process gives all three and asks
nobody:

| Durable Object | here |
|---|---|
| one writer per witness | **the process is one writer.** No lease, no fencing epoch |
| an address | a port |
| a bounded snapshot | a file |

## The keys are generated here, never distributed

Each node mints its own Ed25519 seed on first start into `INGA_NODE_DATA`,
0600, and publishes only the public half. **Nothing secret is ever
transmitted**, which is why this can run on a fleet whose standing invariant
is that nodes are given tests and not secrets.

It is also what changes the fault-model claim. The DO deployment held all
four seeds in one Worker `env` and said so honestly: four replicas under one
operator is *crash* fault tolerance, because compromising that Worker
compromises every witness at once with no threshold left to cross. Witnesses
that each generated their own key on their own machine have a threshold.

## Run one

```bash
INGA_WITNESS=w1 INGA_WITNESSES=w1,w2,w3,w4,w5,w6,w7 \
INGA_PEERS='w2=ws://judah:19402,w3=ws://levi:19403,...' \
INGA_PUBKEYS='w2=<hex>,w3=<hex>,...' \
INGA_PORT=19401 INGA_TICK_MS=1000 INGA_NODE_DATA=~/.inga/w1 \
kbb --backend sci --classpath "src:../inga/src" script/run.cljk
```

Set `INGA_BIND` to a local tailnet address when the witness host also has a
public network interface. The HTTP and WebSocket listener then use that
address only. Omit it to preserve the existing all-interface behavior.

`INGA_PRINT_PUBKEY=1` mints the seed if absent, prints `w1=<hex>` and exits —
the bootstrap step, run once per node, whose output is public.

| route | |
|---|---|
| `GET /health` | height, committed height, view, pending, peers, and which step of a round is missing |
| `GET /committed[?ref=]` | how many records the durable log holds; the head for a ref |
| `GET /current-ref?ref=<ref>&challenge=<nonce>` | one witness's signed current head observation and commitment-proof sidecar; rejects missing/ambiguous parameters, but is not a quorum or finality proof |
| `POST /submit` | `{"record": {...}}` into this witness's pending |

### Who may write a ref, and which pages may read

Both are opt-in. A node that sets neither behaves exactly as before.

**`INGA_WRITER_POLICY=<path.edn>`**: which writers may advance which refs
(`inga.writer`). The file maps a ref, or a prefix ending in `/`, to the
did:keys allowed on it:

```edn
{"wallet/"        #{"did:key:z6Mk…"}
 "yataverse/lake" {"writers" #{"did:key:z6Mk…"} "from_seq" 12}}
```

A record on a covered ref must carry `writer` (an Ed25519 did:key in the
set) and `sig`. `sig` is the base64 Ed25519 signature over
`inga.writer/signing-text`, which covers the chain id and every field. A
record that fails is still ordered, because `/submit` does not judge, but it
never takes a sequence. The first admitted record at that sequence wins.
Refs that the policy does not cover stay open.

**`INGA_CORS_ORIGINS=*` or `https://a.example,http://localhost:5178`**:
browser origins that may READ replies (`inga-node.cors`). An exact list
echoes the requesting origin with `Vary: Origin`. Preflight `OPTIONS` gets
`204`, plus the Private Network Access grant when a public page asks to reach
a LAN or tailnet node. Credentials are never allowed: the node has no
sessions. CORS does not decide who may write; that is the writer policy's job.
An entry that is not `scheme://host[:port]` stops startup instead of being
silently ignored.

Measured 2026-10-13 against a 4-witness devnet with both set: an unsigned
record and one validly signed by a did:key outside the policy were both
committed to blocks and became the head nowhere. A kotoba-lang/app-wallet
browser build then read `/health`, and committed seq 0 of the same ref.
Without CORS it had only seen `Failed to fetch`.

## The devnet, and what it currently proves

```bash
kbb --backend sci --classpath "src:../inga/src" script/devnet.cljk      # 7 processes, one gets killed
SKIP_KILL=1 kbb --backend sci --classpath "src:../inga/src" script/devnet.cljk
N=4 kbb --backend sci --classpath "src:../inga/src" script/devnet.cljk
```

**The default run passes** (measured 2026-08-11, against `inga` at
`f75d3db`). Seven separate OS processes, real sockets, real Ed25519, each with
its own key and its own disk: they agree on a chain, commit submitted records
to a durable log, **keep committing when one of them is killed**, and take the
killed one back when it restarts from its own directory.

```
ok   - 7 processes committed a submitted record
ok   - 6 of 7 kept committing with w3 dead
ok   - w3 restarted, resumed from its own disk and caught up
     heads for devnet/a [cid-a cid-a cid-a cid-a cid-a cid-a cid-a]
```

That last line is the assertion that matters and the one that is stable: two
replicas that both decided a `(ref, seq)` decided the same cid. Committed
HEIGHTS are not asserted — seven processes exchanging real messages are never
at one height at an instant, and a threshold on a moving quantity turns
ordinary in-flight work into a failure.

**This used to fail, and for most of this repo's life it did.** Killing one
witness of seven — quorum five, six remaining — stopped the chain for good,
because leadership was keyed by height and a departed leader held its turn
forever. `inga` now carries the round in the block and lets a proposer claim a
skipped one when it holds the evidence that the intervening leaders produced
nothing (superproject ADR-2608680000). `SKIP_KILL=1` still exists and still
skips the kill legs, and says so rather than reporting them as passed.

**Restart is also proven by the unit suite, not only here.** `devnet`'s
restart leg runs after its kill leg, so while the kill leg failed the restart
leg proved nothing; `node-test` checks it directly — submit, stop, start again
on the same directory, and the queued work is still there. Disabling
`read-snapshot` turns that test red.

## The three parts assembled (2026-08-20)

`inga_node.ref` is one `kotobase.storage.core/IRefStore`: it reads a head,
**proves it was committed** with `inga.commitment`, and compare-and-sets by
submitting and waiting. Until now the `head-of!` seam, the verifier and the
witness that serves `{block, qc}` were each measured and never put together.

```clojure
(nref/ref-store
 {:committed (fn [ref-name] {:head … :proof "<edn>"})   ; GET /committed?ref=
  :submit!   (fn [record] …)                            ; POST /submit
  :sleep!    (fn [ms] …)                                ; must BLOCK
  :context   {…}})                                      ; inga.commitment
```

**The transport is injected and this namespace is `.cljc`, because
`-compare-and-set-ref!` is synchronous and a commit is not.** On Node nothing
can block, so a live deployment of this store is a JVM consumer supplying
`java.net.http` and a real sleep. That is `inga.ref`'s own reading — its
docstring says the waiting lives in the host — made concrete rather than
restated.

The proof's format lives in its own portable `inga_node.proof` — the store is
`.cljs` because it is a filesystem, and a `.cljc` namespace that requires a
ClojureScript one is portable in name only. clj-kondo said so before a
consumer did; `kbb -M -e \"(require 'inga-node.ref)\"` on a JVM is the
check that it is not just quiet.

`ref_test` drives it over the **real bytes**: `store/sink-blocks!` writes the
proof, real Ed25519 keys sign the votes, `seams/hash-fn` hashes the block, and
only the socket is replaced by a direct read of the files the HTTP surface
serves. The load-bearing assertion is that editing a proof on disk makes the
head **absent** — the store verifies rather than reads — and restoring it
brings the head back. Breaking `verified-head` to return the head unverified
fails that assertion and the wrong-ref one, and nothing else.

What is still untested here is the socket and the waiting, and both are the
caller's by construction.

## Two writers, one ref, one sequence (2026-08-19)

`script/ref_race.cljk` asks the network the question `inga`'s own `ref_test`
asks a cooperative oracle in-process: two records for the **same `[ref seq]`**
with different CIDs, submitted **concurrently to two different witnesses**, and
the answer read from a **third** that received neither.

```bash
npm install
INGA_CP="src:<inga>/src:<kotobase-storage>/src" \
  kbb --backend sci --classpath "src:<inga>/src:<kotobase-storage>/src" script/ref_race.cljk
```

The decision procedure is not reimplemented — `inga.ref/project` folds the
committed log first-wins and `inga.ref/outcome` says whether a record won its
sequence. This script only supplies the network under it. Measured, seven
witnesses:

```
committed log:  [[0 "cid-from-bot-b"]]
bot-b outcome:  {:certified? true}
bot-c outcome:  {:certified? false, :current "cid-from-bot-b"}
```

The loser's record is never written at all — `store/sink-blocks!` skips a
sequence whose file exists, which is where first-wins actually lands on disk.
The loser being *told the winning CID* is the half that makes a loss
recoverable: a writer that learns only `false` retries against the base it
already knows is stale.

The head now arrives **with a proof that it was committed**, and the run
verifies it offline: `inga.commitment/verify-head` recomputes the block hash,
checks the certificate names that block, checks the certificate against the
real Ed25519 witness keys, and checks the record is among the block's
proposals. Three ways of being wrong are refused beside it — a certificate for
another block, forged signatures, and a real proof answered against a ref it
was not made for.

**Proofs are stored and served as EDN, not JSON.** `:inga.block/proposals` and
`:inga.qc/block-hash` are qualified keywords and `:inga.qc/witnesses` is a set;
`clj->js` writes a keyword by its `name` alone, so the first version of this
silently produced `:proposals` and `:block-hash` and every proof failed
`:block-not-certified` with an empty hash. The wire carries one EDN string and
the client parses it with the same `store/decode-proof` the node uses.

`BOTH_WIN=1` is the control and the run must FAIL under it: the second writer
moves to seq 1, both records commit legitimately, and `exactly one writer won`
has to notice. **It did not, at first.** The first version projected the
`/committed?ref=` head alone, and a single head cannot show two winners at
different sequences — the control passed while both records sat in the log.
The script now projects the log.

## Standing witnesses up on a fleet

```bash
kbb --backend sci script/fleet.cljk pubkeys judah,benjamin,simeon,joseph
kbb --backend sci script/fleet.cljk config  judah,benjamin,simeon,joseph
```

`pubkeys` mints `~/.inga/<witness>/seed` on each host if it is absent, 0600,
and prints the PUBLIC half. **Nothing secret crosses the link in either
direction.** Re-running is idempotent — the same four public keys come back,
because an identity that changes on every provisioning run is not an identity.

Measured 2026-08-11 on four murakumo nodes: four keys, four machines,
`-rw-------` on each seed. That is what makes the fault-model claim real
rather than aspirational — four machines that each generated their own key
have a threshold to cross; four Durable Objects sharing one `env` do not.

`config` prints the `INGA_WITNESSES` / `INGA_PUBKEYS` / per-node `INGA_PEERS`
strings. Peers are addressed by tailnet address: **bare hostnames do not
resolve on the nodes themselves** (`ping benjamin` → Unknown host, measured),
only `tailscale ping` does.

## It runs on the fleet (2026-08-11)

Four witnesses on four murakumo nodes — judah, benjamin, simeon, joseph —
each with its own Ed25519 key on its own disk, talking over tailnet:

```
judah     h 46 ch 44 out 3 in 3 fault byzantine-capable (one key per host)
benjamin  h 46 ch 44 out 3 in 3
joseph    h 46 ch 44 out 3 in 3
```

and a submitted record reaching every durable log:

```
judah     head {ref fleet/first, seq 0, cid bafyfleet1}
benjamin  head {ref fleet/first, seq 0, cid bafyfleet1}
joseph    head {ref fleet/first, seq 0, cid bafyfleet1}
```

This is the deployment ADR-2608670000 chose over Durable Objects, actually
standing up. The fault-model string is not aspirational here: those four keys
were generated on four machines and none of them has ever been transmitted.

**Node version was a variable and is not any more.** The one node on Node 22
died at startup with an undici stack while the three on Node 26 formed a
chain: a failed outbound `new WebSocket(...)` escaped `onerror` there. The
client now uses the `ws` package the server side already used, so the runtime
version stops mattering. (The immediate crash was startup ordering — dialling
peers that were not listening yet — and it recovers once they are.)

## Layout

```
src/inga_node/identity.cljk  the seed, minted locally, never sent
src/inga_node/seams.cljk     hash/sign/verify over node:crypto — byte-identical
                             to the Worker deployment on purpose
src/inga_node/store.cljk     snapshot (private, bounded) + committed log
                             (shared, one file per (ref, seq), first write wins)
src/inga_node/node.cljk      the wiring: sockets, clock, HTTP
src/inga_node/cors.cljk      which browser origins may read replies (opt-in)
script/run.cljk              one witness from the environment
script/devnet.cljk           seven processes and a kill
```

## Test

```bash
INGA_SRC=../inga/src npm test          # 20 unit tests, ~2s
kbb --backend sci --classpath "src:../inga/src" script/devnet.cljk   # 7 processes, ~1min
```

The unit suite covers the three pieces that REPLACE the Durable Object —
`seams` (the crypto, including the DER splice that would otherwise fail
silently), `identity` (the seed minted locally, 0600, stable across restarts)
and `store` (snapshot atomicity, first-write-wins, the contiguous head walk).

Each was checked by breaking it: one byte off the DER prefix fails three
assertions. One that did NOT bite is recorded rather than quietly fixed — the
zero-padding turned out not to be load-bearing for `head-of`, which parses
numbers instead of comparing filenames, so the docstring claiming otherwise
was wrong and now says so.

### Vote durability and restart boundary

Every `advance!` transition now persists its next replica snapshot before
shipping its outbox. Snapshot writes fsync the file, rename it, and fsync the
directory. A persistence error emits no messages from that transition and
poisons the running instance; subsequent `/submit` requests receive 503 rather
than overwriting an uncertain durable state. The requester must treat that
response as unresolved, not as evidence that its proposal lost.

Unreadable, incompatible, wrong-witness, or vote-watermark-free snapshots fail
startup. Restore the witness's durable state; do not delete it to resume using
the same key. A missing snapshot is still allowed for first boot: protecting
against disk deletion/rollback and cloned processes requires deployment-level
identity ownership/recovery fencing. Local files are not that fencing, and a
single event loop does not exclude another process holding the same key.

The unit suite exercises the actual `advance!` closure returned by `start!`,
real signed replica transitions, injected persistence failure, and a second
`start!` with the same key after stopping before/after shipment. Delivery is
captured locally. These are deterministic crash-boundary tests, not power-loss
or multi-host network qualification. All keys in tests are newly generated.

### Finalized-prefix archive (bounded qualification implementation)

For a **new chain only**, `INGA_ARCHIVE_FINALIZED=1` also saves every
finalized block and its observed QC under `INGA_NODE_DATA/finalized-blocks/`.
Startup refuses a missing, gapped, or corrupt committed archive; turning this
on after a bounded snapshot already exists therefore refuses.
If a restart interrupts an append after the last durable snapshot, startup
first verifies every archived block through that snapshot. It then moves only
a contiguous suffix of at most 256 later files, highest first, to a fsynced
`finalized-ahead-*` directory beside the archive. It preserves their bytes,
including a possible zero-byte final file, and resumes from the durable
snapshot. Missing or changed blocks at or below the snapshot, a gap in the
suffix, an unexpected filename, or a missing snapshot still refuses startup.
This relies on the existing order: archive and snapshot durability complete
before any vote or output is shipped, with one process owning the witness key.
`INGA_ARCHIVE_HTTP=1` additionally enables `GET /local-finalized-prefix`.
That route joins the complete local archive with the replica's live tail,
selects a certified tip, and checks signatures and finality before returning
an EDN proof. It refuses incomplete or oversized proofs. The caller must
verify against its own trusted genesis and validator set; this endpoint is
evidence, not writer permission. The opt-in is off for existing chains.
The local archive is one host's custody and is not yet replicated to IPFS or
qualified for a long outage. Its 8192-block/8 MiB response bound is a
qualification ceiling, not a scalable state-root checkpoint.

The same opt-in also serves bounded, height-addressed evidence:

- `GET /local-finalized-checkpoint` returns EDN with `:chain-id`, a fixed
  `:committed-height`, the archived block at that height, its two direct
  descendants, and the last block's QC. It returns 503 until that certified
  three-block window is available.
- `GET /local-finalized-range?from=0&limit=128` returns at most 128 archived
  blocks as EDN with `:chain-id`, `:from`, and `:to`. A reader requests every
  height from zero through the checkpoint's `:committed-height`, in order.
  Invalid requests return 400, heights beyond the fixed checkpoint return
  416, and damaged custody returns 503. Each response is limited to 8 MiB.

A reader starts with its own trusted empty genesis, ordered validator keys,
quorum, and chain ID. It verifies each page's heights, hashes, direct parent
links, proposer order, and parent QCs using `inga.sync/validate-segment`,
retaining the last block as the next page's anchor. It must reject a gap,
overlap, changed checkpoint anchor, wrong chain ID, or an invalid signature.
After the page ending at the checkpoint height, it verifies the checkpoint's
three blocks agree with that last archived block, validates its two descendants
and signed tip QC, then applies the three-chain rule. The checkpoint response
alone is insufficient: the server's claimed height and hash are untrusted.
Pages allow reading beyond the old 8192-block *response* limit without an
unbounded HTTP body. The separate v2 archive reader below consumes pages
through an operator-supplied transport. There is no compact trusted state root.
Reading and verifying from genesis remains O(history). The local archive is
still one host's custody until replicated and independently read back.

`inga-node.archive` persists a complete prefix and its tip QC as one raw
CIDv1/sha2-256 EDN bundle on **https://kotobase.net/ipld/:cid**, using the
existing `kotobase.blocks/client`. It verifies CID before PUT and after GET,
validates chain/genesis/quorum/finality, and reads back before returning a
checkpoint descriptor. Qualified keywords and certificate signer sets survive
EDN round trips. Each PUT obtains a new authorization from the supplied thunk;
the module does not obtain credentials or contact an alternate provider.

```clojure
(def a (archive/open {:context trusted-prefix-context
                      :max-bytes 4194304
                      :authorization fresh-cacao-authorization}))
;; Each operation is asynchronous and rejects on failure/unknown outcome.
(archive/publish! a {:blocks [genesis ... tip] :tip-qc qc})
;; => Promise<{:cid checkpoint-cid :chain-id ... :genesis-hash ...
;;             :tip-hash ... :finalized-height ... :block-count ...}>
(archive/read! a checkpoint-cid) ; => {:checkpoint descriptor :proof proof}
(archive/capture! a previous-checkpoint-cid replica-state)
(archive/extend! a previous-checkpoint-cid {:blocks replica-tail :tip-qc qc})
```

A host explicitly retains the returned checkpoint CID in its Kotobase graph or
consumer journal. There is no implicit latest-pointer lookup, HeadStore, or
local authoritative cache. The bundle CID is an immutable locator, not a claim
that no newer checkpoint exists. After restarting, a new archive object needs
only this locator and the configured chain trust context to restore everything.
`extend!` joins a bounded replica tail to that restored prefix and rejects any
change/removal of previously finalized blocks, gaps and bound overflows.
`capture!` selects a real replica's highest certified prefix. The host must
await success before announcing archive durability. The module does not
schedule captures or publish a mutable discovery index by itself.

Pass `:prefix-service #(archive/response! a %)` to `node/start!` to serve
`GET /finalized-prefix?checkpoint=<CID>` as `application/edn`. Every 200 is
revalidated and contains the requested CID and full proof. Invalid/missing
bundles return 422; unconfigured/unavailable services return 503; non-GET
returns 405. Existing `/committed` remains the membership-only endpoint.

**Bounds and qualification:** this rewrites/reads O(history) bytes per checkpoint.
The context's explicit `:max-blocks` (256 in the fixture) and `:max-bytes`
(at most 8 MiB) are refusals, not pagination or production scalability.
Missing/mutated/reordered blocks, wrong chain/genesis/checkpoint and malformed
or insufficient certificates are rejected. The existing block client buffers
a response before its size check; this is not a streaming memory-DoS bound.
No live Kotobase write, production credential, deployment or funds movement
was part of the qualification. Tests use real Ed25519 replica transitions and
the real block client against a disk-backed mock /ipld service, plus local HTTP
node restart/serving. They do not qualify remote durability or power loss.

Source integration requires `inga.prefix`, `kotobase-client/src`,
`org-nist-sha2/src`, and text on the classpath. `inga.prefix` is currently a
review prerequisite: no unmerged commit is pinned into deps.edn/nbb.edn here.
This source worktree is therefore **not a packaged production release**. Merge
and pin the reviewed inga prerequisite before any standalone consumer cutover.
Run `script/test-archive.cljk` with those paths plus inga/test (the real signed
replica fixture), kotobase-storage/src, src and test.

The latest upstream source layout uses `.cljk`. nbb 1.4.208's namespace resolver
still searches `.cljs/.cljc/.clj`, so canonical startup/tests are currently
blocked before loading `inga-node.proof`. Any byte-identical diagnostic mirror
is logic evidence only, never a production startup result. The canonical
source files remain `.cljk`; the shared toolchain owns extension resolution.

### Official startup lifecycle

`script/run.cljk` now composes `inga-node.runtime/start!`. Archive remains
opt-in: `INGA_ARCHIVE_ENABLED=1` requires `INGA_ARCHIVE_AUTHORIZER`, an absolute
path to an operator-approved executable that returns a **fresh** Authorization
header value on stdout for each invocation. It runs without a shell, with a
10-second timeout and a 64 KiB output bound. This repository supplies no
production signer, discovers no credentials, and never reuses the witness key
for archive writes. Provisioning and using a production signer requires its
own operator authorization. Library callers may supply the synchronous
`:authorization` callback directly; tests use synthetic authorization only.

`INGA_ARCHIVE_INTERVAL_MS` defaults to 1000. One capture runs at a time; an
unchanged certified tip does not repeat a write. After successful PUT and
verified GET, the descriptor is atomically written and fsynced to
`INGA_NODE_DATA/archive-checkpoint.edn`. This separate locator does not modify
the consensus snapshot. Restart re-reads the remote object and validates the
entire proof and descriptor before starting the witness. Corrupt/missing
checkpoint restoration fails startup; it never silently starts fresh.

`GET /finalized-prefix` serves the last durable checkpoint with `no-store`;
when waiting or capture has failed, it returns 503 with the archive status.
`?checkpoint=<CID>` retains immutable verified lookup semantics. Captures that
lack genesis or overlap, exceed the fixed **256 blocks / 8 MiB** bounds, or fail
remote readback cannot update the pointer or announce success. A long outage
can leave a gap between checkpoint and bounded replica tail, which must be
recovered from genuine history before capture can resume. Stopping the
controller cancels scheduling and prevents an in-flight result from advancing
the pointer; an already sent immutable PUT may still finish remotely.

This is a bounded lifecycle integration, not scalable reservation finality.
The deployed `inga-reservation-20260911-v1` chain already exceeds the bound;
turning this option on does not make that chain reservation-qualified.

## Isolated v2 recovery experiment (AWAI-4816, 2026-12-29)

One disposable chain on one host, four independent kbb processes, four new
Ed25519 identities, quorum three. Keep the default v1 installation and its
state separate. The v2 hash path uses the pinned consensus serializer. Do
not connect this lab to a deployed chain or reuse identities.

Use Node 24+ with TypeScript support, git, tar and local checkouts of
[kotoba](https://github.com/kotoba-lang/kotoba) and
[org-babashka-nbb](https://github.com/kotoba-lang/org-babashka-nbb)
containing the exact commits in script/stage-v2.mts. Prepare a clean
dependency directory and a new staging directory outside the checkout.

```console
pnpm --dir "$DEPS" add --ignore-scripts ws@8.21.3 import-meta-resolve@4.2.0
node script/stage-v2.mts "$KOTOBA" "$KBB" "$STAGE" "$DEPS/node_modules"
cd "$STAGE"
shasum -a 256 -c evidence/awai-4816/SHA256SUMS
node script/entries-v2.mts
node engine/cli.js --classpath "src:$(printf '%s:' lib/*/src)" script/check_v2.cljk evidence/awai-4816/run-1.json
```

To repeat, transfer only the staged directory into a disposable sandbox
with external networking disabled. Run from that directory with loopback
available. Heights, retries, keys, chain IDs and hashes vary.

```console
node script/rejoin-v2.mts > fresh.json
node engine/cli.js --classpath "src:$(printf '%s:' lib/*/src)" script/check_v2.cljk fresh.json
```

The [Yataverse input](https://github.com/network-awai/app-itonami-yataverse/blob/5233d49f31b260c13825d6609d8c4da98c142132/examples/executive-ontology/quorum/evidence-dkg4.json)
supplies two earlier FROST signatures scoped to 31337. Each raw CIDv1
addresses SHA-256 over UTF-8 JSON.stringify([publicKey,message,signature])
in fixture order. Run 1 used precomputed digests. Signature checking,
the altered epoch test, the serializer compatibility guard and packaging
were checked offline afterwards. Fresh runs verify inputs before launch.
Witnesses order the CIDs and sign their own votes. This does not repeat
DKG, give the group authority on Inga or write to a public L1.

Trace rows list committed height, record count, inbound and outbound
peer counts in w1–w4 order. After publication at 8, TCP proxies closed
8 cross-group connections (w1,w2 | w3,w4) and rejected 22 retries.
Following 800 ms settling, w1 accepted one withdrawal. Samples before
submission and 5 seconds later showed height 10 and one record everywhere.
After healing without client resubmission, all four returned the same
withdrawal at 14. After SIGKILL and restart of w1 with its own disk,
the head persisted and all four committed heights advanced.

Eight readbacks cover two blocks. Verify the roster-relative QC signatures,
block hash, record inclusion and chain binding. The roster, partition trace
and crash are observations. A single QC alone cannot prove three-chain
finality. No malicious witness or physical link failure was exercised.
One staging failure and three management timeouts preceded witness launch
on other attempts. No availability rate is inferred.

## Signed vote and failure-domain replay (AWAI-4802, 2026-12-29)

Use the v2 staging instructions above. From the fresh stage, offline:

```console
shasum -a 256 -c evidence/awai-4802/SHA256SUMS
node engine/cli.js --classpath "src:$(printf '%s:' lib/*/src)" script/domains_v2.cljk evidence/awai-4802/domains.json
node engine/cli.js --classpath "src:$(printf '%s:' lib/*/src)" script/domains_v2.cljk > repeat.json
node engine/cli.js --classpath "src:$(printf '%s:' lib/*/src)" script/domains_v2.cljk repeat.json
```

This small offline test calls the pinned Inga replica message handler.
It generates four disposable Ed25519 keys in memory. The transcript contains
only public keys, signatures and results. Hash 0 is the height-14 withdrawal
block from AWAI-4816. Hash 1 changes its timestamp by one. The signatures
for each key cover hashes 0 and 1 in view 16, then hash 1 in view 17, under
a new lab chain ID. The same signed inputs are reused across mutually
exclusive cases. Only the scenario's selected votes reach each fresh state.

For each layout and each choice of one faulty host, all keys on that host
vote both ways. Each remaining key votes exactly once for either hash.
Two independent collectors receive the corresponding vote lists plus one
duplicate each. The first three distinct voters form the QC. Every QC
is verified with the roster and rejected against a different chain ID.

| Keys per host | Assignments | Two QCs | Single-host omissions still reaching quorum |
| --- | ---: | ---: | ---: |
| 1+1+1+1 | 4 × 8 | 0 | 4/4 |
| 2+1+1 | 4 + 2 × 8 | 2 | 2/3 |

Both dual outcomes require w1 and w2 on the faulty host. Separate tests
give one collector both votes in each order for each key. Each observation
causes a signed evidence pair to be relayed once, verified by a second
replica and deduplicated. Repeated votes, different views and invalid
signatures produce no accusation. A modified evidence pair is rejected.

These counts are conditional assignments, not probabilities. The test stops
at vote collection and evidence handling. It exercises neither proposal
admission nor the multi-block commit rule. There were no physical hosts,
live proposals, slashing, FROST shares or ledger writes in this test.

## External minute observations (AWAI-4162, AWAI-145 S1-4)

[Observer module](script/observe-v2.mts) · [Offline checks](script/observe-v2.test.mts)

This is a library for the independent operator. It neither deploys an agent
nor starts a validator. Run the fixture tests from the checkout with Node 24:

```console
node --test script/observe-v2.test.mts
```

### Operator contract

* The operator fixes the chain ID, genesis ID, seven distinct witness names
  in order and the observer's Ed25519 public key outside the log. Use a new
  directory for a new scope. The approved inventory must independently bind
  each authenticated route to its witness and genesis. The health endpoint
  cannot establish those bindings or physical independence.
* Schedule one call to `observe(dir,policy,previous,read,sign)` near the
  start of each UTC minute from an external clock-synchronized process.
  Use one writer and a private local directory on a filesystem supporting
  atomic hard links and fsync. Supply a transport function
  `read(witness,abortSignal)` returning the parsed JSON from the approved
  witness's GET /health. Require authenticated origins, no redirects or
  cached responses, a bounded response size and cancellation. The library
  accepts no arbitrary destination. The signer callback passes exact bytes
  to the approved keystore and returns raw signature bytes. Never put key
  material in the policy or log.
* Start with null only at commissioning. Independently retain each returned
  {slot,digest} in an append-only external store. Resume with its last pin.
  A crash after local publication and before pinning requires independent
  reconciliation. Never overwrite the slot, backdate a sample or silently
  start a new history. Keep records, roster and pins through the full
  30-day window and review, with no automated expiry. Permanent retention
  policy, operator assignment and external activation remain open.
* Run `review(dir,policy,firstPin,lastPin)` against independently selected
  window endpoints. Reject an absent expected end pin before review.
  The last pin must match the intended end minute. Reading a shorter
  historical window does not detect a missing suffix outside that window.
  The writer prevents local name replacement. Only external pins guard
  against deletion or rollback by an actor with filesystem access.

### Record and failure semantics

Each file is UTF-8 JSON.stringify([body,signatureHex]) without whitespace.
The observer signs UTF-8 JSON.stringify(body). Body fields in order are
the tag inga.external.health.v1, scope digest, Unix minute, collection
start and end in Unix milliseconds, previous file digest (null at origin)
and seven rows [witness,committedHeight,equivocations]. Digests are
lowercase SHA-256 hex over the exact file bytes or, for scope, UTF-8
JSON.stringify([tag,chain,genesis,witnesses,observerSpkiDerHex]).

Reads run concurrently with a ten-second timeout. Failed or misidentified
reads produce [witness,null,null]. An incomplete collection, wrong signature,
missing minute, interval over 75 seconds between starts, collection over
15 seconds or crossing a minute, height regression, reported equivocation
or unchanged height observed for at least ten minutes prevents a clean
review. These timing tolerances are implementation choices. Elapsed time
excludes the first and last collection durations. The largest review
window allows one additional minute for sampling jitter.

A passing short replay says nothing about 30 days. Even full temporal
coverage cannot rule out stalls between samples, false health reports
or competing blocks of equal height. Check block identities and finality
evidence separately. The review always leaves fork status unmeasured and
S1 unqualified. The test fixtures use generated ephemeral keys, artificial
times and in-memory responses. No public network is sampled.

## Comparing seven finalized archives (AWAI-4834)

The [Kotoba reader](script/inga_lab/history.cljk) compares histories with
different committed heights under a fixed v2 roster. This is separate from
the health monitor. It can detect disagreement that a counter cannot.

Call `inga-lab.history/compare-histories` with:

1. Independently trusted `:chain-id`, empty `:genesis`, ordered `:witnesses`
   and `:pubkeys` mapping seven IDs to distinct Ed25519 public keys (hex).
   Quorum is five. Never take this context from an archive response.
2. A synchronous `(read! witness path)` returning exactly one EDN response
   string from the two documented archive GET endpoints. Bind each identity
   to an independently authenticated route. Refuse redirects, non-200
   status, stale responses and invalid encodings. Bound transport time and
   bytes before buffering (8 MiB maximum). The lab implements an in-memory
   transport only. No production connections or credential handling.
3. Options with a required trusted `:max-height` work limit, optional
   `:page-size` (1–128, default 32) and the previous successful `:pin`
   after commissioning. Retain pins independently. Never reset one after
   a failure or use a peer-supplied pin.

The reader freezes all seven checkpoints before fetching pages. It calls
`inga.paged-prefix` on each complete history, including the two descendants,
tip QC and three-chain rule. Only after all seven verify does it compare
committed block hashes at each shared boundary, including earlier pinned
heights. A higher tip can legitimately differ. The comparison uses the
committed block at each overlap. Each scan retains a page, bounded verifier
state and the selected digests. Full replay costs linear time in history.

Only `:consistent` returns a new pin. Keep evidence on `:conflict` and stop
on `:rejected`, including missing data or a rollback. A clean comparison
covers these snapshots. It does not establish physical independence, prove
freshness, rule out hidden histories or qualify a 30-day window.

From the separate v2 stage documented above, use the public fixture
or generate a fresh one. The harness trusts its own synthetic context.
It deliberately signs two branches with the same five lab keys outside
the voting state machine. It tests detection conditional on the supplied
evidence, not whether honest validators can produce those branches.

```console
shasum -a 256 -c evidence/awai-4834/SHA256SUMS
classpath="src:script:$(printf '%s:' lib/*/src)"
node engine/cli.js --classpath "$classpath" script/history_v2.cljk evidence/awai-4834/signed.edn
node engine/cli.js --classpath "$classpath" script/history_v2.cljk > fresh.edn
node engine/cli.js --classpath "$classpath" script/history_v2.cljk fresh.edn
```
