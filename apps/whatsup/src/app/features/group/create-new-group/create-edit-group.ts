import { ChangeDetectionStrategy, Component,
  inject, input, linkedSignal, ViewEncapsulation
} from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { map, Observable, tap } from 'rxjs';
import { StorageService } from '@core';
import { Contact, Group, MembershipStatus } from '@models';
import { UtilsService } from '@services';
import { GroupService } from '../group-service/group-service';
import { SelectList } from './select-list/select-list';
import { AuthService } from '../../auth/data-access/auth.service';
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
  private authService = inject(AuthService)
  private utilsService = inject(UtilsService)
  private groupService = inject(GroupService)
  private storageService = inject(StorageService)

  protected groupId = input<string>('') // gevuld bij editen van groep
  
  private initialSelectedContactsId: string[] = []

  //  data ophalen
  private availableContactsResource = rxResource({
    params: () => this.groupId(),
    defaultValue: [] as Contact[],
    stream: () => this.storageService.getContacts()
  })
 
  private selectedContactsResource = rxResource({
    params: () => this.groupId(),
    defaultValue: [] as Contact[],
    stream: ({params}): Observable<Contact[]> =>
      this.storageService.getContactsByGroup(params)
      .pipe(
        // haal de ingelogde gebruiker eruit
        map((contacts: Contact[]): Contact[] =>
          contacts.filter((contacts: Contact): boolean =>
            contacts.contactId !== this.currentContactId
          ),
        ),
        tap((contacts: Contact[]) => this.initialSelectedContactsId = contacts.map((c: Contact): string => c.contactId))
      )
  })
  
  private groupResource = rxResource({
    params: () => this.groupId(),
    defaultValue: {name:'', description: ''} as Group,
    stream: ({params}) => this.storageService.getGroup(params)
  })

  private pendingIdsResource = rxResource({
    params: () => this.groupId(),
    stream: ({params}) => this.storageService.getPendingContactsForGroup(params)
  })
  
  // writeable signals maken voor in de html
  protected availableContacts = linkedSignal(() => {
    const selectedContactsIds = new Set(this.selectedContacts().map((c: Contact) => c.contactId))
    // verwijder geselecteerde contacts uit available contacts
    return this.availableContactsResource
    .value()
    .filter((c: Contact): boolean => !selectedContactsIds.has(c.contactId) && c.contactId !== this.authService.currentContactId())
  })
  
  protected group = linkedSignal(() => this.groupResource.value())
  protected selectedContacts = linkedSignal(() => this.selectedContactsResource.value())
  protected pendingIds = linkedSignal(() => this.pendingIdsResource.value())

  protected closeDialog(){
    this.groupService.closeNewGroupDialog()
  }

  protected async saveGroup() {
    const now = this.utilsService.getFormattedDateTime(new Date())
    const groupId = await this.saveGroupDetails(now)
    this.syncMemberships(groupId, now)

    this.closeDialog()
  }

  private async saveGroupDetails(now: string): Promise<string> {
    if(this.isEditMode) {
      const id = this.groupId()
      await this.storageService.updateGroup(id, {description: this.group().description, name: this.group().name})
      return id
    }

    const {id} = await this.storageService.addGroup({
      createdAt: now,
      creatorId: this.authService.currentContactId(),
      description: this.group().description,
      name: this.group().name
    })
    const creator = {
      contactId: this.authService.currentContactId(),
      email: this.authService.currentContact().email
    }
    await this.addMembership(id, creator, now, 'accepted')

    return id
  }

  private async syncMemberships(groupid: string, now: string) {
    // maak string array van de geselecteerde contacten
    const selectedContactIds = new Set<string>(this.selectedContacts().map((c: Contact) => c.contactId))
    // voeg contacten toe die er initieel niet waren
    const contactsToAdd: Contact[] = this.selectedContacts()
    .filter((contact: Contact) => !this.initialSelectedContactsId.includes(contact.contactId))
    // verwijder contacten die er initieel wel waren en nu niet meer
    const contactsToDelete: string[] = this.initialSelectedContactsId
    .filter((contactId: string) => !selectedContactIds.has(contactId))

    await Promise.all([
      ...contactsToAdd.map(c => this.addMembership(this.groupId(), c, now, 'pending')),
      ...contactsToDelete.map(id => this.storageService.deleteMemberShipOfGroup(id, groupid))
    ])
  }

  private addMembership(
    groupId: string,
    {contactId, email}: Pick<Contact, 'contactId' | 'email'>,
    now: string,
    status: MembershipStatus)
    {
      const creator = {
        acceptedAt: status === 'accepted' ? now : '',
        contactEmail: email,
        contactId: contactId, // id van degene die uitgenodigd is
        groupId: groupId,
        invitedAt: now,
        inviterId: this.authService.currentContactId(), // id van degene die uitnodigt
        membershipId: '',
        status: status
      }
      this.storageService.addMembership(creator)
  }

  protected updateGroup (key: string, event: Event) {
    const value = (event.target as HTMLInputElement).value
    this.group.update((g: Group): Group => ({ ...g, [key]: value }))
  }

  get isEditMode(): boolean {
    return !!this.groupId();
  }

  get currentContactId(): string {
    return this.authService.currentContactId()
  }

}
  