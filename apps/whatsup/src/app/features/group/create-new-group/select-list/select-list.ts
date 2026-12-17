import { ChangeDetectionStrategy, Component, model, ResourceRef, ViewEncapsulation } from '@angular/core';
import { Contact } from '@models';

@Component({
  selector: 'select-list',
  imports: [],
  templateUrl: './select-list.html',
  styleUrl: './select-list.scss',
  encapsulation: ViewEncapsulation.Emulated,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SelectList {
  selectedContacts = model<Contact[]>([])
  availableContacts = model<Contact[]>([])

  toggleContact(contact: Contact) {
    if(this.availableContacts().includes(contact)) {
      // contact verwijderen uit beschikbare availableContacts
      this.availableContacts.update((availableContacts): Contact[] => availableContacts?.filter(c => c.contactId !== contact.contactId) ??
       [])
      // contact toevoegen aan selectedContacts
      this.selectedContacts.update((selectedContacts): Contact[] => [...selectedContacts, contact]);
    } else if(this.selectedContacts()?.includes(contact)) {
      // contact toevoegen aan beschikbare contacten
      this.availableContacts.update((availableContacts): Contact[] => [...(availableContacts ?? []), contact].sort(this.sortContactsByNameAsc));
      // contact verwijderen uit selectedContacts
      this.selectedContacts.update((selectedContacts): Contact[] => selectedContacts.filter(c => c.contactId !== contact.contactId))
    }
  }

  private sortContactsByNameAsc(a: Contact, b: Contact): 1 | -1 | 0 {
    return (a.contactName > b.contactName) ? 1 : (a.contactName < b.contactName) ? -1 : 0
  }
}
