import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InvitationModal } from './invitation-modal';

describe('InvitationModal', () => {
  let component: InvitationModal;
  let fixture: ComponentFixture<InvitationModal>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InvitationModal], 
    })
    .compileComponents();

    fixture = TestBed.createComponent(InvitationModal);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
