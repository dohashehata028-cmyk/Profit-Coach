export type MessageRole = 'user' | 'model';

export interface Message {
  role: MessageRole;
  text: string;
}

export interface ChatMode {
  id: string;
  name: string;
  description: string;
  icon: string;
  prompt: string;
}
