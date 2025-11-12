export interface FolderNode {
  id: string;
  name: string;
  path: string;
  children?: FolderNode[];
}

export interface FileItem {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  uploadedAt: string;
  url: string;
  folderId: string;
}

export interface StorageStats {
  fileCount: number;
  folderCount: number;
  usedBytes: number;
  totalBytes: number;
}

export interface FolderSummary {
  id: string;
  name: string;
  path: string;
  files: FileItem[];
}
