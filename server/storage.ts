// This PDF Tools app doesn't require server-side storage
// All processing is done client-side for privacy and security

export interface IStorage {
  // No storage needed for client-side PDF processing
}

export class MemStorage implements IStorage {
  constructor() {
    // Client-side only processing
  }
}

export const storage = new MemStorage();
