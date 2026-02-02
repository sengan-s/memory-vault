
export type MediaType = 'image' | 'video' | 'audio' | 'none';
export type ViewType = 'vault' | 'history' | 'favorites';

export interface Memory {
  id: string;
  title: string;
  content: string;
  date: string;
  mediaType: MediaType;
  mediaUrl?: string;
  tags: string[];
  sentiment?: string;
  summary?: string;
  isFavorite?: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  provider: 'email' | 'google' | 'github';
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}
