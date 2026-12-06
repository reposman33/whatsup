import { ChangeDetectionStrategy, Component, inject, ViewEncapsulation } from '@angular/core';
import { ContactComponent } from '../../../features/contact/contact';
import { AuthService } from '../../../features/auth/data-access/auth.service';
import { MessageInputComponent } from '../../../features/chat/message-input/message-input';
import { rxResource } from '@angular/core/rxjs-interop';
import { Observable } from 'rxjs';
import { HeaderComponent } from '../header/header';
import { Group } from '@models';
import { Router, RouterModule } from "@angular/router";
import { GroupService } from '../../../features/group/group-service/group-service';
import { StorageService } from '../../data-access/storage.service';
import { GroupComponent } from '../../../features/group/group/group';
import { ChatService } from '../../../shared/services/chat-service/chat.service';
import { ConversationComponent } from '../../../features/conversation/conversation';
import { UtilsService } from '../../../shared/services/utils-service/utilsService';

@Component({
  selector: 'main-layout',
  imports: [ContactComponent, ConversationComponent, GroupComponent, HeaderComponent, MessageInputComponent, RouterModule],
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.scss',
  encapsulation: ViewEncapsulation.Emulated,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MainLayoutComponent  {
  public authService = inject(AuthService)
  protected groupService = inject(GroupService)
  protected chatService = inject(ChatService)
  protected storageService = inject(StorageService)
  protected router = inject(Router)
  protected utilsService = inject(UtilsService)

  protected groups = rxResource({
    stream: (): Observable<Group[]> => 
      this.storageService.getGroupsForContact(this.authService.currentContact()?.id || '')
  });

  protected pendingGroups = rxResource({
    stream: (): Observable<(Group & {invitationId: string})[]> => 
      this.storageService.getPendingGroups(this.authService.currentContact()?.id || '1')
  });
  

  protected addNewGroup(){
    this.groupService.addingNewGroup.set(true)
    this.utilsService.openModal('newGroup')
  }

  closeModal(event: PointerEvent | KeyboardEvent) {
    if(event.target === event.currentTarget) {
      this.router.navigate([{outlets: {modal: null}}])
    }
  }
}

