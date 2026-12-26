import { Contact, Group, Membership } from "@models";

export type GroupOverview = {
  contact: Contact;
  group: Group;
  membership: Membership
}