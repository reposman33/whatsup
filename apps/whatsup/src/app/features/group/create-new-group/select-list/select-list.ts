import { ChangeDetectionStrategy, Component, input, model, ViewEncapsulation } from '@angular/core';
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
  availableContacts = model<Contact[]>([])
  selectedContacts = model<Contact[]>([])
  pendingIds = input.required<Set<string>>()

  protected selectContact(contact: Contact) {
    this.availableContacts.update((contacts: Contact[]) => contacts.filter((c: Contact) => c !==  contact))
    this.selectedContacts.update((contacts: Contact[])=> [...contacts, contact])
  }
  
  protected unSelectContact(contact: Contact) {
    this.selectedContacts.update((contacts: Contact[]) => contacts.filter((c: Contact) => c !==  contact))
    this.availableContacts.update((contacts: Contact[])=> [...contacts, contact])
  }

  private sortContactsByNameAsc(a: Contact, b: Contact): 1 | -1 | 0 {
    return (a.contactName > b.contactName) ? 1 : (a.contactName < b.contactName) ? -1 : 0
  }
}