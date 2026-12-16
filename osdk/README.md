<!-- Auto-generated from osdk/ontology.mts + osdk/ontology.oac.kotoba. Do not hand-edit. -->
# cloud-itonami/app-itonami-inga-node — Palantir OSDK & Kotoba OaC

- **Ontology RID**: `ri.ontology.main.ontology.cloud-itonami-app-itonami-inga-node-v1`
- **Display Name**: Inga Witness Node Ontology
- **Verification State**: `hypothesis`
- **Canonical Interface**: `gov.DomainGovernedArtifact` (zero local interface duplication)
- **Canonical Parent Target**: `oac.SekaiShushuDomain`
- **Cross-Ontology Links (2)**: `ingaNodeWitnessToRepositoryAnchor` -> `gov.RepositoryAnchor`, `ingaNodeWitnessToCanonicalParent` -> `oac.SekaiShushuDomain`
- **Indexed Markdown Artifacts**: 2 (`osdk/docs-manifest.oac.kotoba`)

## Local ObjectTypes (6)
- `WitnessNode` (PK: `entityId`) — A long-lived process that executes inga decisions: one writer, one socket, one disk. No lease, no fencing epoch.
- `FleetProfile` (PK: `entityId`) — A named configuration profile governing a set of witness nodes, including key rotation cadence and CORS posture.
- `RefSeam` (PK: `entityId`) — A connection seam between two witness nodes in the ref plane, carrying serialized state transitions.
- `ProofArtifact` (PK: `entityId`) — A cryptographic proof produced by a witness node, binding a state transition to an identity key.
- `ArchiveStore` (PK: `entityId`) — A disk-backed archive managed by a witness node, storing finalized prefix segments and compacted state.
- `CorsPolicy` (PK: `entityId`) — A cross-origin resource sharing policy governing which peer origins may connect to a witness node.
