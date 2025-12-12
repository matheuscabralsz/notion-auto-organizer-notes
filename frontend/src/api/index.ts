const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || 'Request failed');
  }

  return response.json();
}

export interface User {
  id: string;
  workspaceName: string;
  sourcePageId: string | null;
  sourcePageTitle: string | null;
  topics: Topic[];
}

export interface Topic {
  id: string;
  name: string;
  notionPageId: string;
  notionPageTitle: string;
}

export interface NotionPage {
  id: string;
  title: string;
  icon?: string;
}

export interface OrganizeResult {
  success: boolean;
  contentProcessed: number;
  topicsUpdated: string[];
  message: string;
}

export const api = {
  auth: {
    getAuthUrl: () => request<{ url: string }>('/auth/notion'),
    getCurrentUser: (userId: string) =>
      request<{ user: User | null }>(`/auth/me?userId=${userId}`),
  },

  notion: {
    searchPages: (userId: string) =>
      request<{ pages: NotionPage[] }>(`/notion/pages?userId=${userId}`),
  },

  users: {
    updateSourcePage: (
      userId: string,
      sourcePageId: string,
      sourcePageTitle: string
    ) =>
      request<{ sourcePageId: string; sourcePageTitle: string }>(
        `/users/source-page?userId=${userId}`,
        {
          method: 'PATCH',
          body: JSON.stringify({ sourcePageId, sourcePageTitle }),
        }
      ),
  },

  topics: {
    getAll: (userId: string) =>
      request<{ topics: Topic[] }>(`/topics?userId=${userId}`),

    create: (
      userId: string,
      name: string,
      notionPageId: string,
      notionPageTitle: string
    ) =>
      request<{ topic: Topic }>(`/topics?userId=${userId}`, {
        method: 'POST',
        body: JSON.stringify({ name, notionPageId, notionPageTitle }),
      }),

    delete: (userId: string, topicId: string) =>
      request<{ success: boolean }>(`/topics/${topicId}?userId=${userId}`, {
        method: 'DELETE',
      }),
  },

  organize: {
    run: (userId: string) =>
      request<OrganizeResult>(`/organize?userId=${userId}`, {
        method: 'POST',
      }),

    preview: (userId: string) =>
      request<{ blocks: object[]; textContent: string; topicNames: string[] }>(
        `/organize/preview?userId=${userId}`
      ),
  },
};
