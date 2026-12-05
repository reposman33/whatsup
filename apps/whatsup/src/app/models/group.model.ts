export type Group = {
  id?: string;
  createdAt: string;
  description: string;
  name: string;
}
export type WithId<T> = T & { id: string }
export type New<T> = Omit<T, 'id'>