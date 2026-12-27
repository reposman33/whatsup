export type Contact = {
  contactId: string;
  email: string;
  lastSigninTime?: string;
  contactName: string;
  password?: string;
  registrationTime: string;
}

export type ContactWithId = Contact & {id: string}
