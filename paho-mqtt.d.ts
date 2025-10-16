declare module 'paho-mqtt' {
  export class Client {
    constructor(host: string, port: number, clientId: string);
    connect(options: {
      onSuccess: () => void;
      onFailure: (error: any) => void;
      userName?: string;
      password?: string;
      useSSL?: boolean;
      timeout?: number;
      keepAliveInterval?: number;
    }): void;
    disconnect(): void;
    send(message: Message): void;
    subscribe(topic: string): void;
    unsubscribe(topic: string): void;
    onConnectionLost: ((responseObject: { errorCode: number; errorMessage: string }) => void) | null;
    onMessageArrived: ((message: Message) => void) | null;
  }

  export class Message {
    constructor(payload: string | ArrayBuffer);
    destinationName: string;
    payloadString: string;
    payloadBytes: Uint8Array;
    qos: number;
    retained: boolean;
    duplicate: boolean;
  }
}
