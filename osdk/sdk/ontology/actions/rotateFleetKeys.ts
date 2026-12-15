import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace rotateFleetKeys {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    basePort: {
      displayName: 'BasePort';
      multiplicity: false;
      nullable: false;
      type: 'integer';
    };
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
    keyRotationIntervalDays: {
      displayName: 'KeyRotationIntervalDays';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    nodeCount: {
      displayName: 'NodeCount';
      multiplicity: false;
      nullable: false;
      type: 'integer';
    };
    profileId: {
      displayName: 'ProfileId';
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
   * Initiate an identity key rotation across all witness nodes in the fleet according to the configured interval.
   */
  export interface Params {
    readonly basePort: ActionParam.PrimitiveType<'integer'>;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly entityId: ActionParam.PrimitiveType<'string'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly keyRotationIntervalDays?: ActionParam.PrimitiveType<'integer'> | null;

    readonly nodeCount: ActionParam.PrimitiveType<'integer'>;

    readonly profileId: ActionParam.PrimitiveType<'string'>;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Initiate an identity key rotation across all witness nodes in the fleet according to the configured interval.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: rotateFleetKeys.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<rotateFleetKeys.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Initiate an identity key rotation across all witness nodes in the fleet according to the configured interval.
 *
 * **Note on null values:** _For optional parameters, explicitly providing a null value instead of undefined
 * can change the behavior of the applied action. If prefills are configured, null prevents them
 * from being applied. If a parameter modifies an object's property, null will clear the data from
 * the object, whereas undefined would not modify that property._
 * @param {ActionParam.PrimitiveType<"integer">} basePort
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} entityId
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"integer">} [keyRotationIntervalDays]
 * @param {ActionParam.PrimitiveType<"integer">} nodeCount
 * @param {ActionParam.PrimitiveType<"string">} profileId
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface rotateFleetKeys extends ActionDefinition<rotateFleetKeys.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'rotateFleetKeys';
    description: 'Initiate an identity key rotation across all witness nodes in the fleet according to the configured interval.';
    displayName: 'Rotate Fleet Keys';
    modifiedEntities: {
      FleetProfile: {
        created: true;
        modified: false;
      };
    };
    parameters: rotateFleetKeys.ParamsDefinition;
    rid: 'ri.action.rotate-fleet-keys';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'rotate-fleet-keys';

    signatures: rotateFleetKeys.Signatures;
  };
  apiName: 'rotateFleetKeys';
  type: 'action';
  unsanitizedApiName: 'rotate-fleet-keys';
  osdkMetadata: typeof $osdkMetadata;
}

export const rotateFleetKeys: rotateFleetKeys = {
  apiName: 'rotateFleetKeys',
  type: 'action',
  unsanitizedApiName: 'rotate-fleet-keys',
  osdkMetadata: $osdkMetadata,
};
