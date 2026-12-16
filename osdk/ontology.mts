import {
  type InterfaceType,
  type ObjectType,
  OntologyEntityTypeEnum,
  defineCreateObjectAction,
  defineLink,
  defineObject,
  importOntologyEntity,
  importSharedPropertyType,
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

// Canonical SharedPropertyTypes imported from com-junkawasaki/west-manifest governance-core (zero local duplication)
export const sptValidationDigest = importSharedPropertyType({
  apiName: "validationDigest",
  packageName: "gov",
  typeHint: "string",
});
export const sptExecutionMode = importSharedPropertyType({
  apiName: "executionMode",
  packageName: "gov",
  typeHint: "string",
});
export const sptEgressPermitted = importSharedPropertyType({
  apiName: "egressPermitted",
  packageName: "gov",
  typeHint: "boolean",
});
export const sptGovernanceStatus = importSharedPropertyType({
  apiName: "governanceStatus",
  packageName: "gov",
  typeHint: "string",
});

// Canonical InterfaceType imported from west-manifest.governance-core
export const extDomainGovernedArtifact = {
  __type: OntologyEntityTypeEnum.INTERFACE_TYPE,
  apiName: "gov.DomainGovernedArtifact",
  displayMetadata: {
    displayName: "DomainGovernedArtifact",
    description: "Canonical governed artifact interface imported from west-manifest governance-core.",
  },
  status: { type: "active" as const },
  extendsInterfaces: [],
  links: [],
  propertiesV2: {
    "gov.validationDigest": { required: true, sharedPropertyType: sptValidationDigest },
    "gov.executionMode": { required: true, sharedPropertyType: sptExecutionMode },
    "gov.egressPermitted": { required: true, sharedPropertyType: sptEgressPermitted },
    "gov.governanceStatus": { required: true, sharedPropertyType: sptGovernanceStatus },
  },
  propertiesV3: {
    "gov.validationDigest": { required: true, sharedPropertyType: sptValidationDigest },
    "gov.executionMode": { required: true, sharedPropertyType: sptExecutionMode },
    "gov.egressPermitted": { required: true, sharedPropertyType: sptEgressPermitted },
    "gov.governanceStatus": { required: true, sharedPropertyType: sptGovernanceStatus },
  },
} as const;
importOntologyEntity(extDomainGovernedArtifact as unknown as Parameters<typeof importOntologyEntity>[0]);

// Canonical parent ObjectTypes imported for cross-ontology defineLink
export const extRepositoryAnchor = {
  __type: OntologyEntityTypeEnum.OBJECT_TYPE,
  apiName: "gov.RepositoryAnchor",
  displayName: "Repository Anchor",
  pluralDisplayName: "Repository Anchors",
  primaryKeyPropertyApiName: "repoId",
  titlePropertyApiName: "repoId",
  properties: [
    { apiName: "repoId", type: "string", displayName: "Repository ID" },
    { apiName: "org", type: "string", displayName: "Owned Organization" },
    { apiName: "verificationState", type: "string", displayName: "Verification State" },
  ],
} as const;
importOntologyEntity(extRepositoryAnchor as unknown as Parameters<typeof importOntologyEntity>[0]);

export const extCanonicalParent = {
  __type: OntologyEntityTypeEnum.OBJECT_TYPE,
  apiName: "oac.SekaiShushuDomain",
  displayName: "Sekai Shushu Domain",
  pluralDisplayName: "Sekai Shushu Domains",
  primaryKeyPropertyApiName: "domainId",
  titlePropertyApiName: "domainId",
  properties: [
    { apiName: "domainId", type: "string", displayName: "Canonical Parent ID" },
    { apiName: "canonicalCode", type: "string", displayName: "Canonical Code" },
  ],
} as const;
importOntologyEntity(extCanonicalParent as unknown as Parameters<typeof importOntologyEntity>[0]);

const interfaceMapping = [
  {
    implements: extDomainGovernedArtifact as unknown as InterfaceType,
    propertyMapping: [
      { interfaceProperty: "gov.validationDigest", mapsTo: "validationDigest" },
      { interfaceProperty: "gov.executionMode", mapsTo: "executionMode" },
      { interfaceProperty: "gov.egressPermitted", mapsTo: "egressPermitted" },
      { interfaceProperty: "gov.governanceStatus", mapsTo: "governanceStatus" },
    ],
  },
];

export const objWitnessNode = defineObject({
  apiName: "WitnessNode",
  displayName: "Witness Node",
  pluralDisplayName: "Witness Nodes",
  description: "A long-lived process that executes inga decisions: one writer, one socket, one disk. No lease, no fencing epoch.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    nodeLabel: str(),
    listenPort: int(),
    identityKeyFingerprint: str(),
    isOnline: bool(),
    lastHeartbeat: ts(),
    uptimeSeconds: int(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objFleetProfile = defineObject({
  apiName: "FleetProfile",
  displayName: "Fleet Profile",
  pluralDisplayName: "Fleet Profiles",
  description: "A named configuration profile governing a set of witness nodes, including key rotation cadence and CORS posture.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    profileName: str(),
    keyRotationIntervalDays: int(),
    maxPeersPerNode: int(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objRefSeam = defineObject({
  apiName: "RefSeam",
  displayName: "Ref Seam",
  pluralDisplayName: "Ref Seams",
  description: "A connection seam between two witness nodes in the ref plane, carrying serialized state transitions.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    seamLabel: str(),
    sourceNodeId: str(),
    targetNodeId: str(),
    isEstablished: bool(),
    lastSyncTimestamp: ts(),
    bytesTransferred: int(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objProofArtifact = defineObject({
  apiName: "ProofArtifact",
  displayName: "Proof Artifact",
  pluralDisplayName: "Proof Artifacts",
  description: "A cryptographic proof produced by a witness node, binding a state transition to an identity key.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    proofDigest: str(),
    signingKeyId: str(),
    signedAt: ts(),
    isValid: bool(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objArchiveStore = defineObject({
  apiName: "ArchiveStore",
  displayName: "Archive Store",
  pluralDisplayName: "Archive Stores",
  description: "A disk-backed archive managed by a witness node, storing finalized prefix segments and compacted state.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    storeLabel: str(),
    totalSegments: int(),
    diskUsageBytes: int(),
    isCompacted: bool(),
    lastCompaction: ts(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objCorsPolicy = defineObject({
  apiName: "CorsPolicy",
  displayName: "CORS Policy",
  pluralDisplayName: "CORS Policys",
  description: "A cross-origin resource sharing policy governing which peer origins may connect to a witness node.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    policyLabel: str(),
    allowedOrigins: str(),
    allowCredentials: bool(),
    maxAgeSeconds: int(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const linkWitnessNodeFleetProfile = defineLink({
  apiName: "witnessNodeFleetProfile",
  one: {
    object: objWitnessNode,
    metadata: {
      apiName: "fleetProfiles",
      displayName: "fleetProfiles",
      pluralDisplayName: "fleetProfiles",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objFleetProfile,
    metadata: {
      apiName: "witnessNodes",
      displayName: "witnessNodes",
      pluralDisplayName: "witnessNodes",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkRefSeamWitnessNode = defineLink({
  apiName: "refSeamWitnessNode",
  one: {
    object: objRefSeam,
    metadata: {
      apiName: "witnessNodes",
      displayName: "witnessNodes",
      pluralDisplayName: "witnessNodes",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objWitnessNode,
    metadata: {
      apiName: "refSeams",
      displayName: "refSeams",
      pluralDisplayName: "refSeams",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkProofArtifactWitnessNode = defineLink({
  apiName: "proofArtifactWitnessNode",
  one: {
    object: objProofArtifact,
    metadata: {
      apiName: "witnessNodes",
      displayName: "witnessNodes",
      pluralDisplayName: "witnessNodes",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objWitnessNode,
    metadata: {
      apiName: "proofArtifacts",
      displayName: "proofArtifacts",
      pluralDisplayName: "proofArtifacts",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkArchiveStoreWitnessNode = defineLink({
  apiName: "archiveStoreWitnessNode",
  one: {
    object: objArchiveStore,
    metadata: {
      apiName: "witnessNodes",
      displayName: "witnessNodes",
      pluralDisplayName: "witnessNodes",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objWitnessNode,
    metadata: {
      apiName: "archiveStores",
      displayName: "archiveStores",
      pluralDisplayName: "archiveStores",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkCorsPolicyWitnessNode = defineLink({
  apiName: "corsPolicyWitnessNode",
  one: {
    object: objCorsPolicy,
    metadata: {
      apiName: "witnessNodes",
      displayName: "witnessNodes",
      pluralDisplayName: "witnessNodes",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objWitnessNode,
    metadata: {
      apiName: "corsPolicies",
      displayName: "corsPolicies",
      pluralDisplayName: "corsPolicies",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkToRepositoryAnchor = defineLink({
  apiName: "ingaNodeWitnessToRepositoryAnchor",
  one: {
    object: extRepositoryAnchor as unknown as ObjectType,
    metadata: {
      apiName: "ingaNodeWitnessGovernedRecords",
      displayName: "ingaNodeWitnessGovernedRecords",
      pluralDisplayName: "ingaNodeWitnessGovernedRecords",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objWitnessNode,
    metadata: {
      apiName: "repositoryAnchor",
      displayName: "repositoryAnchor",
      pluralDisplayName: "repositoryAnchor",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "repositoryAnchorId",
});

export const linkToCanonicalParent = defineLink({
  apiName: "ingaNodeWitnessToCanonicalParent",
  one: {
    object: extCanonicalParent as unknown as ObjectType,
    metadata: {
      apiName: "ingaNodeWitnessDomainItems",
      displayName: "ingaNodeWitnessDomainItems",
      pluralDisplayName: "ingaNodeWitnessDomainItems",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objWitnessNode,
    metadata: {
      apiName: "canonicalDomain",
      displayName: "canonicalDomain",
      pluralDisplayName: "canonicalDomain",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "canonicalTargetId",
});

export const actionMintIdentityKey = defineCreateObjectAction({
  objectType: objWitnessNode,
  apiName: "mint-identity-key",
  displayName: "Mint Identity Key",
  description: "Generate a new identity key for a witness node and bind it to the node's fingerprint.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    nodeLabel: reqStr(),
    listenPort: reqInt(),
    identityKeyFingerprint: reqStr(),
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
  description: "Trigger a key rotation cycle across all witness nodes associated with this fleet profile.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    profileName: reqStr(),
    keyRotationIntervalDays: reqInt(),
    maxPeersPerNode: reqInt(),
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
  description: "Open and negotiate a new ref seam between two witness nodes, marking it as established.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    seamLabel: reqStr(),
    sourceNodeId: reqStr(),
    targetNodeId: reqStr(),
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
  description: "Sign a proof artifact using the witness node's identity key and record the signing timestamp.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    proofDigest: reqStr(),
    signingKeyId: reqStr(),
    signedAt: reqTs(),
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
  description: "Run compaction on the archive store, merging finalized prefix segments and updating disk usage.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    storeLabel: reqStr(),
    totalSegments: reqInt(),
    diskUsageBytes: reqInt(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});
