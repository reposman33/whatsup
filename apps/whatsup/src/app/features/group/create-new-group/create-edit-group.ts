import { ChangeDetectionStrategy, Component, effect, inject, input, signal, ViewEncapsulation } from '@angular/core';
import { StorageService } from '../../../core';
import { GroupService } from '../group-service/group-service';
import { Contact, Group } from '@models';
import { SelectList } from './select-list/select-list';
import { rxResource } from '@angular/core/rxjs-interop';
import { map, Observable, switchMap } from 'rxjs';
import { AuthService } from '../../auth/data-access/auth.service';
import { UtilsService } from '../../../shared/services/utils-service/utilsService';
@Component({
  selector: 'app-create-new-group',
  imports: [ SelectList ],
  templateUrl: './create-edit-group.html',
  styleUrl: './create-edit-group.scss',
  encapsulation: ViewEncapsulation.Emulated,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block w-3/6 bg-dialog-bg rounded-xl shadow-card'
  }
})
export class CreateEditGroupComponent {
  protected groupName = signal<string>('');
  protected groupDescription = signal<string>('');
  protected selectedContacts = signal<Contact[]>([])

  protected groupId = input<string>('') // gevuld bij editen van groep
  
  get isEditMode(): boolean {
    return !!this.groupId();
  }

  private authService = inject(AuthService)
  private utilsService = inject(UtilsService)
  private groupService = inject(GroupService)
  private storageService = inject(StorageService)
  
  private currentUserId = this.authService.currentContact()?.contactId && '1'

  contactsForGroup = rxResource({
    params: () => {
      const id = this.groupId();
      return id ? {groupId: id} : undefined
    },
    stream: ({params}): Observable<{group: Group, contacts: Contact[]}> => {
      return this.storageService.getGroup(params.groupId).pipe(
        switchMap((group: Group): Observable<{group: Group, contacts: Contact[]}> => {
          return this.storageService.getContactsByGroup(params.groupId).pipe(
            map((contacts: Contact[]): Contact[] => contacts.filter((contact: Contact) => contact.contactId !== this.currentUserId)),
            map((contacts: Contact[]): {group: Group, contacts: Contact[]} => {
              return ({group, contacts});
            })
          );
        })
      )
    }
  })

  constructor(){
    // initialiseer group en contacten
    effect(() => {
      const currentGroup = this.contactsForGroup.value()
      if(currentGroup) {
        this.groupName.set(currentGroup.group.name)
        this.groupDescription.set(currentGroup.group.description)
      }
    })
  }

  async saveGroup() {
    const now = this.utilsService.getFormattedDateTime(new Date())
    if(this.isEditMode) {
      // wijzig groep naam en beschrijving
      this.storageService.updateGroup(this.groupId(), {
        name: this.groupName(),
        description: this.groupDescription()
      });

      const newContacts = this.selectedContacts().filter((contact: Contact) => !this.contactsForGroup.value()?.contacts.some((c: Contact) => c.id === contact.id));
      this.storageService.addGroupInvitations(newContacts || [], this.authService.currentContact()?.id ?? '', this.groupId())
    } else {
      const addedGroup = await this.storageService.addGroup({
        createdAt: now,
        name: this.groupName(),
        description: this.groupDescription()
      });

      // voeg de aanmaker van de groep toe als member
      const userId = this.authService.currentContact().id
      this.storageService.addMembership({
        acceptedAt: now,
        contactId: userId,
        email: this.authService.currentContact().email,
        groupId: addedGroup.id,
        invitedAt: now
      })

      this.storageService.addGroupInvitations(this.selectedContacts(), this.authService.currentContact().id, addedGroup.id)
    }

    this.closeDialog()
  }

  closeDialog(){
    this.groupService.closeNewGroupDialog()
  }

}
  