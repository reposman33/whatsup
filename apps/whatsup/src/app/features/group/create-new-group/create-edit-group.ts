import { ChangeDetectionStrategy, Component, inject, input, linkedSignal, signal, ViewEncapsulation } from '@angular/core';
import { StorageService } from '../../../core';
import { GroupService } from '../group-service/group-service';
import { Contact } from '@models';
import { SelectList } from './select-list/select-list';
import { rxResource } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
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
  protected groupId = input<string>('') // gevuld bij editen van groep
  
  private availableContactsResource = rxResource({
    params: () => this.groupId(),
    defaultValue: [] as Contact[],
    stream: () => this.storageService.getContacts()
  })
 
  private selectedContactsResource = rxResource({
    params: () => this.groupId(),
    defaultValue: [] as Contact[],
    stream: ({params}) =>
      this.storageService.getContactsByGroup(params)
      .pipe(
      // haal de ingelogde gebruiker eruit
        map((contacts: Contact[]): Contact[] =>
          contacts
          .filter((contact: Contact) =>
            contact.contactId !== this.authService.currentContact()?.contactId && '1'
          )
        ),
      )
  })
  
  protected group = rxResource({
    params: () => this.groupId(),
    stream: ({params}) => this.storageService.getGroup(params)
  })

  protected availableContacts = linkedSignal(() => this.availableContactsResource.value())
  protected selectedContacts = linkedSignal(() => this.selectedContactsResource.value())
  
  private authService = inject(AuthService)
  private utilsService = inject(UtilsService)
  private groupService = inject(GroupService)
  private storageService = inject(StorageService)
  
    get isEditMode(): boolean {
    return !!this.groupId();
  }

  async saveGroup() {
    const now = this.utilsService.getFormattedDateTime(new Date())
    let id = this.groupId()

    if (!this.isEditMode) {
      // === Nieuwe groep aanmaken
      // 1: maak nieuwe groep
      const newGroup = await this.storageService.addGroup({
        createdAt: now,
        name: this.groupName(),
        description: this.groupDescription()
      });

      id = newGroup.id

      // 2: Aanmaker van de groep toevoeegn als lid
      this.storageService.addMembership({
        acceptedAt: now,
        contactId: this.authService.currentContact()?.contactId ?? '1',
        contactEmail: this.authService.currentContact()?.email ?? '',
        groupId: id,
        invitedAt: now,
        inviterId: this.authService.currentContact()?.contactId ?? '',
        status: 'accepted'
      })
    }
  
    // === Editmodus
    // 1: update group
    this.storageService.updateGroup(id, {
        name: this.groupName(),
        description: this.groupDescription()
    })

    // 2: update groepsleden 
    this.selectedContactsResource.value()?.forEach((selectedContact: Contact) => {
      this.storageService.addMembership({
        acceptedAt: '',
        contactId: selectedContact.contactId,
        contactEmail: selectedContact.email,
        groupId: id,
        invitedAt: now,
        status: 'pending',
        inviterId: this.authService.currentContact()?.contactId ?? ''
      })
    })
  
    this.closeDialog()
  }

  closeDialog(){
    this.groupService.closeNewGroupDialog()
  }

}
  