import { ContactWithId, Membership } from "@models";

export type ContactsWithMembership = {
  contact: ContactWithId;
  membership: Membership;
}
