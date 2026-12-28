import { ChangeDetectionStrategy,
  Component, computed, inject,
  input, ViewEncapsulation
} from '@angular/core';
import { Membership } from '@models';
import { ChatService } from '@services';

@Component({
  selector: 'contact',
  imports: [],
  templateUrl: './contact.html',
  styleUrl: './contact.scss',
  encapsulation: ViewEncapsulation.Emulated,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContactComponent {
  naam = input<string>()
  contactId = input.required<string>()
  status = input.required<Membership['status']>()

  protected chatService = inject(ChatService)
  protected initialen = computed(() => this.naam()?.trim()
  .split(' ')
  .map((naam): string => naam[0])
  .join(' '))
}
