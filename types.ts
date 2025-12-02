export interface Message {
  id: string;
  role: 'user' | 'model' | 'system';
  text: string;
  timestamp: Date;
  isError?: boolean;
}

export enum ViewState {
  DASHBOARD = 'DASHBOARD',
  CHAT = 'CHAT',
  PROMPT = 'PROMPT'
}

export interface HospitalLocation {
  name: string;
  address: string;
  type: string;
}

export interface Specialty {
  name: string;
  description: string;
}