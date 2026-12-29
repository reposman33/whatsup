import { Contact, Membership } from "@models";

export type ContactsWithMembership = {
  contact: Contact;
  membership: Membership;
}
