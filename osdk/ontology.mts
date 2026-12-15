import {
  defineCreateObjectAction,
  defineInterface,
  defineLink,
  defineObject,
  defineSharedPropertyType,
} from "@osdk/maker";

const str = () => ({ type: "string" as const });
const int = () => ({ type: "integer" as const });
const dbl = () => ({ type: "double" as const });
const bool = () => ({ type: "boolean" as const });
const ts = () => ({ type: "timestamp" as const });

const oneOf = (values: readonly string[]) => ({
  type: "oneOf" as const,
  oneOf: values.map((value) => ({
    label: value,
    value: { type: "string" as const, string: value },
  })),
});

const reqStr = () => ({ customParameterType: "string" as const, required: true });
const reqInt = () => ({ customParameterType: "integer" as const, required: true });
const reqDbl = () => ({ customParameterType: "double" as const, required: true });
const reqBool = () => ({ customParameterType: "boolean" as const, required: true });
const reqTs = () => ({ customParameterType: "timestamp" as const, required: true });
const reqChoice = (values: readonly string[]) => ({
  customParameterType: "string" as const,
  required: true,
  allowedValues: oneOf(values),
});

export const sptValidationDigest = defineSharedPropertyType({
  apiName: "validationDigest",
  displayName: "Validation Digest",
  type: "string",
  description: "SHA-256 digest binding VALIDATE_ONLY admission to VALIDATE_AND_EXECUTE.",
});
export const sptExecutionMode = defineSharedPropertyType({
  apiName: "executionMode",
  displayName: "Execution Mode",
  type: "string",
  description: "Palantir OSDK governed execution mode.",
});
export const sptEgressPermitted = defineSharedPropertyType({
  apiName: "egressPermitted",
  displayName: "Egress Permitted",
  type: "boolean",
  description: "Green-Cross ADR-2608130100 egress posture (false by default).",
});
export const sptGovernanceStatus = defineSharedPropertyType({
  apiName: "governanceStatus",
  displayName: "Governance Status",
  type: "string",
  description: "Fail-closed OSDK governance state.",
});

export const domainGovernedArtifact = defineInterface({
  apiName: "DomainGovernedArtifact",
  displayName: "DomainGovernedArtifact",
  description: "Common governed interface for cloud-itonami/app-itonami-inga-node under ADR-2608130100 and ADR-0093.",
  properties: {
    validationDigest: sptValidationDigest,
    executionMode: sptExecutionMode,
    egressPermitted: sptEgressPermitted,
    governanceStatus: sptGovernanceStatus,
  },
});

const interfaceMapping = [
  {
    implements: domainGovernedArtifact,
    propertyMapping: [
      { interfaceProperty: "validationDigest", mapsTo: "validationDigest" },
      { interfaceProperty: "executionMode", mapsTo: "executionMode" },
      { interfaceProperty: "egressPermitted", mapsTo: "egressPermitted" },
      { interfaceProperty: "governanceStatus", mapsTo: "governanceStatus" },
    ],
  },
];

export const objWitnessNode = defineObject({
  apiName: "WitnessNode",
  displayName: "Witness Node",
  pluralDisplayName: "Witness Nodes",
  description: "A long-lived process that acts as a single-writer witness for the inga ref plane, owning one socket to every peer and one disk.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    nodeId: str(),
    port: int(),
    startedAt: ts(),
    isLive: bool(),
    identityKeyFingerprint: str(),
    validationDigest: str(),
    executionMode: str(),
    egressPermitted: bool(),
    governanceStatus: str(),
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objRefSeam = defineObject({
  apiName: "RefSeam",
  displayName: "Ref Seam",
  pluralDisplayName: "Ref Seams",
  description: "A boundary in the ref plane where a witness node connects to a peer, carrying serialised state transitions.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    seamId: str(),
    peerNodeId: str(),
    protocolVersion: str(),
    lastSyncedAt: ts(),
    isEstablished: bool(),
    validationDigest: str(),
    executionMode: str(),
    egressPermitted: bool(),
    governanceStatus: str(),
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objArchiveStore = defineObject({
  apiName: "ArchiveStore",
  displayName: "Archive Store",
  pluralDisplayName: "Archive Stores",
  description: "A bounded on-disk snapshot maintained by a witness node, serving as the durable record of ref-plane state.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    storeId: str(),
    diskSizeBytes: int(),
    snapshotCount: int(),
    lastCompactedAt: ts(),
    isCompacting: bool(),
    validationDigest: str(),
    executionMode: str(),
    egressPermitted: bool(),
    governanceStatus: str(),
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objProofArtifact = defineObject({
  apiName: "ProofArtifact",
  displayName: "Proof Artifact",
  pluralDisplayName: "Proof Artifacts",
  description: "A cryptographic proof produced by a witness node to attest to the validity of a ref-plane transition or archive sync.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    proofId: str(),
    proofType: str(),
    signedAt: ts(),
    isVerified: bool(),
    signatureLength: int(),
    validationDigest: str(),
    executionMode: str(),
    egressPermitted: bool(),
    governanceStatus: str(),
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objCorsPolicy = defineObject({
  apiName: "CorsPolicy",
  displayName: "CORS Policy",
  pluralDisplayName: "CORS Policys",
  description: "A cross-origin resource sharing policy governing which peer origins may connect to a witness node's socket.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    policyId: str(),
    allowedOrigins: str(),
    maxHeaderSize: int(),
    isEnforced: bool(),
    validationDigest: str(),
    executionMode: str(),
    egressPermitted: bool(),
    governanceStatus: str(),
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objFleetProfile = defineObject({
  apiName: "FleetProfile",
  displayName: "Fleet Profile",
  pluralDisplayName: "Fleet Profiles",
  description: "A deployment profile describing a group of witness nodes managed together, including their port allocations and identity key rotation schedules.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    profileId: str(),
    nodeCount: int(),
    basePort: int(),
    keyRotationIntervalDays: int(),
    validationDigest: str(),
    executionMode: str(),
    egressPermitted: bool(),
    governanceStatus: str(),
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const linkWitnessNodeMaintainsSeam = defineLink({
  apiName: "witnessNodeMaintainsSeam",
  one: {
    object: objWitnessNode,
    metadata: {
      apiName: "seams",
      displayName: "seams",
      pluralDisplayName: "seams",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objRefSeam,
    metadata: {
      apiName: "witnessNode",
      displayName: "witnessNode",
      pluralDisplayName: "witnessNode",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkWitnessNodeOwnsArchive = defineLink({
  apiName: "witnessNodeOwnsArchive",
  one: {
    object: objWitnessNode,
    metadata: {
      apiName: "archiveStores",
      displayName: "archiveStores",
      pluralDisplayName: "archiveStores",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objArchiveStore,
    metadata: {
      apiName: "witnessNode",
      displayName: "witnessNode",
      pluralDisplayName: "witnessNode",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkWitnessNodeProducesProof = defineLink({
  apiName: "witnessNodeProducesProof",
  one: {
    object: objWitnessNode,
    metadata: {
      apiName: "proofArtifacts",
      displayName: "proofArtifacts",
      pluralDisplayName: "proofArtifacts",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objProofArtifact,
    metadata: {
      apiName: "witnessNode",
      displayName: "witnessNode",
      pluralDisplayName: "witnessNode",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkWitnessNodeAppliesCors = defineLink({
  apiName: "witnessNodeAppliesCors",
  one: {
    object: objWitnessNode,
    metadata: {
      apiName: "corsPolicies",
      displayName: "corsPolicies",
      pluralDisplayName: "corsPolicies",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objCorsPolicy,
    metadata: {
      apiName: "witnessNode",
      displayName: "witnessNode",
      pluralDisplayName: "witnessNode",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkFleetProfileContainsNode = defineLink({
  apiName: "fleetProfileContainsNode",
  one: {
    object: objFleetProfile,
    metadata: {
      apiName: "nodes",
      displayName: "nodes",
      pluralDisplayName: "nodes",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objWitnessNode,
    metadata: {
      apiName: "fleetProfile",
      displayName: "fleetProfile",
      pluralDisplayName: "fleetProfile",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const actionMintIdentityKey = defineCreateObjectAction({
  objectType: objWitnessNode,
  apiName: "mint-identity-key",
  displayName: "Mint Identity Key",
  description: "Generate a new identity key pair for a witness node. Keys are generated locally and never distributed.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    nodeId: reqStr(),
    port: reqInt(),
    startedAt: reqTs(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionEstablishSeam = defineCreateObjectAction({
  objectType: objRefSeam,
  apiName: "establish-seam",
  displayName: "Establish Seam",
  description: "Open a new seam to a peer witness node, performing handshake and protocol negotiation.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    seamId: reqStr(),
    peerNodeId: reqStr(),
    protocolVersion: reqStr(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionCompactArchive = defineCreateObjectAction({
  objectType: objArchiveStore,
  apiName: "compact-archive",
  displayName: "Compact Archive",
  description: "Trigger a compaction cycle on the archive store to reclaim disk space and consolidate snapshots.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    storeId: reqStr(),
    diskSizeBytes: reqInt(),
    snapshotCount: reqInt(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionSignProof = defineCreateObjectAction({
  objectType: objProofArtifact,
  apiName: "sign-proof",
  displayName: "Sign Proof",
  description: "Produce a cryptographic proof attesting to the validity of a ref-plane transition or archive sync event.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    proofId: reqStr(),
    proofType: reqStr(),
    signedAt: reqTs(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionRotateFleetKeys = defineCreateObjectAction({
  objectType: objFleetProfile,
  apiName: "rotate-fleet-keys",
  displayName: "Rotate Fleet Keys",
  description: "Initiate an identity key rotation across all witness nodes in the fleet according to the configured interval.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    profileId: reqStr(),
    nodeCount: reqInt(),
    basePort: reqInt(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});
