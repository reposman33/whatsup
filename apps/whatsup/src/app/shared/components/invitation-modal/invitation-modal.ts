import { ChangeDetectionStrategy, Component, inject, input, ViewEncapsulation } from '@angular/core';
import { Router } from '@angular/router';
import { PendingGroup } from '@models';
import { AuthService } from '../../../features/auth/data-access/auth.service';
import { StorageService } from '../../../core';
import { Button } from '../button/button';

@Component({
  selector: 'app-invitation-modal',
  imports: [ Button ],
  templateUrl: './invitation-modal.html',
  styleUrl: './invitation-modal.scss',
  encapsulation: ViewEncapsulation.Emulated,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InvitationModal {
  invitationData = input<PendingGroup>({} as PendingGroup);
  private router = inject(Router)
  protected authService = inject(AuthService)
  protected storageService = inject(StorageService)
  protected toUserId = inject(AuthService).currentContact()?.contactId ?? ''

  data = this.router.currentNavigation()?.extras.state as PendingGroup

  acceptInvitation($event: {$event: MouseEvent}) {
    $event.$event.stopPropagation();
    this.updateGroupInvitation(this.data.invitationId, 'accept')
    this.closeModal()
  }
  
  declineInvitation($event: {$event: MouseEvent}) {
    $event.$event.stopPropagation();
    this.updateGroupInvitation(this.data.invitationId, 'decline')
    this.closeModal()
  }

  closeModal() {
    this.router.navigate([{outlets: {modal: null}}])
  }

  updateGroupInvitation(invitationId: string, status: 'accept' | 'decline') {
    this.storageService.updateGroupInvitation(invitationId, this.data.invitationId, status, this.authService.currentContact()?.contactId ?? '')
  }

}
