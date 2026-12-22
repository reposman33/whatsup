import { ChangeDetectionStrategy, Component,
  inject, input, model, ViewEncapsulation
} from '@angular/core';
import { Router } from '@angular/router';
import { StorageService } from '@core';
import { UtilsService } from '@services';
import { AuthService } from '../../auth/data-access/auth.service';

@Component({
  selector: 'group',
  imports: [],
  templateUrl: './group.html',
  styleUrl: './group.scss',
  encapsulation: ViewEncapsulation.Emulated,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GroupComponent {
  groupId = input<string>('');
  createdAt = input<string>('');
  createdBy = input<string>('')
  creatorId = input<string>('')
  description = input<string>('')
  fromUserId = input<string>('')
  name = input<string>('');
  selectedGroupId = model<string | undefined>('')
  status = input<string>('accepted')

  protected authService = inject(AuthService)
  protected router = inject(Router)
  protected storageService = inject(StorageService)
  protected utilsService = inject(UtilsService)

  protected currentContactId = this.authService.currentContactId()

  private deletePrompt = "Wil je echt je deelname aan deze groep beeindigen? Je zult dan geen berichten meer ontvangen van deze groep en je deelname wordt verwijderd."
    
  deleteGroupMembership($event: {$event: MouseEvent, groupId: string}) {
    $event.$event.stopPropagation();

    if(!confirm(this.deletePrompt)) {
      return Promise.resolve()
    }
    return this.storageService.deleteMemberShipOfGroup(this.authService.currentContactId(), $event.groupId)
  }

  onEditGroup($event: {$event: MouseEvent, groupId: string}) {
    $event.$event.stopPropagation();
    this.utilsService.openModal('editgroup', $event.groupId)
  }

  onSelectGroup(groupId: string) {
    this.selectedGroupId.set(groupId)
  }

  showInvitationModal() {
    this.utilsService.openModal('invitation', this.groupId(), this.authService.currentContactId());
  }

}
