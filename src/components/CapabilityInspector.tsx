import { getCapabilityStatus } from "../domain/policy";
import type { AppState, Capability } from "../domain/types";

interface CapabilityInspectorProps {
  state: AppState;
  selectedObjectId: string;
  onRevoke: (capabilityId: string) => void;
}

export function CapabilityInspector({ state, selectedObjectId, onRevoke }: CapabilityInspectorProps) {
  const capabilities = state.capabilities.filter((capability) => capability.objectId === selectedObjectId);
  const object = state.objects.find((item) => item.id === selectedObjectId);

  return (
    <section className="sidePanel">
      <h2>Capability Inspector</h2>
      <p className="muted">{object ? object.title : "Select an object"} capability records.</p>
      <div className="capabilityStack">
        {capabilities.length === 0 ? <p className="muted">No delegated capabilities yet.</p> : null}
        {capabilities.map((capability) => (
          <CapabilityCard key={capability.id} state={state} capability={capability} onRevoke={onRevoke} />
        ))}
      </div>
    </section>
  );
}

function CapabilityCard({
  state,
  capability,
  onRevoke,
}: {
  state: AppState;
  capability: Capability;
  onRevoke: (capabilityId: string) => void;
}) {
  const status = getCapabilityStatus(capability);
  const recipient = state.personas.find((persona) => persona.id === capability.recipientId);
  const issuer = state.personas.find((persona) => persona.id === capability.issuerId);
  const object = state.objects.find((item) => item.id === capability.objectId);

  return (
    <article className={`capabilityCard ${status}`}>
      <div className="cardTopline">
        <strong>{recipient?.name ?? capability.recipientId}</strong>
        <span>{status}</span>
      </div>
      <p>Object: {object?.title ?? capability.objectId}</p>
      <p>Issued by: {issuer?.name ?? capability.issuerId}</p>
      <p>Can: {capability.powers.join(", ")}</p>
      <p>Cannot: {["read", "edit", "comment", "create_child", "delegate", "revoke"].filter((power) => !capability.powers.includes(power as never)).join(", ") || "none"}</p>
      <p>Expires: {capability.expiresAt ? new Date(capability.expiresAt).toLocaleString() : "No expiration"}</p>
      <p>Delegation: {capability.delegationAllowed ? "Allowed" : "Not allowed"}</p>
      {capability.revokedAt ? <p>Revoked: {new Date(capability.revokedAt).toLocaleString()}</p> : null}
      <button disabled={status !== "active"} onClick={() => onRevoke(capability.id)}>
        Revoke
      </button>
    </article>
  );
}
