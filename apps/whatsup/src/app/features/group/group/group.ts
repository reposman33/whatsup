import { ChangeDetectionStrategy, Component, inject, input, model, ViewEncapsulation } from '@angular/core';
import { StorageService } from '../../../core/data-access/storage.service';
import { AuthService } from '../../auth/data-access/auth.service';
import { Router } from '@angular/router';
import { UtilsService } from '../../../shared/services/utils-service/utilsService';
import { PendingGroup } from '@models';

@Component({
  selector: 'group',
  imports: [],
  templateUrl: './group.html',
  styleUrl: './group.scss',
  encapsulation: ViewEncapsulation.Emulated,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GroupComponent {
  id = input<string>('');
  createdAt = input<string>('');
  createdBy = input<string>('')
  description = input<string>('')
  fromUserId = input<string>('')
  invitationId = input<string>('')
  name = input<string>('');
  selectedGroupId = model<string | undefined>('')
  status = input<string>('accepted')
  toUserId = input<string>('')

  protected authService = inject(AuthService)
  protected router = inject(Router)
  protected storageService = inject(StorageService)
  protected utilsService = inject(UtilsService)
    
  deleteGroupMembership($event: {$event: MouseEvent, groupId: string}) {
    $event.$event.stopPropagation();
    this.storageService.deleteGroupMembership($event.groupId, this.authService.currentContact()?.contactId ?? '', "Wil je echt je deelname aan deze groep beeindigen? Je zult dan geen berichten meer ontvangen van deze groep en je deelname wordt verwijderd."); 
  }

  onEditGroup($event: {$event: MouseEvent, groupId: string}) {
    $event.$event.stopPropagation();
    this.router.navigate([{ outlets: { modal: ['editgroup', $event.groupId] } }])
  }

  onSelectGroup(groupId: string) {
    this.selectedGroupId.set(groupId)
  }

  showInvitationModal() {
    const invitationData = {
      createdBy: this.createdBy(),
      invitationId: this.invitationId(),
      id: this.id(),
      description: this.description(),
      name: this.name(),
      createdAt: this.createdAt(),
      fromUserId: this.fromUserId()
    };
    this.utilsService.openModal('invitation', invitationData as unknown as PendingGroup);
  }

}
