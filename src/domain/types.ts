export type PersonaId = "owner" | "spouse" | "neighbor" | "grandparent" | "babysitter";

export type ObjectKind = "note" | "task" | "document";

export type CapabilityPower =
  | "read"
  | "edit"
  | "comment"
  | "create_child"
  | "delegate"
  | "revoke";

export type CapabilityStatus = "active" | "expired" | "revoked";

export interface Persona {
  id: PersonaId;
  name: string;
  relationship: string;
}

export interface Notebook {
  id: string;
  title: string;
  description: string;
  ownerId: PersonaId;
  objectIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface NotebookObject {
  id: string;
  notebookId: string;
  kind: ObjectKind;
  title: string;
  body: string;
  taskDone?: boolean;
  parentId?: string;
  createdBy: PersonaId;
  createdAt: string;
  updatedAt: string;
}

export interface Capability {
  id: string;
  objectId: string;
  recipientId: PersonaId;
  issuerId: PersonaId;
  powers: CapabilityPower[];
  expiresAt?: string;
  delegationAllowed: boolean;
  revokedAt?: string;
  revokedBy?: PersonaId;
  createdAt: string;
}

export interface ActivityEvent {
  id: string;
  at: string;
  actorId: PersonaId;
  objectId?: string;
  capabilityId?: string;
  type:
    | "object_created"
    | "object_viewed"
    | "object_edited"
    | "capability_granted"
    | "capability_revoked"
    | "access_denied";
  summary: string;
}

export interface AppState {
  personas: Persona[];
  activePersonaId: PersonaId;
  notebooks: Notebook[];
  objects: NotebookObject[];
  capabilities: Capability[];
  activity: ActivityEvent[];
}
