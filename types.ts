
export enum Sender {
  User = 'user',
  AI = 'ai',
  System = 'system',
}

export interface Message {
  id: string;
  text: string;
  sender: Sender;
  isLoading?: boolean;
}
