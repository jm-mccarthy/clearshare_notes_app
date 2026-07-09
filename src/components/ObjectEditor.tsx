import { useEffect, useState } from "react";
import { evaluateCapability, explainDeniedPowers } from "../domain/policy";
import type { AppState, NotebookObject } from "../domain/types";

interface ObjectEditorProps {
  state: AppState;
  object?: NotebookObject;
  onSave: (object: NotebookObject) => void;
  onShare: () => void;
}

export function ObjectEditor({ state, object, onSave, onShare }: ObjectEditorProps) {
  const [draft, setDraft] = useState<NotebookObject | undefined>(object);

  useEffect(() => setDraft(object), [object]);

  if (!object || !draft) {
    return (
      <section className="editorPanel emptyPanel">
        <h2>No object selected</h2>
        <p>Select an object that the active persona can read.</p>
      </section>
    );
  }

  const canRead = evaluateCapability(state, state.activePersonaId, object.id, "read").allowed;
  const canEdit = evaluateCapability(state, state.activePersonaId, object.id, "edit").allowed;
  const canDelegate = evaluateCapability(state, state.activePersonaId, object.id, "delegate").allowed;
  const denied = explainDeniedPowers(state, state.activePersonaId, object.id);

  if (!canRead) {
    return (
      <section className="editorPanel emptyPanel">
        <h2>Access denied</h2>
        <p>The active persona does not hold a readable capability for this object.</p>
      </section>
    );
  }

  return (
    <section className="editorPanel">
      <div className="editorHeader">
        <div>
          <span className={`kindPill ${object.kind}`}>{object.kind}</span>
          <input
            className="titleInput"
            value={draft.title}
            disabled={!canEdit}
            onChange={(event) => setDraft({ ...draft, title: event.target.value })}
          />
        </div>
        <div className="editorActions">
          <button className="ghostButton" disabled={!canDelegate} onClick={onShare}>
            Share
          </button>
          <button disabled={!canEdit} onClick={() => onSave(draft)}>
            Save
          </button>
        </div>
      </div>

      {object.kind === "task" ? (
        <label className="checkRow">
          <input
            type="checkbox"
            checked={Boolean(draft.taskDone)}
            disabled={!canEdit}
            onChange={(event) => setDraft({ ...draft, taskDone: event.target.checked })}
          />
          Task complete
        </label>
      ) : null}

      <textarea
        value={draft.body}
        disabled={!canEdit}
        onChange={(event) => setDraft({ ...draft, body: event.target.value })}
      />

      <div className="permissionSummary">
        <strong>Capability clarity</strong>
        <p>
          This persona can {canEdit ? "read and edit" : "read only"}. Cannot: {denied.length ? denied.join(", ") : "none"}.
        </p>
      </div>
    </section>
  );
}
