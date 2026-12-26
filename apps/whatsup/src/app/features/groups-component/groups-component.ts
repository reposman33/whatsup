import { ChangeDetectionStrategy, Component, inject, input, Resource, ViewEncapsulation } from '@angular/core';
import { GroupComponent } from '../group/group/group';
import { ChatService } from '@services';
import { Group, GroupOverview } from '@models';

@Component({
  selector: 'app-groups-component',
  imports: [ GroupComponent ],
  templateUrl: './groups-component.html',
  styleUrl: './groups-component.scss',
  encapsulation: ViewEncapsulation.Emulated,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GroupsComponent {
  protected chatService = inject(ChatService)
  groups = input.required<Resource<GroupOverview[] | undefined>>()
}
