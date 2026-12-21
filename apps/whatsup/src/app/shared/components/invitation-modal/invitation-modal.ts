import { ChangeDetectionStrategy, Component, computed, inject, input, ViewEncapsulation } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../features/auth/data-access/auth.service';
import { StorageService } from '../../../core';
import { Button } from '../button/button';
import { rxResource } from '@angular/core/rxjs-interop';
import { MembershipStatus } from '@models';

@Component({
  selector: 'app-invitation-modal',
  imports: [ Button ],
  templateUrl: './invitation-modal.html',
  styleUrl: './invitation-modal.scss',
  encapsulation: ViewEncapsulation.Emulated,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InvitationModal {
  contactId = input.required<string>();
  groupId = input.required<string>();
  
  private router = inject(Router)
  protected authService = inject(AuthService)
  protected storageService = inject(StorageService)
  protected toUserId = inject(AuthService).currentContact().contactId

  // haal {contact, membership, group op}
  protected data = rxResource({
    params: () => {
      const contactId = this.contactId()
      const groupId = this.groupId()
      return groupId && contactId ? {groupId, contactId} : undefined
    },
    stream: ({params}) => this.storageService.getInvitation(params.groupId, params.contactId)
  })

  // maak template variabelen zodat er minder logica in de html zit
  protected membershipId = computed(() => this.data.value()?.membership.membershipId || '')
  protected invitedAt = computed(() => this.data.value()?.membership.invitedAt || '')
  protected inviterName = computed(() => this.data.value()?.inviter.contactName || '')
  protected groupName = computed(() => this.data.value()?.group.name || '')
  protected groupDescription = computed(() => this.data.value()?.group.description || '')

  acceptInvitation($event: {$event: MouseEvent}) {
    $event.$event.stopPropagation();
    const invitation = this.data.value()

    if(!invitation) return

    this.updateMembership(this.membershipId(), this.groupId(), 'accepted')
    this.closeModal()
  }
  
  declineInvitation($event: {$event: MouseEvent}) {
    $event.$event.stopPropagation();
    const invitation = this.data.value()

    if(!invitation) return

    this.updateMembership(this.membershipId(), this.groupId(), 'declined')
    this.closeModal()
  }

  closeModal() {
    this.router.navigate([{outlets: {modal: null}}])
  }

  updateMembership(membershipId: string, groupId: string, status: MembershipStatus) {
    this.storageService.updateMembership(membershipId, groupId, status, this.authService.currentContactId())
  }

}
