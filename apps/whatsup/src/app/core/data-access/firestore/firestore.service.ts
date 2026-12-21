import { inject, Injectable } from '@angular/core';
import { addDoc, collection, collectionData, doc, documentId, getDoc, Firestore, query, where, orderBy, DocumentReference, DocumentData, getDocs, docData, updateDoc, limit } from '@angular/fire/firestore';
import { Contact, GroupInvitation, MembershipStatus, New, PendingGroup } from '@models';
import { Message } from '@models';
import { Observable, combineLatest, firstValueFrom, map, of, switchMap } from 'rxjs';
import { StorageService } from '../storage.service';
import { Group, Membership } from '@models';
import { UtilsService } from '../../../shared/services/utils-service/utilsService';
import { writeBatch } from 'firebase/firestore';
import { Invitation } from '../../../models/invitation.model';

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

  async deleteGroupMembership(groupId: string, userId: string, confirmationPrompt: string): Promise<void> {
    if(!confirm(confirmationPrompt)) {
      console.log('Gebruiker heeft deelname aan groep niet beeindigd')
      return Promise.resolve()
    }
    const membershipDocQuery = query(collection(this.firestore, 'memberships'), where("groupId", "==", groupId), where("contactId", "==", userId))
    const membershipDocs = await getDocs(membershipDocQuery)

    if(membershipDocs.empty) {
      console.warn(`Geen membership gevonden voor groupId: ${groupId} en userId: ${userId}`)
      throw new Error(`Geen membership gevonden voor groupId: ${groupId} en userId: ${userId}`)
    }
    
    await deleteDoc(membershipDocs.docs[0].ref)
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
    return collectionData(contactsRef, { idField: 'id' }) as Observable<Contact[]>;    
  }

  getContactsByGroup(groupId: string | undefined): Observable<Contact[]> {
    if (!groupId) {
      return of([]) as Observable<Contact[]>;
    }
    return (collectionData(query(collection(this.firestore, 'memberships'), where("groupId", "==", groupId)), {idField: 'contactId'}) as Observable<Membership[]>).pipe(
      switchMap((memberships: Membership[]): Observable<Contact[]> => {
        const userIds = memberships.map( (membership: Membership): string => membership.contactId);
        
        if(userIds.length === 0) {
          return of([]) as Observable<Contact[]>
        }

        return collectionData(
          query(collection(this.firestore, 'contacts'), where(documentId(), "in", userIds)), {idField: 'contactId'}) as Observable<Contact[]>
      })
    )
  }

  getGroup(groupId: string): Observable<Group>{
    const groupDocRef = doc(this.firestore, `groups/${groupId}`);
    return docData(groupDocRef) as Observable<Group>;
  }

  getGroups(): Observable<Group[]> {
    const groupsRef = collection(this.firestore, 'groups');
    return collectionData(groupsRef, { idField: 'id' }) as Observable<Group[]>;    
  }

  getGroupsForContact(id: string): Observable<Group[]> {
    const membershipQuery = query(collection(this.firestore, 'memberships'), where("contactId","==",id));

    return (collectionData(membershipQuery, {idField: 'id'}) as Observable<Membership[]>).pipe(
      switchMap((memberships: Membership[]): Observable<Group[]> => {
        const groupIds = memberships.map( (membership: Membership): string => membership.groupId);

        if(groupIds.length === 0) {
          return of([]) as Observable<Group[]>
        }
        const groupsQuery = query(collection(this.firestore, 'groups'), where(documentId(), "in", groupIds));

        return combineLatest([
          collectionData(groupsQuery, {idField: 'groupId'}) as Observable<Group[]>,
          collectionData(contactsQuery, {idField: 'contactId'}) as Observable<Contact[]>,
        ])
        .pipe(
          map(([groups, contacts]): {group: Group; contact: Contact; membership: Membership}[] => {
            const groupsById = new Map(groups.map((group: Group) => [group.groupId,group]))
            const contactsById = new Map(contacts.map((contact: Contact) => [contact.contactId,contact]))

            return memberships.flatMap((membership: Membership): {group: Group; contact: Contact; membership: Membership}[] => {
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

  getMembershipsByGroupId(groupId: string): Observable<Membership[]> {
    const membershipQuery = query(collection(this.firestore, 'memberships'), where("groupId", "==", groupId));
    return collectionData(membershipQuery, {idField: 'id'}) as Observable<Membership[]>
  }
  
  getMessagesByGroup(id: string | undefined): Observable<Message[]> {
    if(!id) {
      return of([]) as Observable<Message[]>
    }

    const messagesQuery = query(collection(this.firestore, 'messages'), where("groupId", "==", id), orderBy('timeStamp', 'asc'))

    return (collectionData(messagesQuery, {idField: 'id'}) as Observable<Message[]>).pipe(
        switchMap((messages: Message[]): Observable<Message[]> => {
          const senderIds = [...new Set (messages.map((message: Message): string => message.sender))];

          if(senderIds.length === 0) {
            return of([]) as Observable<Message[]>
          }
          
          const contactsQuery = query(collection(this.firestore, 'contacts'), where(documentId(), "in", senderIds))
          return (collectionData(contactsQuery, {idField: 'id'}) as Observable<Contact[]>).pipe(
            map((contacts: Contact[]) => {

              const nameById = new Map(contacts.map((contact: Contact): [string, string] => [contact.contactId, contact.contactName]))

              return messages.map((message: Message): Message => ({
                ...message,
                sender: nameById.get(message.sender) ?? message.sender
              }))
            })
          )
      })
    )
  }

  // Haal alle groepen op waarvoor de gebruiker is uitgenodigd op
  getPendingGroups(userid: string): Observable<PendingGroup[]> {
    const groupInvitationsQuery = query(collection(this.firestore, 'groupInvitations'), where("toUserId", "==", userid), where("status", "==", "pending"))
    
    return (collectionData(groupInvitationsQuery, {idField: 'id'}) as Observable<GroupInvitation[]>)
    .pipe(
      switchMap((groupInvitations): Observable<PendingGroup[]> => {
        if (groupInvitations.length === 0) {
          return of([]);
        }
        
        const invitationsByGroupId = new Map<string, GroupInvitation>(groupInvitations.map(inv => [inv.groupId, inv]))
        const inviterIds = [...new Set(groupInvitations.map(inv => inv.fromUserId))]
        const groupsQuery = query(collection(this.firestore,'groups'), where(documentId(), "in", groupInvitations.map(inv => inv.groupId)))
        const contactsQuery = query(collection(this.firestore, 'contacts'), where(documentId(), "in", inviterIds))

        return combineLatest([
          collectionData(groupsQuery, {idField: 'id'}) as Observable<Group[]>,
          collectionData(contactsQuery, {idField: 'id'}) as Observable<Contact[]>
        ]).pipe(
          map(([groups, contacts]): PendingGroup[] => {
            const contactById = new Map(contacts.map(contact => [contact.contactId, contact] as const))
            return groups.flatMap((group: Group): PendingGroup[] => {
              const inv = invitationsByGroupId.get(group.groupId)

              return inv ? [{
                ...group,
                createdAt: inv.createdAt,
                invitationId: inv.id,
                fromUserId: inv.fromUserId,
                toUserId: inv.toUserId,
                createdBy: contactById.get(inv.fromUserId)?.contactName ?? 'onbekend'
              }] : []
            })
          })
        )
      })
    )
  }

  async getUserIdByEmailAddress(email:string): Promise<string | undefined> {
    const q = query(collection(this.firestore,'contacts'), where('email','==',email))
    const contacts = await firstValueFrom(collectionData(q, {idField: 'id'}))

    return contacts[0]?.id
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
