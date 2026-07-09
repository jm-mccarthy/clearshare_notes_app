import type { AppState, CapabilityPower } from "../domain/types";

const now = "2026-07-08T12:00:00.000Z";
const soon = "2026-08-08T12:00:00.000Z";

export const allPowers: CapabilityPower[] = ["read", "edit", "comment", "create_child", "delegate", "revoke"];

export function createSeedState(): AppState {
  return {
    activePersonaId: "owner",
    personas: [
      { id: "owner", name: "Owner", relationship: "Notebook owner" },
      { id: "spouse", name: "Spouse", relationship: "Household co-planner" },
      { id: "neighbor", name: "Neighbor", relationship: "Nearby emergency helper" },
      { id: "grandparent", name: "Grandparent", relationship: "Family support" },
      { id: "babysitter", name: "Babysitter", relationship: "Temporary caregiver" },
    ],
    notebooks: [
      {
        id: "nb-family-emergency",
        title: "Family Emergency Plan",
        description: "Local demo notebook for household emergency readiness.",
        ownerId: "owner",
        objectIds: ["obj-contacts", "obj-evacuation", "obj-medical", "obj-pets", "obj-utilities"],
        createdAt: now,
        updatedAt: now,
      },
    ],
    objects: [
      {
        id: "obj-contacts",
        notebookId: "nb-family-emergency",
        kind: "document",
        title: "Emergency Contacts",
        body: "911 for immediate danger.\nPrimary doctor: Dr. Patel, 555-0142.\nOut-of-state contact: Aunt Morgan, 555-0199.\nSchool office: 555-0118.",
        createdBy: "owner",
        createdAt: now,
        updatedAt: now,
      },
      {
        id: "obj-evacuation",
        notebookId: "nb-family-emergency",
        kind: "task",
        title: "Evacuation Checklist",
        body: "Grab go-bags, medication pouch, printed IDs, pet carriers, phone chargers, and house keys. Meet at the library parking lot if separated.",
        taskDone: false,
        createdBy: "owner",
        createdAt: now,
        updatedAt: now,
      },
      {
        id: "obj-medical",
        notebookId: "nb-family-emergency",
        kind: "note",
        title: "Medical Notes",
        body: "Medication pouch is in the upper kitchen cabinet. Allergy cards are inside each go-bag. Pediatric dose chart is clipped to the fridge.",
        createdBy: "owner",
        createdAt: now,
        updatedAt: now,
      },
      {
        id: "obj-pets",
        notebookId: "nb-family-emergency",
        kind: "document",
        title: "Pet Care Instructions",
        body: "Cat carrier is in the hall closet. Food is in the pantry bin. Vet: Oak Street Animal Clinic, 555-0133. Give one scoop dry food morning and evening.",
        createdBy: "owner",
        createdAt: now,
        updatedAt: now,
      },
      {
        id: "obj-utilities",
        notebookId: "nb-family-emergency",
        kind: "document",
        title: "Home Utility Shutoff Instructions",
        body: "Gas shutoff wrench hangs beside the meter. Water main is under the front flower bed cover. Electrical panel is in the garage; main breaker is labeled in red.",
        createdBy: "owner",
        createdAt: now,
        updatedAt: now,
      },
    ],
    capabilities: [
      {
        id: "cap-spouse-all-contacts",
        objectId: "obj-contacts",
        recipientId: "spouse",
        issuerId: "owner",
        powers: allPowers,
        delegationAllowed: true,
        createdAt: now,
      },
      {
        id: "cap-spouse-all-evacuation",
        objectId: "obj-evacuation",
        recipientId: "spouse",
        issuerId: "owner",
        powers: allPowers,
        delegationAllowed: true,
        createdAt: now,
      },
      {
        id: "cap-neighbor-utilities",
        objectId: "obj-utilities",
        recipientId: "neighbor",
        issuerId: "owner",
        powers: ["read", "comment"],
        expiresAt: soon,
        delegationAllowed: false,
        createdAt: now,
      },
      {
        id: "cap-grandparent-medical",
        objectId: "obj-medical",
        recipientId: "grandparent",
        issuerId: "owner",
        powers: ["read", "comment"],
        delegationAllowed: false,
        createdAt: now,
      },
      {
        id: "cap-babysitter-pets",
        objectId: "obj-pets",
        recipientId: "babysitter",
        issuerId: "owner",
        powers: ["read"],
        expiresAt: soon,
        delegationAllowed: false,
        createdAt: now,
      },
    ],
    activity: [
      {
        id: "act-seed",
        at: now,
        actorId: "owner",
        type: "object_created",
        summary: "Created the Family Emergency Plan demo notebook.",
      },
    ],
  };
}
