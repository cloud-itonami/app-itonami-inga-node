import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace mintIdentityKey {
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
    identityKeyFingerprint: {
      displayName: 'IdentityKeyFingerprint';
      multiplicity: false;
      nullable: true;
      type: 'string';
    };
    isLive: {
      displayName: 'IsLive';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
    nodeId: {
      displayName: 'NodeId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    port: {
      displayName: 'Port';
      multiplicity: false;
      nullable: false;
      type: 'integer';
    };
    startedAt: {
      displayName: 'StartedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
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
   * Generate a new identity key pair for a witness node. Keys are generated locally and never distributed.
   */
  export interface Params {
    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly entityId: ActionParam.PrimitiveType<'string'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly identityKeyFingerprint?: ActionParam.PrimitiveType<'string'> | null;

    readonly isLive?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly nodeId: ActionParam.PrimitiveType<'string'>;

    readonly port: ActionParam.PrimitiveType<'integer'>;

    readonly startedAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Generate a new identity key pair for a witness node. Keys are generated locally and never distributed.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: mintIdentityKey.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<mintIdentityKey.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Generate a new identity key pair for a witness node. Keys are generated locally and never distributed.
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
 * @param {ActionParam.PrimitiveType<"string">} [identityKeyFingerprint]
 * @param {ActionParam.PrimitiveType<"boolean">} [isLive]
 * @param {ActionParam.PrimitiveType<"string">} nodeId
 * @param {ActionParam.PrimitiveType<"integer">} port
 * @param {ActionParam.PrimitiveType<"timestamp">} startedAt
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface mintIdentityKey extends ActionDefinition<mintIdentityKey.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'mintIdentityKey';
    description: 'Generate a new identity key pair for a witness node. Keys are generated locally and never distributed.';
    displayName: 'Mint Identity Key';
    modifiedEntities: {
      WitnessNode: {
        created: true;
        modified: false;
      };
    };
    parameters: mintIdentityKey.ParamsDefinition;
    rid: 'ri.action.mint-identity-key';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'mint-identity-key';

    signatures: mintIdentityKey.Signatures;
  };
  apiName: 'mintIdentityKey';
  type: 'action';
  unsanitizedApiName: 'mint-identity-key';
  osdkMetadata: typeof $osdkMetadata;
}

export const mintIdentityKey: mintIdentityKey = {
  apiName: 'mintIdentityKey',
  type: 'action',
  unsanitizedApiName: 'mint-identity-key',
  osdkMetadata: $osdkMetadata,
};
