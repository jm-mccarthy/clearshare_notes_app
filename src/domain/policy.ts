import type { AppState, Capability, CapabilityPower, CapabilityStatus, NotebookObject, PersonaId } from "./types";

export interface CapabilityEvaluation {
  allowed: boolean;
  status: CapabilityStatus;
  matchingCapabilities: Capability[];
  missingPower?: CapabilityPower;
  reason?: string;
}

export function getCapabilityStatus(capability: Capability, now = new Date()): CapabilityStatus {
  if (capability.revokedAt) return "revoked";
  if (capability.expiresAt && new Date(capability.expiresAt) <= now) return "expired";
  return "active";
}

export function getObjectOwner(state: AppState, object: NotebookObject): PersonaId {
  const notebook = state.notebooks.find((item) => item.id === object.notebookId);
  return notebook?.ownerId ?? object.createdBy;
}

export function evaluateCapability(
  state: AppState,
  actorId: PersonaId,
  objectId: string,
  requiredPower: CapabilityPower,
  now = new Date(),
): CapabilityEvaluation {
  const object = state.objects.find((item) => item.id === objectId);
  if (!object) {
    return {
      allowed: false,
      status: "revoked",
      matchingCapabilities: [],
      missingPower: requiredPower,
      reason: "Object does not exist.",
    };
  }

  // The local owner is the root authority for the demo. Everyone else must
  // present an active, object-scoped capability with the exact requested power.
  if (getObjectOwner(state, object) === actorId) {
    return {
      allowed: true,
      status: "active",
      matchingCapabilities: [],
    };
  }

  const matchingCapabilities = state.capabilities.filter(
    (capability) => capability.objectId === objectId && capability.recipientId === actorId,
  );
  const activeCapabilities = matchingCapabilities.filter((capability) => getCapabilityStatus(capability, now) === "active");
  const allowed = activeCapabilities.some((capability) => capability.powers.includes(requiredPower));

  return {
    allowed,
    status: activeCapabilities.length > 0 ? "active" : matchingCapabilities[0] ? getCapabilityStatus(matchingCapabilities[0], now) : "revoked",
    matchingCapabilities,
    missingPower: allowed ? undefined : requiredPower,
    reason: allowed
      ? undefined
      : matchingCapabilities.length === 0
        ? "No capability grants this persona access to the object."
        : "Existing capabilities do not grant the requested power or are inactive.",
  };
}

export function assertCan(
  state: AppState,
  actorId: PersonaId,
  objectId: string,
  requiredPower: CapabilityPower,
): void {
  const result = evaluateCapability(state, actorId, objectId, requiredPower);
  if (!result.allowed) {
    throw new Error(result.reason ?? `Missing capability power: ${requiredPower}`);
  }
}

export function explainDeniedPowers(state: AppState, actorId: PersonaId, objectId: string): CapabilityPower[] {
  const powers: CapabilityPower[] = ["read", "edit", "comment", "create_child", "delegate", "revoke"];
  return powers.filter((power) => !evaluateCapability(state, actorId, objectId, power).allowed);
}
