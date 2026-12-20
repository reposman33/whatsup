import { computed, inject, Injectable, signal } from '@angular/core';
import { Contact, RegistrationOptions } from '@models';
import { AuthenticateService } from './auth-provider';
import { firstValueFrom } from 'rxjs/internal/firstValueFrom';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  authenticateService = inject(AuthenticateService);
  private readonly contact = signal<Contact | null>(null)

  public currentContact = computed<Contact>((): Contact => {
    const c = this.contact()
    if (!c) {
      throw new Error ('gebruiker niet ingelogd!')
    }
    return c
  })

  public isLoggedIn = computed(() => this.contact() !== null)
  public readonly currentContactId = computed(() => this.currentContact().contactId)

  async login(email: string, password: string): Promise<void> {
    const contact = await firstValueFrom(this.authenticateService.login(email, password));
    if(contact) {
      this.contact.set(contact);
    }
  }

  async logout(): Promise<void> {
    await this.authenticateService.logout();
    this.contact.set(null);
  }

  async register(contact: RegistrationOptions): Promise<void> {
    await this.authenticateService.register(contact);
  }

}
