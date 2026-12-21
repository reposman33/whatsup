import { ChangeDetectionStrategy, Component, inject, ViewEncapsulation } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Router } from '@angular/router';

import { AuthService } from '@features';
import { ChatService } from '@services';

@Component({
  selector: 'header',
  imports: [ DatePipe ],
  templateUrl: './header.html',
  styleUrl: './header.scss',
  encapsulation: ViewEncapsulation.Emulated,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeaderComponent {
  protected authService = inject(AuthService)
  private router = inject(Router)
  private chatService = inject(ChatService)

  logout() {
    this.chatService.logout()
    this.router.navigateByUrl('/login');
  }
}
