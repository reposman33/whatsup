export type Membership = {
  acceptedAt: string;
  contactId: string;
  contactEmail: string;
  groupId: string;
  invitedAt: string;
  inviterId: string;
  status: 'pending' | 'accepted' | 'declined';
}
