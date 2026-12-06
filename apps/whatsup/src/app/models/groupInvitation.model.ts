export type GroupInvitation = {
  id: string;
  acceptedAt: string;
  createdAt: string;
  fromUserId: string;
  groupId: string;
  status: 'accepted' | 'declined' | 'pending';
  toUserId: string;
}
