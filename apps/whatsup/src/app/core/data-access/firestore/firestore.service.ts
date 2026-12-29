import { inject, Injectable } from '@angular/core';
import {
  addDoc, collection, collectionData, doc, documentId,
  getDoc, Firestore, query, where, orderBy, DocumentReference,
  DocumentData, getDocs, docData, updateDoc, limit
} from '@angular/fire/firestore';
import { deleteDoc, writeBatch } from 'firebase/firestore';
import { Observable, combineLatest, firstValueFrom, map, of, switchMap } from 'rxjs';

import { Contact, ContactsWithMembership, Group, GroupOverview, Invitation, Membership, MembershipStatus, Message, New } from '@models';
import { StorageService } from '../storage.service';
import { UtilsService } from '@services';

@Injectable({
  providedIn: 'root',
})
export class FirestoreService implements StorageService{

  private firestore = inject(Firestore);
  private utilsService = inject(UtilsService);

  async addGroup(group: New<Group>): Promise<DocumentReference<DocumentData, DocumentData>> {
    const groupCollectionRef = collection(this.firestore, 'groups')
    return await addDoc(groupCollectionRef, group)
  }

  addMembership(membership: Membership): Promise<DocumentReference<DocumentData, DocumentData>> {
    const membershipsCollectionRef = collection(this.firestore, 'memberships')
    return addDoc(membershipsCollectionRef, membership)
  }

  async addMessage(message: Message): Promise<void> {
    const messagesCollection = collection(this.firestore, 'messages')
    await addDoc(messagesCollection, message)
  }

  async deleteGroup(groupId: string): Promise<void> {
    const groupCollectionRef = doc(this.firestore, 'groups', groupId)
    return await deleteDoc(groupCollectionRef)
  }

  async deleteMemberShipOfGroup(contactId: string, groupId: string ) {
    const membershipQuery = query(collection(this.firestore, 'memberships'), where('contactId', '==', contactId), where('groupId', '==', groupId))
    const membershipDocs = await getDocs(membershipQuery)

    if(membershipDocs.empty) {
      throw new Error(`Geen membership gevonden voor contact met id: ${contactId}`)
    }
    const batch = writeBatch(this.firestore)
    membershipDocs.docs.forEach(doc => batch.delete(doc.ref))
    await batch.commit()
  }

  async getContact(id: string): Promise<Contact | undefined> {
    const docRef = doc(this.firestore, `contacts/${id}`);
    const snap = await getDoc(docRef);
    if (!snap.exists()) return undefined;
    const data = await snap.data() as Contact;

    // attach id if needed
    return { ...data, id: snap.id } as Contact;
  }

  getContacts(): Observable<Contact[]> {
    const contactsRef = collection(this.firestore, 'contacts');
    return collectionData(contactsRef, { idField: 'contactId' }) as Observable<Contact[]>;    
  }

/**
 * 
 * @param groupId id van de groep waar contacts lid van zijn 
 * @param filterIds ids die niet meegenomen moeten worden
 * @returns 
 */
  getContactsByGroup(groupId: string, filterIds: string[] = []): Observable<Contact[]> {
    if (!groupId) {
      return of([]) as Observable<Contact[]>;
    }
  
    return (this.getMembershipsByGroup(groupId))
    .pipe(
      switchMap(async (memberships: Membership[]) => {
        const contactIds = memberships
        .map(m => m.contactId)
        .filter(id => !filterIds.includes(id))

        if(!contactIds.length) {
          return []
        }

        const chunks: string[][] = []
        for(let i = 0; i < contactIds.length; i += 30) {
          chunks.push(contactIds.slice(i, i+30))
        }

        const snapshots = await Promise.all(
          chunks.map(ids => getDocs(query(collection(this.firestore, 'contacts'), where(documentId(), "in", ids))))
        )
        return snapshots.flatMap(s => s.docs.map(doc => ({contactId: doc.id, ...(doc.data() as Omit<Contact, 'contactId'>)})))
      })
    )
  }

  getContactsWithMembershipByGroup(groupId: string, filterIds: string[] = []): Observable<ContactsWithMembership[]> {
    return combineLatest([
      this.getContactsByGroup(groupId, filterIds),
      this.getMembershipsByGroup(groupId)
    ])
    .pipe(
      map(([contacts, memberships]) => {

        const contactsByContactId = new Map(contacts.map((c: Contact ) => [c.contactId, c] as const))
        return memberships.flatMap((membership: Membership) => {
          const contact = contactsByContactId.get(membership.contactId)
          return contact ? {contact, membership} : []
        })
      })
    )
  }

  getMembershipsByGroup(groupId: string): Observable<Membership[]> {
    if (!groupId) {
      return of([]) as Observable<Membership[]>;
    }
    const membershipsQuery = query(collection(this.firestore, 'memberships'), where("groupId", "==", groupId))
    return (collectionData(membershipsQuery, {idField: 'membershipId'}) as Observable<Membership[]>)
  }

  getGroup(groupId: string): Observable<Group>{
    const groupDocRef = doc(this.firestore, `groups/${groupId}`);
    return docData(groupDocRef) as Observable<Group>;
  }

  getGroups(userId: string, status: string[]): Observable<GroupOverview[]> {
    const membershipQuery = query(collection(this.firestore, 'memberships'),
      where("contactId","==",userId),
      where("status", "in", status)
    );

    return (collectionData(membershipQuery, {idField: 'membershipId'}) as Observable<Membership[]>)
    .pipe(
      switchMap((memberships: Membership[]): Observable<GroupOverview[]> => {

        const groupIds = memberships.map( (membership: Membership): string => membership.groupId);
        const inviterIds = memberships.map( (membership: Membership): string => membership.inviterId);

        if(groupIds.length === 0) {
          return of([]) as Observable<GroupOverview[]>
        }
        const contactsQuery = query(collection(this.firestore,'contacts'), where(documentId(), "in", inviterIds))
        const groupsQuery = query(collection(this.firestore, 'groups'), where(documentId(), "in", groupIds));

        return combineLatest([
          collectionData(groupsQuery, {idField: 'groupId'}) as Observable<Group[]>,
          collectionData(contactsQuery, {idField: 'contactId'}) as Observable<Contact[]>,
        ])
        .pipe(
          map(([groups, contacts]): GroupOverview[] => {
            const groupsById = new Map(groups.map((group: Group) => [group.groupId,group]))
            const contactsById = new Map(contacts.map((contact: Contact) => [contact.contactId,contact]))

            return memberships.flatMap((membership: Membership): GroupOverview[] => {
              const group = groupsById.get(membership.groupId)
              const contact = contactsById.get(membership.inviterId)

              return group && contact && membership? [{group, contact, membership}] : []
              }
            )
          })
        )
      })
    )
  }

  /**
   * @description: Haal Group, Membership en Contact data op om te vertonen in de invitationModal
   * @param groupId id van de groep 
   * @param contactId id van de uitgenodigde contact
   * @return: het Membership en Group document voor deze uitnodiging
   */
  getInvitation(groupId: string, contactId: string): Observable<Invitation | undefined> {
    const groupRef = doc(this.firestore, 'groups', groupId)
    const membershipQuery = query(
      collection(this.firestore, 'memberships'),
      where('groupId', '==',groupId),
      where('contactId', '==',contactId),limit(1)
    )
    const group$ = docData(groupRef) as Observable<Group | undefined>
    const membershipWithInviter$ = (
      // 1: haal het membership document op
      collectionData(membershipQuery, {idField: 'membershipId'}) as Observable<Membership[]>)
      .pipe(
        map(memberships => memberships[0]),
        switchMap((membership: Membership): Observable<{membership: Membership, contact: Contact} | undefined>  => {
          if(!membership) {
            return of(undefined)
          }
          // 2: haal het contact op a.h.v. membership.inviterId. Dit geeft degene die uitgenodigd heeft
          const contactRef = doc(this.firestore, 'contacts', membership.inviterId)
          return (docData(contactRef, {idField: 'contactId'}) as Observable<Contact | undefined>)
          .pipe(
            // 3: geef deze 2 terug
            map(contact => (contact ? {membership,contact} : undefined))
          )
      })
    )
    // 4: ontvang de Observables die Group en {membership,contact} produceren
    return combineLatest([group$, membershipWithInviter$])
    .pipe(
      map(([group, membershipWithInviter]) => group && membershipWithInviter
      // zijn alle waarden aanwezig? Geef dan een object van het returntype in de functie signature terug
      ? {group: group, membership: membershipWithInviter.membership, inviter: membershipWithInviter.contact} as unknown as Invitation
      : undefined)
    )
  }
  
  getMessagesByGroup(id: string | undefined): Observable<Message[]> {
    if(!id) {
      return of([]) as Observable<Message[]>
    }

    const messagesQuery = query(collection(this.firestore, 'messages'), where("groupId", "==", id), orderBy('timeStamp', 'asc'))

    return (collectionData(messagesQuery, {idField: 'id'}) as Observable<Message[]>).pipe(
        switchMap((messages: Message[]): Observable<Message[]> => {
          const senderIds = [...new Set (messages.map((message: Message): string => message.senderId))];

          if(senderIds.length === 0) {
            return of([]) as Observable<Message[]>
          }
          
          const contactsQuery = query(collection(this.firestore, 'contacts'), where(documentId(), "in", senderIds))
          return (collectionData(contactsQuery, {idField: 'id'}) as Observable<Contact[]>).pipe(
            map((contacts: Contact[]) => {

              const nameById = new Map(contacts.map((contact: Contact): [string, string] => [contact.contactId, contact.contactName]))

              return messages.map((message: Message): Message => ({
                ...message,
                senderId: nameById.get(message.senderId) ?? message.senderId
              }))
            })
          )
      })
    )
  }

  getPendingContactsForGroup(groupId: string): Observable<Set<string>> {
    const pendingMembershipsQuery = query(collection(this.firestore,'memberships'),where('groupId','==', groupId),where('status', '==', 'pending'))
    return collectionData(pendingMembershipsQuery)
    .pipe(
      map(memberships => new Set(memberships.map(m => m['contactId'] as string)))
    )
  }

  async getUserIdByEmailAddress(email:string): Promise<string | undefined> {
    const q = query(collection(this.firestore,'contacts'), where('email','==',email))
    const contacts = await firstValueFrom(collectionData(q, {idField: 'id'}))

    return contacts[0]?.id
  }

  async updateContact(contactId: string, contact: Partial<Contact>): Promise<void> {
    const contactDocRef = doc(this.firestore, `contacts/${contactId}`);
    await updateDoc(contactDocRef, contact);
  }

  async updateGroup(groupId: string, group: Partial<Group>): Promise<void> {
    const groupDocRef = doc(this.firestore, `groups/${groupId}`);
    await updateDoc(groupDocRef, group);
  }

  async updateMembership(membershipId: string, groupId: string, status: MembershipStatus, userId: string): Promise<DocumentReference<DocumentData, DocumentData> | void> {
    const membershipDocRef = doc(this.firestore, 'memberships', membershipId)
    
    if(status === 'accepted') {
      const changes = {
        status: status,
        acceptedAt: this.utilsService.getFormattedDateTime(new Date())
      }
      await updateDoc(membershipDocRef, changes)
    } else if(status === 'declined') {
      // verwijder invitationDoc uit de collectie
      this.deleteMemberShipOfGroup(userId, groupId)
    }
  }
}
