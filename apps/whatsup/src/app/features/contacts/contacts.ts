import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ChatService } from '@services';
import { ContactComponent } from '../contact/contact';

@Component({
  selector: 'app-contacts',
  imports: [ ContactComponent ],
  templateUrl: './contacts.html',
  styleUrl: './contacts.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContactsComponent {
  protected chatService = inject(ChatService)
}
