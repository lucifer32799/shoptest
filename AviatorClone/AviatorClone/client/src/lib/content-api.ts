import { apiRequest } from "./queryClient";

export interface ContentItem {
  id: string;
  key: string;
  value: string;
  type: string;
}

export const contentApi = {
  getAll: async (): Promise<Record<string, string>> => {
    const response = await apiRequest('GET', '/api/content');
    return response.json();
  },

  get: async (key: string): Promise<ContentItem> => {
    const response = await apiRequest('GET', `/api/content/${key}`);
    return response.json();
  },

  upsert: async (key: string, value: string, type = 'text'): Promise<ContentItem> => {
    const response = await apiRequest('POST', '/api/content', { key, value, type });
    return response.json();
  },
};

export const uploadApi = {
  uploadImage: async (file: File): Promise<{ url: string }> => {
    const formData = new FormData();
    formData.append('image', file);
    
    const response = await fetch('/api/upload', {
      method: 'POST',
      body: formData,
    });
    
    if (!response.ok) {
      throw new Error('Upload failed');
    }
    
    return response.json();
  },
};
