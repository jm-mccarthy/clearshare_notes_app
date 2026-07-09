import type { AppState } from "../domain/types";

export function ActivityLog({ state }: { state: AppState }) {
  return (
    <section className="sidePanel activityPanel">
      <h2>Activity Log</h2>
      <div className="activityList">
        {state.activity.map((event) => (
          <article key={event.id} className="activityItem">
            <span>{new Date(event.at).toLocaleString()}</span>
            <strong>{event.type.replace("_", " ")}</strong>
            <p>{event.summary}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
