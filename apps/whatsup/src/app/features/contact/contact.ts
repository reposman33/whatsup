import { ChangeDetectionStrategy,
  Component, computed, inject,
  input, ViewEncapsulation
} from '@angular/core';
import { Router } from '@angular/router';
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
  private router = inject(Router)
  protected initialen = computed(() => this.naam()?.trim()
  .split(' ')
  .map((naam): string => naam[0])
  .join(' '))
}
