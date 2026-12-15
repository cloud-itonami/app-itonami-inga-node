import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace establishSeam {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    createdAt: {
      displayName: 'CreatedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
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
    isEstablished: {
      displayName: 'IsEstablished';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
    lastSyncedAt: {
      displayName: 'LastSyncedAt';
      multiplicity: false;
      nullable: true;
      type: 'timestamp';
    };
    peerNodeId: {
      displayName: 'PeerNodeId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    protocolVersion: {
      displayName: 'ProtocolVersion';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    seamId: {
      displayName: 'SeamId';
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
   * Open a new seam to a peer witness node, performing handshake and protocol negotiation.
   */
  export interface Params {
    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly entityId: ActionParam.PrimitiveType<'string'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly isEstablished?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly lastSyncedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly peerNodeId: ActionParam.PrimitiveType<'string'>;

    readonly protocolVersion: ActionParam.PrimitiveType<'string'>;

    readonly seamId: ActionParam.PrimitiveType<'string'>;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Open a new seam to a peer witness node, performing handshake and protocol negotiation.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: establishSeam.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<establishSeam.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Open a new seam to a peer witness node, performing handshake and protocol negotiation.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} entityId
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"boolean">} [isEstablished]
 * @param {ActionParam.PrimitiveType<"timestamp">} [lastSyncedAt]
 * @param {ActionParam.PrimitiveType<"string">} peerNodeId
 * @param {ActionParam.PrimitiveType<"string">} protocolVersion
 * @param {ActionParam.PrimitiveType<"string">} seamId
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface establishSeam extends ActionDefinition<establishSeam.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'establishSeam';
    description: 'Open a new seam to a peer witness node, performing handshake and protocol negotiation.';
    displayName: 'Establish Seam';
    modifiedEntities: {
      RefSeam: {
        created: true;
        modified: false;
      };
    };
    parameters: establishSeam.ParamsDefinition;
    rid: 'ri.action.establish-seam';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'establish-seam';

    signatures: establishSeam.Signatures;
  };
  apiName: 'establishSeam';
  type: 'action';
  unsanitizedApiName: 'establish-seam';
  osdkMetadata: typeof $osdkMetadata;
}

export const establishSeam: establishSeam = {
  apiName: 'establishSeam',
  type: 'action',
  unsanitizedApiName: 'establish-seam',
  osdkMetadata: $osdkMetadata,
};
