import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace compactArchive {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    canonicalTargetId: {
      displayName: 'CanonicalTargetId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    createdAt: {
      displayName: 'CreatedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    diskUsageBytes: {
      displayName: 'DiskUsageBytes';
      multiplicity: false;
      nullable: false;
      type: 'integer';
    };
    egressPermitted: {
      displayName: 'EgressPermitted';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
    };
    entityId: {
      displayName: 'EntityId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    executionMode: {
      displayName: 'ExecutionMode';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    governanceStatus: {
      displayName: 'GovernanceStatus';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    isCompacted: {
      displayName: 'IsCompacted';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
    lastCompaction: {
      displayName: 'LastCompaction';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    ontologyVerificationState: {
      displayName: 'OntologyVerificationState';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    repositoryAnchorId: {
      displayName: 'RepositoryAnchorId';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    storeLabel: {
      displayName: 'StoreLabel';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    totalSegments: {
      displayName: 'TotalSegments';
      multiplicity: false;
      nullable: false;
      type: 'integer';
    };
    updatedAt: {
      displayName: 'UpdatedAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    validationDigest: {
      displayName: 'ValidationDigest';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
  };

  /**
   * Run compaction on the archive store, merging finalized prefix segments and updating disk usage.
   */
  export interface Params {
    readonly canonicalTargetId?: ActionParam.PrimitiveType<'string'> | null;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly diskUsageBytes: ActionParam.PrimitiveType<'integer'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly entityId: ActionParam.PrimitiveType<'string'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly isCompacted?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly lastCompaction?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly ontologyVerificationState?: ActionParam.PrimitiveType<'string'> | null;

    readonly repositoryAnchorId?: ActionParam.PrimitiveType<'string'> | null;

    readonly storeLabel: ActionParam.PrimitiveType<'string'>;

    readonly totalSegments: ActionParam.PrimitiveType<'integer'>;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Run compaction on the archive store, merging finalized prefix segments and updating disk usage.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: compactArchive.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<compactArchive.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Run compaction on the archive store, merging finalized prefix segments and updating disk usage.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"string">} [canonicalTargetId]
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"integer">} diskUsageBytes
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} entityId
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"boolean">} [isCompacted]
 * @param {ActionParam.PrimitiveType<"timestamp">} [lastCompaction]
 * @param {ActionParam.PrimitiveType<"string">} [ontologyVerificationState]
 * @param {ActionParam.PrimitiveType<"string">} [repositoryAnchorId]
 * @param {ActionParam.PrimitiveType<"string">} storeLabel
 * @param {ActionParam.PrimitiveType<"integer">} totalSegments
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface compactArchive extends ActionDefinition<compactArchive.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'compactArchive';
    description: 'Run compaction on the archive store, merging finalized prefix segments and updating disk usage.';
    displayName: 'Compact Archive';
    modifiedEntities: {
      ArchiveStore: {
        created: true;
        modified: false;
      };
    };
    parameters: compactArchive.ParamsDefinition;
    rid: 'ri.action.compact-archive';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'compact-archive';

    signatures: compactArchive.Signatures;
  };
  apiName: 'compactArchive';
  type: 'action';
  unsanitizedApiName: 'compact-archive';
  osdkMetadata: typeof $osdkMetadata;
}

export const compactArchive: compactArchive = {
  apiName: 'compactArchive',
  type: 'action',
  unsanitizedApiName: 'compact-archive',
  osdkMetadata: $osdkMetadata,
};
