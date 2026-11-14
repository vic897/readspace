// Mock database for integration testing when MongoDB is not available
// This mimics basic MongoDB operations for end-to-end testing

import { ObjectId } from 'mongodb';

export interface MockDocument {
  _id: string;
  [key: string]: any;
}

class MockCollection {
  private documents: Map<string, MockDocument> = new Map();
  private counter = 1;

  private generateId(): string {
    return new ObjectId().toString();
  }

  async findOne(query: any): Promise<MockDocument | null> {
    for (const doc of this.documents.values()) {
      if (this.matchesQuery(doc, query)) {
        return doc;
      }
    }
    return null;
  }

  async find(query: any = {}, options: any = {}): Promise<MockDocument[]> {
    const results: MockDocument[] = [];
    for (const doc of this.documents.values()) {
      if (this.matchesQuery(doc, query)) {
        results.push(doc);
      }
    }
    
    if (options.sort) {
      results.sort((a, b) => {
        const field = Object.keys(options.sort)[0];
        const order = options.sort[field] === 1 ? 1 : -1;
        if (a[field] < b[field]) return -1 * order;
        if (a[field] > b[field]) return 1 * order;
        return 0;
      });
    }
    
    if (options.limit) {
      return results.slice(0, options.limit);
    }
    
    return results;
  }

  async create(data: any): Promise<MockDocument> {
    const doc = {
      _id: this.generateId(),
      ...data,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.documents.set(doc._id, doc);
    return doc;
  }

  async findByIdAndUpdate(id: string, update: any): Promise<MockDocument | null> {
    const doc = this.documents.get(id);
    if (!doc) return null;
    
    const updated = { ...doc, ...update, updatedAt: new Date() };
    this.documents.set(id, updated);
    return updated;
  }

  async findById(id: string): Promise<MockDocument | null> {
    return this.documents.get(id) || null;
  }

  async findByIdAndDelete(id: string): Promise<MockDocument | null> {
    const doc = this.documents.get(id);
    if (!doc) return null;
    this.documents.delete(id);
    return doc;
  }

  async deleteOne(query: any): Promise<any> {
    for (const [id, doc] of this.documents.entries()) {
      if (this.matchesQuery(doc, query)) {
        this.documents.delete(id);
        return { deletedCount: 1 };
      }
    }
    return { deletedCount: 0 };
  }

  async populate(path: string): Promise<any> {
    // Mock populate - just return self for now
    return this;
  }

  async lean(): Promise<any> {
    // Mock lean - return plain objects
    return this;
  }

  private matchesQuery(doc: MockDocument, query: any): boolean {
    if (!query || Object.keys(query).length === 0) return true;
    
    for (const [key, value] of Object.entries(query)) {
      if (typeof value === 'object' && value !== null) {
        if ('$regex' in value) {
          const regexValue = value as { $regex: string; $options?: string };
          const regex = new RegExp(regexValue.$regex, regexValue.$options || '');
          if (!regex.test(doc[key])) return false;
        } else if ('$in' in value) {
          const inValue = value as { $in: any[] };
          if (!inValue.$in.includes(doc[key])) return false;
        }
      } else {
        if (doc[key] !== value) return false;
      }
    }
    return true;
  }

  clear() {
    this.documents.clear();
    this.counter = 1;
  }
}

class MockDatabase {
  private collections: Map<string, MockCollection> = new Map();

  collection(name: string): MockCollection {
    if (!this.collections.has(name)) {
      this.collections.set(name, new MockCollection());
    }
    return this.collections.get(name)!;
  }

  clear() {
    this.collections.forEach(col => col.clear());
  }
}

export const mockDb = new MockDatabase();
export default mockDb;