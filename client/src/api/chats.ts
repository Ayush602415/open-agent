import { request, requestStream } from './client.ts';

export type Chat = { id: string; title: string; updatedAt?: string; disabledTools?: string[] };
export type TokenUsage = {
  inputTokens: number;
  outputTokens: number;
  isEstimated?: boolean;
};
export type Message = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  toolsUsed?: string[];
  usage?: TokenUsage;
  savedAt?: string
};

export type SavedMessage = Message & {
  savedAt: string;
  chatId: string | {
    _id?: string;
    id?: string;
    title: string;
  };
};

export type SavedMessagesResponse = {
  messages: SavedMessage[];
  nextPage: {
    beforeSavedAt: string;
    beforeId: string;
  } | null;
};

export async function listChats(): Promise<Chat[]> {
  return (await request<{ conversations: Chat[] }>('/conversation')).conversations;
}

export async function getChat(chatId: string): Promise<Chat> {
  return (await request<{ conversation: Chat }>(`/conversation/${chatId}`)).conversation;
}

export async function listMessages(chatId: string): Promise<Message[]> {
  return (await request<{ messages: Message[] }>(`/conversation/${chatId}/messages`)).messages;
}

export async function updateChatTools(chatId: string, disabledTools: string[]): Promise<Chat> {
  return (await request<{ conversation: Chat }>(`/conversation/${chatId}/tools`, {
    method: 'PATCH',
    body: JSON.stringify({ disabledTools }),
  })).conversation;
}

export async function renameChat(chatId: string, title: string): Promise<Chat> {
  return (await request<{ conversation: Chat }>(`/conversation/${chatId}`, {
    method: 'PATCH',
    body: JSON.stringify({ title }),
  })).conversation;
}

/** Streams a reply, continuing `conversationId` when given or starting a new conversation otherwise. */
export function streamMessage(content: string, conversationId?: string, disabledTools?: string[]): Promise<Response> {
  return requestStream('/conversation', {
    method: 'POST',
    body: JSON.stringify({
      content,
      conversationId,
      disabledTools: conversationId || !disabledTools?.length ? undefined : disabledTools,
    }),
  });
}

/** Streams a replacement for the latest assistant answer in a conversation. */
export function streamRegenerate(chatId: string): Promise<Response> {
  return requestStream(`/conversation/${chatId}/regenerate`, { method: 'POST' });
}

export async function updateMessageSavedStatus(
  chatId: string,
  messageId: string,
  saved: boolean,
): Promise<Message> {
  return request<Message>(
    `/conversation/${chatId}/messages/${messageId}/saved`,
    {
      method: 'PATCH',
      body: JSON.stringify({ saved }),
    },
  );
}

export async function listSavedMessages(
  cursor?: SavedMessagesResponse['nextPage'],
): Promise<SavedMessagesResponse> {
  const params = new URLSearchParams();

  if (cursor) {
    params.set('beforeSavedAt', cursor.beforeSavedAt);
    params.set('beforeId', cursor.beforeId);
  }

  const query = params.toString();

  return request<SavedMessagesResponse>(
    `/saved-messages${query ? `?${query}` : ''}`,
  );
}
