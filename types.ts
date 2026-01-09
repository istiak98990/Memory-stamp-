
export interface MemoryStamp {
  id: string;
  url: string;
  caption: string;
  date: string;
  location?: string;
}

export interface User {
  email: string;
  name?: string;
}

export enum ViewState {
  GALLERY = 'gallery',
  UPLOAD = 'upload',
  AUTH = 'auth'
}
