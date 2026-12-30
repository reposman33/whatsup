import { ChangeDetectionStrategy, Component,
  computed,inject, input, model, ViewEncapsulation
} from '@angular/core';
import { Router } from '@angular/router';
import { StorageService } from '@core';
import { ChatService, UtilsService } from '@services';
import { AuthService } from '../../auth/data-access/auth.service';
import { rxResource } from '@angular/core/rxjs-interop';
import { TruncatePipe } from '../../../shared/pipes/truncate/truncate-pipe';

@Component({
  selector: 'group',
  imports: [ TruncatePipe ],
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
  protected chatService = inject(ChatService)
  protected router = inject(Router)
  protected storageService = inject(StorageService)
  protected utilsService = inject(UtilsService)

  protected currentContactId = this.authService.currentContactId()

  protected pendingMembershipCount = computed(() =>
    this.selectedGroupId()
  ? this.chatService.contactsWithMembership.value()
  .reduce((acc,{membership}) => {
    return acc += membership.status === 'pending' ? 1 : 0
  },0)
  : 0
  )

  private deletePrompt = "Wil je echt je deelname aan deze groep beeindigen? Je zult dan geen berichten meer ontvangen van deze groep en je deelname wordt verwijderd."
  private groepNietLeegPrompt = "Je kunt je deelname aan deze groep niet beeindigen omdat er nog andere contacten lid van zijn."
  private verwijderGroepPrompt = "Je bent de laatste deelnemer van deze groep. Wanneer je je lidmaatschap beeindigt wordt ook de groep verwijderd. Wil je dat?"
  private  contactsOfGroup = rxResource({
    defaultValue: [],
    stream: () => this.storageService.getContactsByGroup(this.groupId())
  })

  async deleteGroupMembership($event: {$event: MouseEvent, groupId: string}) {
    if(this.creatorId() === this.currentContactId) {
      if( this.contactsOfGroup.value().length > 1 ) {
        // er zijn nog leden van de groep 
        confirm(this.groepNietLeegPrompt)
        return Promise.resolve()
      } else if( this.creatorId() === this.currentContactId && this.contactsOfGroup.value().length == 1 ) {
        // de eigenaar is de laatste 
        if(confirm(this.verwijderGroepPrompt)) {
          this.storageService.deleteGroup(this.groupId())
          this.chatService.selectedGroupId.set(undefined)
          return this.storageService.deleteMemberShipOfGroup(this.authService.currentContactId(), $event.groupId)
        }
      }
    } else {
      if(confirm(this.deletePrompt)) {
        this.chatService.selectedGroupId.set(undefined)
        return this.storageService.deleteMemberShipOfGroup(this.authService.currentContactId(), $event.groupId)
      }
    }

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
