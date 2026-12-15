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
    createdAt: {
      displayName: 'CreatedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    diskSizeBytes: {
      displayName: 'DiskSizeBytes';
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
    isCompacting: {
      displayName: 'IsCompacting';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
    lastCompactedAt: {
      displayName: 'LastCompactedAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    snapshotCount: {
      displayName: 'SnapshotCount';
      multiplicity: false;
      nullable: false;
      type: 'integer';
    };
    storeId: {
      displayName: 'StoreId';
      multiplicity: false;
      nullable: false;
      type: 'string';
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
   * Trigger a compaction cycle on the archive store to reclaim disk space and consolidate snapshots.
   */
  export interface Params {
    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly diskSizeBytes: ActionParam.PrimitiveType<'integer'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly entityId: ActionParam.PrimitiveType<'string'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly isCompacting?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly lastCompactedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly snapshotCount: ActionParam.PrimitiveType<'integer'>;

    readonly storeId: ActionParam.PrimitiveType<'string'>;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Trigger a compaction cycle on the archive store to reclaim disk space and consolidate snapshots.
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
 * Trigger a compaction cycle on the archive store to reclaim disk space and consolidate snapshots.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"integer">} diskSizeBytes
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} entityId
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"boolean">} [isCompacting]
 * @param {ActionParam.PrimitiveType<"timestamp">} [lastCompactedAt]
 * @param {ActionParam.PrimitiveType<"integer">} snapshotCount
 * @param {ActionParam.PrimitiveType<"string">} storeId
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface compactArchive extends ActionDefinition<compactArchive.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'compactArchive';
    description: 'Trigger a compaction cycle on the archive store to reclaim disk space and consolidate snapshots.';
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
