// Mock Mongoose for integration testing when MongoDB is not available
import mockDb from './mockDb';

class MockModel {
  private modelName: string;
  private schema: any;

  constructor(modelName: string, schema: any) {
    this.modelName = modelName;
    this.schema = schema;
  }

  static model(name: string, schema: any) {
    return new MockModel(name, schema);
  }

  async create(data: any) {
    const collection = mockDb.collection(this.modelName);
    return await collection.create(data);
  }

  async findOne(query: any) {
    const collection = mockDb.collection(this.modelName);
    return await collection.findOne(query);
  }

  async find(query: any = {}) {
    const collection = mockDb.collection(this.modelName);
    const docs = await collection.find(query);
    return {
      sort: (sortObj: any) => ({
        limit: (limit: number) => ({
          populate: (path: string) => ({
            lean: async () => {
              const results = await collection.find(query, { sort: sortObj, limit });
              return results;
            }
          })
        })
      })
    };
  }

  async findById(id: string) {
    const collection = mockDb.collection(this.modelName);
    return await collection.findById(id);
  }

  async findByIdAndUpdate(id: string, update: any) {
    const collection = mockDb.collection(this.modelName);
    return await collection.findByIdAndUpdate(id, update);
  }

  async findByIdAndDelete(id: string) {
    const collection = mockDb.collection(this.modelName);
    return await collection.findByIdAndDelete(id);
  }

  async deleteOne(query: any) {
    const collection = mockDb.collection(this.modelName);
    return await collection.deleteOne(query);
  }
}

// Mock mongoose object
export const mockMongoose = {
  model: (name: string, schema: any) => MockModel.model(name, schema),
  connect: async () => {
    console.log('[MockDB] Connected to mock database');
    return mockMongoose;
  },
  disconnect: async () => {
    console.log('[MockDB] Disconnected from mock database');
  },
  Types: {
    ObjectId: {
      toString: () => 'mock-id',
    }
  }
};

export default mockMongoose;