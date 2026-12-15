export const REPO_FULL_NAME = "cloud-itonami/app-itonami-inga-node" as const;
export const ONTOLOGY_RID = "ri.ontology.main.ontology.cloud-itonami-app-itonami-inga-node-v1" as const;
export const ONTOLOGY_NAMESPACE = "cloud.itonami.inganodepeermechanism" as const;
export const ONTOLOGY_API_NAME = "cloudItonamiAppItonamiIngaNode" as const;
export const ONTOLOGY_DISPLAY_NAME = "Inga Node Peer Mechanism" as const;
export const ONTOLOGY_SUMMARY = "Ontology for the inga witness process layer: long-lived peer nodes, their identity keys, ref-plane seams, archive stores, and proof artifacts that execute decisions without casting votes." as const;
export const INTERFACE_API_NAME = "DomainGovernedArtifact" as const;
export const SDK_PACKAGE_NAME = "@itonami/inga-node-peer-mechanism-osdk/1" as const;
export const GREEN_CROSS_ADR = "ADR-2608130100" as const;
export const CREDENTIAL_CARDS_ADR = "ADR-0093" as const;
export const RESERVED_YATAVERSE_PORT = 8788 as const;

export const EXECUTION_MODES = ["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"] as const;
export type ExecutionMode = (typeof EXECUTION_MODES)[number];

export const GOVERNANCE_STATUSES = ["admitted", "passed", "recorded", "blocked"] as const;
export type GovernanceStatus = (typeof GOVERNANCE_STATUSES)[number];

export const OBJECT_TYPE_PRIMARY_KEYS = {
  "WitnessNode": "entityId",
  "RefSeam": "entityId",
  "ArchiveStore": "entityId",
  "ProofArtifact": "entityId",
  "CorsPolicy": "entityId",
  "FleetProfile": "entityId"
} as const;
export const ACTION_BINDINGS = {
  "mint-identity-key": {
    "objectType": "WitnessNode",
    "primaryKey": "entityId"
  },
  "establish-seam": {
    "objectType": "RefSeam",
    "primaryKey": "entityId"
  },
  "compact-archive": {
    "objectType": "ArchiveStore",
    "primaryKey": "entityId"
  },
  "sign-proof": {
    "objectType": "ProofArtifact",
    "primaryKey": "entityId"
  },
  "rotate-fleet-keys": {
    "objectType": "FleetProfile",
    "primaryKey": "entityId"
  }
} as const;
export type ActionApiName = keyof typeof ACTION_BINDINGS;
