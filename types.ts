export enum Protocol {
  HTTP = 'HTTP',
  HTTPS = 'HTTPS'
}

export enum SimulationState {
  IDLE = 'IDLE',
  SENDING = 'SENDING', // Packet moving
  INTERCEPTED = 'INTERCEPTED', // Hacker processes it
  DELIVERED = 'DELIVERED' // Reached server
}

export enum PayloadType {
  LOGIN = 'LOGIN',
  MESSAGE = 'MESSAGE'
}

export interface MessageData {
  id: string;
  text: string;
  isUser: boolean; // true if sent by user, false if response (not used for simple flow yet)
  timestamp: number;
}

export interface HackerReaction {
  mood: 'laughing' | 'confused' | 'waiting';
  dialogue: string;
  viewedContent: string;
}