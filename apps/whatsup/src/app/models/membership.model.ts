export type Membership = {
  membershipId: string;
  acceptedAt: string;
  contactId: string;
  contactEmail: string; // id van de uitgenodigde contact
  groupId: string;
  invitedAt: string;
  inviterId: string; // id van de uitnodiger
  status: 'pending' | 'accepted' | 'declined';
}

export type MembershipStatus = 'pending' | 'declined' | 'accepted'