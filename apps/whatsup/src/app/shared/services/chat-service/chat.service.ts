import { computed, inject, Injectable, ResourceRef, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { map, Observable, of } from 'rxjs';
import { StorageService } from '@core';
import { AuthService } from '@features';
import { ContactsWithMembership, ContactWithId, Membership, Message } from '@models';
import { UtilsService } from '../utils-service/utilsService';

@Injectable({
  providedIn: 'root',
})
export class ChatService {
  private storageService = inject(StorageService)
  private authService = inject(AuthService)
  private utilsService = inject(UtilsService)
  private router = inject(Router)

  public conversation = signal<Message[]>([])
  public selectedGroupId = signal<string | undefined>(undefined)

  public messages: ResourceRef<Message[] | undefined> = rxResource({
    params: () => ({
        selectedGroupId: this.selectedGroupId()
      }),
    stream: ({ params }):Observable<Message[]> => params.selectedGroupId
    ? this.storageService.getMessagesByGroup(params.selectedGroupId)
    : of([]) as Observable<Message[]>
  });
  
  public sortedMessages = computed(() => {
    if (!this.messages.hasValue()) {
      return []
    } else {
      return[...this.messages.value()]
      .sort((a: Message, b: Message) => a.timeStamp.localeCompare(b.timeStamp, 'nl-NL'))
}  })

  public contactsWithMembership: ResourceRef<ContactsWithMembership[]> = rxResource({
    params: () => ({selectedGroupId: this.selectedGroupId()}),
    defaultValue: [],
    stream: ({ params }): Observable<ContactsWithMembership[]> =>
      params.selectedGroupId
    ? this.storageService.getContactsWithMembershipByGroup(params.selectedGroupId, [this.authService.currentContactId()]).pipe(
      // filter ingelogde gebruiker uit lijst met contacten
      map((cm: {contact: ContactWithId, membership: Membership}[]) => cm.filter(cm => cm.contact.contactId !== this.authService.currentContactId()))
    )
    : of([]) as Observable<ContactsWithMembership[]>
  });

  async processMessage(chat: string) {
    // bepaal of er vertaald moet worden
    const sourceAndTargetLang = chat.match(/(\w{2}):(\w{2})/)
    let translated = chat

    if(sourceAndTargetLang) {
      // voer vertaling uit
      const sourceLang = sourceAndTargetLang[1]
      const targetLang = sourceAndTargetLang[2]
      translated = await this.utilsService.translateText(chat.replace(/\w{2}:\w{2}/, ""), sourceLang, targetLang)
    }
    // maak een Message object
    const message = {
      content: translated,
      groupId: this.selectedGroupId(),
      senderId: this.authService.currentContact().contactId,
      senderName: this.authService.currentContact().contactName,
      timeStamp: new Date().toISOString(),
    }
    // opslaan in Firestore db via service
    this.storageService.addMessage(message as unknown as Message)
    this.conversation.update(prev => [...prev, message as unknown as Message])

    // // opslaan via n8n automated workflow
    // this.http.post(AppConfig.n8n_webhook_url, message).subscribe(() => {
    //   // this.storageService.addMessage(message as unknown as Message)
    //   this.conversation.update(prev => [...prev, message as unknown as Message])
    // })
  }

  getConversationId(senderID: string, receiverID: string) {
    return [senderID,receiverID].sort().join('_')
  }

  logout() {
    this.authService.logout()
    this.selectedGroupId.set(undefined)
    this.conversation.set([])

    this.router.navigate(['/login'])
  }

}
