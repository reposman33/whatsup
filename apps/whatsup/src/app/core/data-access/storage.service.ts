import { DocumentData, DocumentReference } from '@angular/fire/firestore';
import { Observable } from 'rxjs';
import { Contact, ContactsWithMembership, Group, GroupOverview, Invitation, Membership, MembershipStatus, Message, New } from '@models';

export abstract class StorageService {

  abstract addGroup(group: New<Group>): Promise<DocumentReference<DocumentData, DocumentData>>

  abstract addMembership(membership: Membership): Promise<DocumentReference<DocumentData, DocumentData>>

  abstract addMessage(message: Message): void

  abstract deleteGroup(groupId: string): Promise<void>
  
  abstract deleteMemberShipOfGroup(contactId: string, groupId: string): Promise<void>

  abstract getContact(id: string): Promise<Contact | undefined>
  
  abstract getContacts(): Observable<Contact[]>

  abstract getContactsByGroup(groupId: string, filterIds?: string[]): Observable<Contact[]>

  abstract getContactsWithMembershipByGroup(groupId: string | undefined, filterIds: string[]): Observable<ContactsWithMembership[]>
  
  abstract getGroup(groupId: string): Observable<Group>

  abstract getGroups(id: string, status: string[]): Observable<GroupOverview[]>

  abstract getInvitation(groupId: string, contactId: string): Observable<Invitation | undefined>

  abstract getMembershipsByGroup(groupId: string): Observable<Membership[]>

  abstract getMessagesByGroup(id: string | undefined): Observable<Message[]>
  
  abstract getPendingContactsForGroup(groupId: string): Observable<Set<string>>

  abstract updateContact(contactId: string, contact: Partial<Contact>): void

  abstract updateGroup(groupId: string, group: Partial<Group>): void
  
  abstract updateMembership(membershipId: string, groupId: string, status: MembershipStatus, userId: string): void

}
