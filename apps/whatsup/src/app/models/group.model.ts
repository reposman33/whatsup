export type Group = {
  createdAt: string;
  creatorId: string;
  description: string;
  groupId: string;
  name: string;
}

export type New<T> = Omit<T, 'groupId'>

// Een pendingGroup is een groep waarvoor iemand is uitgenodigd. Bij accepteren stuurt hij de invitationId, de id van de uitnodiger en de groupId terug als verificatie
export type PendingGroup = Group & {
  createdBy: string;
  fromUserId: string;
  invitationId: string;
  toUserId: string;
}