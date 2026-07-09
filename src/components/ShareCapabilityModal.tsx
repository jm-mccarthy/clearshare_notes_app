import { useState } from "react";
import type { AppState, CapabilityPower, NotebookObject, PersonaId } from "../domain/types";

interface ShareCapabilityModalProps {
  state: AppState;
  object: NotebookObject;
  allPowers: CapabilityPower[];
  onClose: () => void;
  onGrant: (input: {
    recipientId: PersonaId;
    powers: CapabilityPower[];
    expiresAt?: string;
    delegationAllowed: boolean;
  }) => void;
}

export function ShareCapabilityModal({ state, object, allPowers, onClose, onGrant }: ShareCapabilityModalProps) {
  const recipients = state.personas.filter((persona) => persona.id !== state.activePersonaId);
  const [recipientId, setRecipientId] = useState<PersonaId>(recipients[0]?.id ?? "spouse");
  const [powers, setPowers] = useState<CapabilityPower[]>(["read"]);
  const [expiresAt, setExpiresAt] = useState("");
  const [delegationAllowed, setDelegationAllowed] = useState(false);

  function togglePower(power: CapabilityPower) {
    setPowers((current) => (current.includes(power) ? current.filter((item) => item !== power) : [...current, power]));
  }

  return (
    <div className="modalBackdrop" role="dialog" aria-modal="true" aria-label="Create share capability">
      <div className="modal">
        <div className="modalHeader">
          <div>
            <p className="eyebrow">Create capability</p>
            <h2>{object.title}</h2>
          </div>
          <button className="ghostButton" onClick={onClose}>
            Close
          </button>
        </div>

        <label>
          Recipient
          <select value={recipientId} onChange={(event) => setRecipientId(event.target.value as PersonaId)}>
            {recipients.map((persona) => (
              <option key={persona.id} value={persona.id}>
                {persona.name} - {persona.relationship}
              </option>
            ))}
          </select>
        </label>

        <fieldset>
          <legend>Allowed actions</legend>
          <div className="powerGrid">
            {allPowers.map((power) => (
              <label key={power} className="powerToggle">
                <input type="checkbox" checked={powers.includes(power)} onChange={() => togglePower(power)} />
                {power.replace("_", " ")}
              </label>
            ))}
          </div>
        </fieldset>

        <label>
          Expiration
          <input type="datetime-local" value={expiresAt} onChange={(event) => setExpiresAt(event.target.value)} />
        </label>

        <label className="checkRow">
          <input
            type="checkbox"
            checked={delegationAllowed}
            disabled={!powers.includes("delegate")}
            onChange={(event) => setDelegationAllowed(event.target.checked)}
          />
          Delegation allowed
        </label>

        <div className="shareCardPreview">
          <strong>Share card preview</strong>
          <p>Object: {object.title}</p>
          <p>Recipient: {state.personas.find((persona) => persona.id === recipientId)?.name}</p>
          <p>Can: {powers.length ? powers.join(", ") : "nothing selected"}</p>
          <p>Cannot: {allPowers.filter((power) => !powers.includes(power)).join(", ") || "none"}</p>
          <p>Expires: {expiresAt ? new Date(expiresAt).toLocaleString() : "No expiration"}</p>
          <p>Delegation: {delegationAllowed ? "Allowed" : "Not allowed"}</p>
          <p>Status: active when created</p>
        </div>

        <button disabled={powers.length === 0} onClick={() => onGrant({ recipientId, powers, expiresAt: expiresAt || undefined, delegationAllowed })}>
          Grant capability
        </button>
      </div>
    </div>
  );
}
