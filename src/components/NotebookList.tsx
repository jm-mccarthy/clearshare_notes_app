import type { Notebook, NotebookObject } from "../domain/types";

interface NotebookListProps {
  notebooks: Notebook[];
  objects: NotebookObject[];
  selectedNotebookId: string;
  selectedObjectId: string;
  onNotebookSelect: (id: string) => void;
  onObjectSelect: (id: string) => void;
}

export function NotebookList({
  notebooks,
  objects,
  selectedNotebookId,
  selectedObjectId,
  onNotebookSelect,
  onObjectSelect,
}: NotebookListProps) {
  return (
    <aside className="leftRail">
      <h2>Notebooks</h2>
      <div className="notebookStack">
        {notebooks.map((notebook) => (
          <button
            key={notebook.id}
            className={notebook.id === selectedNotebookId ? "notebookItem selected" : "notebookItem"}
            onClick={() => onNotebookSelect(notebook.id)}
          >
            <strong>{notebook.title}</strong>
            <span>{notebook.description}</span>
          </button>
        ))}
      </div>

      <h2>Visible Objects</h2>
      <div className="objectStack">
        {objects.length === 0 ? <p className="muted">No readable objects for this persona.</p> : null}
        {objects.map((object) => (
          <button
            key={object.id}
            className={object.id === selectedObjectId ? "objectItem selected" : "objectItem"}
            onClick={() => onObjectSelect(object.id)}
          >
            <span className={`kindPill ${object.kind}`}>{object.kind}</span>
            <strong>{object.title}</strong>
          </button>
        ))}
      </div>
    </aside>
  );
}
