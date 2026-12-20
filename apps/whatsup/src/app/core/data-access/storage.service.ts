import { Contact, Group, Membership, New, PendingGroup } from '@models';
import { Message } from '@models';
import { Observable } from 'rxjs';
import { DocumentData, DocumentReference } from '@angular/fire/firestore';
import { Invitation } from '../../models/invitation.model';

export abstract class StorageService {

  abstract addGroup(group: New<Group>): Promise<DocumentReference<DocumentData, DocumentData>>

  abstract addGroupInvitations(contacts: Contact[], fromUserId: string, groupId: string): void

  abstract addMembership(membership: Membership): Promise<DocumentReference<DocumentData, DocumentData>>

  abstract addMessage(message: Message): void

  abstract deleteGroupMembership(groupId: string, userId: string, confirmationPrompt: string): Promise<void>
  
  abstract deleteMemberShipOfGroup(groupId: string, contactId: string): Promise<void>

  abstract getContact(id: string): Promise<Contact | undefined>
  
  abstract getContacts(): Observable<Contact[]>

  abstract getContactsByGroup(groupId: string | undefined): Observable<Contact[]>
  
  abstract getGroup(groupId: string): Observable<Group>

  abstract getGroups(id: string, status: string[]): Observable<{group: Group; contact: Contact; membership: Membership}[]>

  abstract getInvitation(groupId: string, contactId: string): Observable<Invitation | undefined>

  abstract getMembershipsByGroupId(groupId: string): Observable<Membership[]>

  abstract getMessagesByGroup(id: string | undefined): Observable<Message[]>

  abstract getPendingGroups(userId: string): Observable<(PendingGroup[])>

  abstract updateGroup(groupId: string, group: Partial<Group>): void
  
  abstract updateGroupInvitation(membershipId: string, groupId: string, status: 'accept' | 'decline', userId: string): void

}
