'use client';

import { useCallback, useEffect, useState } from 'react';
import FolderTree from '../components/FolderTree';
import DashboardStats from '../components/DashboardStats';
import UploadForm from '../components/UploadForm';
import CreateFolderForm from '../components/CreateFolderForm';
import FileTable from '../components/FileTable';
import {
  createFolder,
  deleteFile,
  fetchFolderSummary,
  fetchFolderTree,
  fetchStorageStats,
  moveFile,
  uploadFile
} from '../lib/api';
import { FileItem, FolderNode, FolderSummary, StorageStats } from '../lib/types';

export default function HomePage() {
  const [folders, setFolders] = useState<FolderNode[]>([]);
  const [selectedFolder, setSelectedFolder] = useState<FolderNode | null>(null);
  const [folderSummary, setFolderSummary] = useState<FolderSummary | null>(null);
  const [folderLoading, setFolderLoading] = useState(false);
  const [folderError, setFolderError] = useState<string | null>(null);

  const [stats, setStats] = useState<StorageStats | undefined>();
  const [statsLoading, setStatsLoading] = useState(false);
  const [statsError, setStatsError] = useState<string | undefined>();

  const loadTree = useCallback(async () => {
    const tree = await fetchFolderTree();
    setFolders(tree);
    if (!selectedFolder && tree.length) {
      setSelectedFolder(tree[0]);
    }
  }, [selectedFolder]);

  const loadStats = useCallback(async () => {
    setStatsLoading(true);
    setStatsError(undefined);
    try {
      const storageStats = await fetchStorageStats();
      setStats(storageStats);
    } catch (error) {
      setStatsError((error as Error).message);
    } finally {
      setStatsLoading(false);
    }
  }, []);

  const loadFolderSummary = useCallback(
    async (folderId: string) => {
      setFolderLoading(true);
      setFolderError(null);
      try {
        const summary = await fetchFolderSummary(folderId);
        setFolderSummary(summary);
      } catch (error) {
        setFolderError((error as Error).message);
      } finally {
        setFolderLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    loadTree().catch((error) => {
      console.error(error);
      setFolderError((error as Error).message);
    });
    loadStats().catch((error) => {
      console.error(error);
      setStatsError((error as Error).message);
    });
  }, [loadTree, loadStats]);

  useEffect(() => {
    if (selectedFolder) {
      loadFolderSummary(selectedFolder.id).catch((error) => {
        console.error(error);
        setFolderError((error as Error).message);
      });
    }
  }, [selectedFolder, loadFolderSummary]);

  const handleCreateFolder = useCallback(
    async (name: string, parentId?: string) => {
      const folder = await createFolder(name, parentId);
      await loadTree();
      setSelectedFolder(folder);
    },
    [loadTree]
  );

  const handleUpload = useCallback(
    async (folderId: string, file: File) => {
      await uploadFile(folderId, file);
      await loadFolderSummary(folderId);
      await loadStats();
    },
    [loadFolderSummary, loadStats]
  );

  const handleDelete = useCallback(
    async (file: FileItem) => {
      await deleteFile(file.id);
      if (selectedFolder) {
        await loadFolderSummary(selectedFolder.id);
      }
      await loadStats();
    },
    [loadFolderSummary, loadStats, selectedFolder]
  );

  const handleMove = useCallback(
    async (file: FileItem, targetFolderId: string) => {
      await moveFile(file.id, targetFolderId);
      await loadTree();
      if (selectedFolder) {
        await loadFolderSummary(selectedFolder.id);
      }
      await loadStats();
    },
    [loadFolderSummary, loadStats, loadTree, selectedFolder]
  );

  return (
    <main className="main-container">
      <aside className="sidebar">
        <h1>Secure file server</h1>
        <p className="tagline">Browse folders using the interactive tree.</p>
        <FolderTree
          tree={folders}
          selectedFolderId={selectedFolder?.id}
          onSelect={(folder) => setSelectedFolder(folder)}
        />
      </aside>
      <section className="content">
        <DashboardStats stats={stats} loading={statsLoading} error={statsError} onRefresh={loadStats} />
        <UploadForm folders={folders} selectedFolderId={selectedFolder?.id} onUpload={handleUpload} />
        <CreateFolderForm parentOptions={folders} onCreate={handleCreateFolder} />
        <div className="panel">
          <h2>Files</h2>
          {folderError && <p style={{ color: '#fda4af' }}>{folderError}</p>}
          {folderLoading ? (
            <p className="tagline">Loading files...</p>
          ) : (
            <FileTable
              files={folderSummary?.files ?? []}
              folders={folders}
              onDelete={handleDelete}
              onMove={handleMove}
            />
          )}
        </div>
      </section>
    </main>
  );
}
