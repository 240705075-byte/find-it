export type ItemStatus = 'Hilang' | 'Ditemukan' | 'Di Pos Satpam';

export interface LostFoundItem {
  id: number;
  title: string;
  category: string;
  description: string;
  location: string;
  status: ItemStatus;
  reporterName: string;
  reporterPhone: string;
  image: string;
  date: string;
  isMine?: boolean;
}

export type NewLostFoundItem = Omit<LostFoundItem, 'id'>;

export interface UserProfile {
  name: string;
  nim: string;
  email: string;
  phone: string;
}