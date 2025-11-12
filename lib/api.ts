import { FileItem, FolderNode, FolderSummary, StorageStats } from './types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:8000';

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      'Accept': 'application/json',
      ...(options.headers ?? {}),
      ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' })
    }
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || `Request to ${path} failed with ${response.status}`);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const contentType = response.headers.get('content-type');
  if (contentType && contentType.includes('application/json')) {
    return (await response.json()) as T;
  }

  return undefined as T;
}

export async function fetchFolderTree(): Promise<FolderNode[]> {
  return request<FolderNode[]>('/folders/tree');
}

export async function fetchFolderSummary(folderId: string): Promise<FolderSummary> {
  return request<FolderSummary>(`/folders/${encodeURIComponent(folderId)}`);
}

export async function createFolder(name: string, parentId?: string): Promise<FolderNode> {
  return request<FolderNode>('/folders', {
    method: 'POST',
    body: JSON.stringify({ name, parentId: parentId ?? null })
  });
}

export async function uploadFile(folderId: string, file: File): Promise<FileItem> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('folderId', folderId);

  return request<FileItem>('/files', {
    method: 'POST',
    body: formData
  });
}

export async function deleteFile(fileId: string): Promise<void> {
  await request<void>(`/files/${encodeURIComponent(fileId)}`, {
    method: 'DELETE'
  });
}

export async function moveFile(fileId: string, targetFolderId: string): Promise<FileItem> {
  return request<FileItem>(`/files/${encodeURIComponent(fileId)}/move`, {
    method: 'POST',
    body: JSON.stringify({ targetFolderId })
  });
}

export async function fetchStorageStats(): Promise<StorageStats> {
  return request<StorageStats>('/stats/storage');
}
