import { ChangeDetectionStrategy, Component, inject, ViewEncapsulation } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Router, RouterModule } from "@angular/router";
import { Observable } from 'rxjs';

import { AuthService,
  ContactComponent,
  ConversationComponent,
  GroupComponent,
  GroupService,
  MessageInputComponent
} from '@features';
import { Contact, Group, Membership } from '@models';
import { ChatService, UtilsService } from '@services';
import { HeaderComponent } from '../header/header';
import { StorageService } from './../../data-access/storage.service';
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
    stream: (): Observable<PendingGroup[]> => 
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

