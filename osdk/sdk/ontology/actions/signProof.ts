import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace signProof {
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
    isVerified: {
      displayName: 'IsVerified';
      multiplicity: false;
      nullable: true;
      type: 'boolean';
    };
    proofId: {
      displayName: 'ProofId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    proofType: {
      displayName: 'ProofType';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    signatureLength: {
      displayName: 'SignatureLength';
      multiplicity: false;
      nullable: true;
      type: 'integer';
    };
    signedAt: {
      displayName: 'SignedAt';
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
   * Produce a cryptographic proof attesting to the validity of a ref-plane transition or archive sync event.
   */
  export interface Params {
    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly entityId: ActionParam.PrimitiveType<'string'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly isVerified?: ActionParam.PrimitiveType<'boolean'> | null;

    readonly proofId: ActionParam.PrimitiveType<'string'>;

    readonly proofType: ActionParam.PrimitiveType<'string'>;

    readonly signatureLength?: ActionParam.PrimitiveType<'integer'> | null;

    readonly signedAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly updatedAt?: ActionParam.PrimitiveType<'timestamp'> | null;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    /**
     * Produce a cryptographic proof attesting to the validity of a ref-plane transition or archive sync event.
     */
    applyAction<OP extends ApplyActionOptions>(
      args: signProof.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<signProof.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 * Produce a cryptographic proof attesting to the validity of a ref-plane transition or archive sync event.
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
 * @param {ActionParam.PrimitiveType<"boolean">} [isVerified]
 * @param {ActionParam.PrimitiveType<"string">} proofId
 * @param {ActionParam.PrimitiveType<"string">} proofType
 * @param {ActionParam.PrimitiveType<"integer">} [signatureLength]
 * @param {ActionParam.PrimitiveType<"timestamp">} signedAt
 * @param {ActionParam.PrimitiveType<"timestamp">} [updatedAt]
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface signProof extends ActionDefinition<signProof.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'signProof';
    description: 'Produce a cryptographic proof attesting to the validity of a ref-plane transition or archive sync event.';
    displayName: 'Sign Proof';
    modifiedEntities: {
      ProofArtifact: {
        created: true;
        modified: false;
      };
    };
    parameters: signProof.ParamsDefinition;
    rid: 'ri.action.sign-proof';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'sign-proof';

    signatures: signProof.Signatures;
  };
  apiName: 'signProof';
  type: 'action';
  unsanitizedApiName: 'sign-proof';
  osdkMetadata: typeof $osdkMetadata;
}

export const signProof: signProof = {
  apiName: 'signProof',
  type: 'action',
  unsanitizedApiName: 'sign-proof',
  osdkMetadata: $osdkMetadata,
};
