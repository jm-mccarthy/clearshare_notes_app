import { useEffect, useMemo, useState } from "react";
import { ActivityLog } from "./components/ActivityLog";
import { CapabilityInspector } from "./components/CapabilityInspector";
import { NotebookList } from "./components/NotebookList";
import { ObjectEditor } from "./components/ObjectEditor";
import { ShareCapabilityModal } from "./components/ShareCapabilityModal";
import { allPowers } from "./data/seed";
import { loadState, resetState, saveState } from "./data/store";
import { evaluateCapability } from "./domain/policy";
import type { ActivityEvent, AppState, Capability, CapabilityPower, NotebookObject, PersonaId } from "./domain/types";

const nowIso = () => new Date().toISOString();
const newId = (prefix: string) => `${prefix}-${crypto.randomUUID()}`;

export function App() {
  const [state, setState] = useState<AppState | null>(null);
  const [selectedNotebookId, setSelectedNotebookId] = useState<string>("nb-family-emergency");
  const [selectedObjectId, setSelectedObjectId] = useState<string>("obj-contacts");
  const [shareOpen, setShareOpen] = useState(false);

  useEffect(() => {
    loadState().then(setState).catch(() => setState(resetFallback()));
  }, []);

  useEffect(() => {
    if (state) void saveState(state);
  }, [state]);

  const selectedNotebook = state?.notebooks.find((notebook) => notebook.id === selectedNotebookId);
  const selectedObject = state?.objects.find((object) => object.id === selectedObjectId);

  const visibleObjects = useMemo(() => {
    if (!state || !selectedNotebook) return [];
    return selectedNotebook.objectIds
      .map((id) => state.objects.find((object) => object.id === id))
      .filter((object): object is NotebookObject => Boolean(object))
      .filter((object) => evaluateCapability(state, state.activePersonaId, object.id, "read").allowed);
  }, [state, selectedNotebook]);

  if (!state) {
    return <main className="appShell loading">Loading local notebook...</main>;
  }

  function updateState(updater: (current: AppState) => AppState) {
    setState((current) => (current ? updater(current) : current));
  }

  function appendActivity(current: AppState, event: Omit<ActivityEvent, "id" | "at">): AppState {
    return {
      ...current,
      activity: [{ ...event, id: newId("act"), at: nowIso() }, ...current.activity],
    };
  }

  function handlePersonaChange(personaId: PersonaId) {
    updateState((current) => ({ ...current, activePersonaId: personaId }));
  }

  function handleObjectSelect(objectId: string) {
    updateState((current) =>
      appendActivity(current, {
        actorId: current.activePersonaId,
        objectId,
        type: "object_viewed",
        summary: `${personaName(current, current.activePersonaId)} viewed ${objectTitle(current, objectId)}.`,
      }),
    );
    setSelectedObjectId(objectId);
  }

  function handleObjectSave(nextObject: NotebookObject) {
    updateState((current) => {
      const access = evaluateCapability(current, current.activePersonaId, nextObject.id, "edit");
      if (!access.allowed) {
        return appendActivity(current, {
          actorId: current.activePersonaId,
          objectId: nextObject.id,
          type: "access_denied",
          summary: `${personaName(current, current.activePersonaId)} was denied edit access to ${nextObject.title}.`,
        });
      }

      const updated = {
        ...current,
        objects: current.objects.map((object) => (object.id === nextObject.id ? { ...nextObject, updatedAt: nowIso() } : object)),
        notebooks: current.notebooks.map((notebook) =>
          notebook.id === nextObject.notebookId ? { ...notebook, updatedAt: nowIso() } : notebook,
        ),
      };
      return appendActivity(updated, {
        actorId: current.activePersonaId,
        objectId: nextObject.id,
        type: "object_edited",
        summary: `${personaName(current, current.activePersonaId)} edited ${nextObject.title}.`,
      });
    });
  }

  function handleGrantCapability(input: {
    recipientId: PersonaId;
    powers: CapabilityPower[];
    expiresAt?: string;
    delegationAllowed: boolean;
  }) {
    if (!selectedObject) return;

    updateState((current) => {
      const canDelegate = evaluateCapability(current, current.activePersonaId, selectedObject.id, "delegate").allowed;
      if (!canDelegate) {
        return appendActivity(current, {
          actorId: current.activePersonaId,
          objectId: selectedObject.id,
          type: "access_denied",
          summary: `${personaName(current, current.activePersonaId)} was denied delegation access to ${selectedObject.title}.`,
        });
      }

      const capability: Capability = {
        id: newId("cap"),
        objectId: selectedObject.id,
        recipientId: input.recipientId,
        issuerId: current.activePersonaId,
        powers: input.powers,
        expiresAt: input.expiresAt,
        delegationAllowed: input.delegationAllowed && input.powers.includes("delegate"),
        createdAt: nowIso(),
      };
      const updated = { ...current, capabilities: [capability, ...current.capabilities] };
      return appendActivity(updated, {
        actorId: current.activePersonaId,
        objectId: selectedObject.id,
        capabilityId: capability.id,
        type: "capability_granted",
        summary: `${personaName(current, current.activePersonaId)} granted ${personaName(current, input.recipientId)} ${input.powers.join(", ")} on ${selectedObject.title}.`,
      });
    });
    setShareOpen(false);
  }

  function handleRevoke(capabilityId: string) {
    updateState((current) => {
      const capability = current.capabilities.find((item) => item.id === capabilityId);
      if (!capability) return current;
      const canRevoke = evaluateCapability(current, current.activePersonaId, capability.objectId, "revoke").allowed;
      if (!canRevoke) {
        return appendActivity(current, {
          actorId: current.activePersonaId,
          objectId: capability.objectId,
          capabilityId,
          type: "access_denied",
          summary: `${personaName(current, current.activePersonaId)} was denied revoke access for ${objectTitle(current, capability.objectId)}.`,
        });
      }

      const updated = {
        ...current,
        capabilities: current.capabilities.map((item) =>
          item.id === capabilityId ? { ...item, revokedAt: nowIso(), revokedBy: current.activePersonaId } : item,
        ),
      };
      return appendActivity(updated, {
        actorId: current.activePersonaId,
        objectId: capability.objectId,
        capabilityId,
        type: "capability_revoked",
        summary: `${personaName(current, current.activePersonaId)} revoked ${personaName(current, capability.recipientId)}'s access to ${objectTitle(current, capability.objectId)}.`,
      });
    });
  }

  async function handleReset() {
    const seeded = await resetState();
    setState(seeded);
    setSelectedNotebookId("nb-family-emergency");
    setSelectedObjectId("obj-contacts");
  }

  return (
    <main className="appShell">
      <header className="topBar">
        <div>
          <p className="eyebrow">Local-first MVP</p>
          <h1>Capability Notebook</h1>
        </div>
        <div className="personaSwitcher">
          <label htmlFor="persona">Acting as</label>
          <select id="persona" value={state.activePersonaId} onChange={(event) => handlePersonaChange(event.target.value as PersonaId)}>
            {state.personas.map((persona) => (
              <option key={persona.id} value={persona.id}>
                {persona.name}
              </option>
            ))}
          </select>
          <button className="ghostButton" onClick={handleReset}>
            Reset demo
          </button>
        </div>
      </header>

      <section className="workspace">
        <NotebookList
          notebooks={state.notebooks}
          objects={visibleObjects}
          selectedNotebookId={selectedNotebookId}
          selectedObjectId={selectedObjectId}
          onNotebookSelect={setSelectedNotebookId}
          onObjectSelect={handleObjectSelect}
        />

        <ObjectEditor
          state={state}
          object={selectedObject}
          onSave={handleObjectSave}
          onShare={() => setShareOpen(true)}
        />

        <aside className="rightRail">
          <CapabilityInspector state={state} selectedObjectId={selectedObjectId} onRevoke={handleRevoke} />
          <ActivityLog state={state} />
        </aside>
      </section>

      {shareOpen && selectedObject ? (
        <ShareCapabilityModal
          state={state}
          object={selectedObject}
          allPowers={allPowers}
          onClose={() => setShareOpen(false)}
          onGrant={handleGrantCapability}
        />
      ) : null}
    </main>
  );
}

function resetFallback(): AppState {
  return {
    activePersonaId: "owner",
    personas: [],
    notebooks: [],
    objects: [],
    capabilities: [],
    activity: [],
  };
}

function personaName(state: AppState, personaId: PersonaId): string {
  return state.personas.find((persona) => persona.id === personaId)?.name ?? personaId;
}

function objectTitle(state: AppState, objectId: string): string {
  return state.objects.find((object) => object.id === objectId)?.title ?? objectId;
}
