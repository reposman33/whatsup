import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component,
  inject, input, ViewEncapsulation } from '@angular/core';
import { Message } from '@models';
import { UtilsService } from '@services';
import { AuthService } from '../../auth/data-access/auth.service';

@Component({
  selector: 'chat',
  imports: [DatePipe],
  templateUrl: './chat.html',
  styleUrl: './chat.scss',
  encapsulation: ViewEncapsulation.Emulated,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex flex-col' },
})
export class ChatComponent {
  chat = input.required<Message>()
  protected authService = inject(AuthService)
  protected utilsService = inject(UtilsService)
  private now = new Date()

  protected formattedTimestampNow = this.utilsService.getFormattedDateTime(this.now)

}
