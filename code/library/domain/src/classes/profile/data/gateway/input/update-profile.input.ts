export interface UpdateProfileInput {
  name?: string | null;
  surname?: string | null;
  patronymic?: string | null;
  birthday?: string | null;
  sex?: 'MALE' | 'FEMALE' | null;
}
