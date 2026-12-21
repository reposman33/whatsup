import { Route } from '@angular/router';
import { authenticationGuard } from './core/guards/authentication.guard';


export const appRoutes: Route[] = [
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login').then(m => m.LoginComponent)},
    {
    path: '',
    loadComponent: () => import('./core/layout/main-layout/main-layout').then(m => m.MainLayoutComponent),
    children: [
      {
        path: 'newGroup',
        loadComponent: () => import('./features/group/create-new-group/create-edit-group').then(m => m.CreateEditGroupComponent),
        outlet: 'modal'
      },
      {
        path: 'editgroup/:groupId',
        loadComponent: () => import('./features/group/create-new-group/create-edit-group').then(m => m.CreateEditGroupComponent),
        outlet: 'modal'
      },
      {
        path: 'invitation/:groupId/:contactId',
        loadComponent: () => import('./shared/components/invitation-modal/invitation-modal').then(m => m.InvitationModal),
        outlet: 'modal'
      },
      {
        path: 'conversation',
        loadComponent: () => import('./features/conversation/conversation').then(m => m.ConversationComponent)
      }
    ],
    canActivate: [authenticationGuard]
  },
  { path: '**', redirectTo: '' }
];
