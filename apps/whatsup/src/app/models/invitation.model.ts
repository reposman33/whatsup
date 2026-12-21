import { Contact } from "./contact.model"
import { Group } from "./group.model"
import { Membership } from "./membership.model"

export type Invitation = {
  inviter: Contact
  group: Group
  membership: Membership,
}