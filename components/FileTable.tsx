'use client';

import { useMemo, useState } from 'react';
import { FileItem, FolderNode } from '../lib/types';
import { formatBytes, formatDateTime } from '../lib/format';

interface FileTableProps {
  files: FileItem[];
  folders: FolderNode[];
  onDelete(file: FileItem): Promise<void>;
  onMove(file: FileItem, targetFolderId: string): Promise<void>;
}

function flattenFolders(tree: FolderNode[]): FolderNode[] {
  const result: FolderNode[] = [];
  const walk = (nodes: FolderNode[]) => {
    nodes.forEach((node) => {
      result.push(node);
      if (node.children?.length) {
        walk(node.children);
      }
    });
  };
  walk(tree);
  return result;
}

export default function FileTable({ files, folders, onDelete, onMove }: FileTableProps) {
  const [busyFileId, setBusyFileId] = useState<string | null>(null);
  const [moveTarget, setMoveTarget] = useState<Record<string, string>>({});

  const options = useMemo(() => flattenFolders(folders), [folders]);

  const handleCopyLink = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
    } catch (error) {
      console.error('Failed to copy link', error);
    }
  };

  const handleDelete = async (file: FileItem) => {
    setBusyFileId(file.id);
    try {
      await onDelete(file);
      setMoveTarget((current) => {
        if (!(file.id in current)) {
          return current;
        }
        const next = { ...current };
        delete next[file.id];
        return next;
      });
    } finally {
      setBusyFileId(null);
    }
  };

  const handleMove = async (file: FileItem) => {
    const target = moveTarget[file.id];
    if (!target) return;
    setBusyFileId(file.id);
    try {
      await onMove(file, target);
      setMoveTarget((current) => ({
        ...current,
        [file.id]: ''
      }));
    } finally {
      setBusyFileId(null);
    }
  };

  if (!files.length) {
    return <p className="tagline">No files in this folder.</p>;
  }

  return (
    <div className="table-wrapper">
      <table className="table">
        <thead>
          <tr>
            <th align="left">Filename</th>
            <th align="left">Type</th>
            <th align="left">Uploaded</th>
            <th align="right">Size</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {files.map((file) => (
            <tr key={file.id}>
              <td>
                <div>
                  <strong>{file.name}</strong>
                  <div className="tagline">{file.url}</div>
                </div>
              </td>
              <td>
                <span className="badge">{file.mimeType}</span>
              </td>
              <td>{formatDateTime(file.uploadedAt)}</td>
              <td align="right">{formatBytes(file.size)}</td>
              <td>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <button
                    type="button"
                    className="primary"
                    onClick={() => handleCopyLink(file.url)}
                  >
                    Copy URL
                  </button>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <select
                      value={moveTarget[file.id] ?? ''}
                      onChange={(event) =>
                        setMoveTarget((current) => ({
                          ...current,
                          [file.id]: event.target.value
                        }))
                      }
                    >
                      <option value="">Move to...</option>
                      {options
                        .filter((folder) => folder.id !== file.folderId)
                        .map((folder) => (
                          <option key={folder.id} value={folder.id}>
                            {folder.path}
                          </option>
                        ))}
                    </select>
                    <button
                      type="button"
                      className="primary"
                      disabled={!moveTarget[file.id] || busyFileId === file.id}
                      onClick={() => handleMove(file)}
                    >
                      Move
                    </button>
                  </div>
                  <button
                    type="button"
                    className="danger"
                    disabled={busyFileId === file.id}
                    onClick={() => handleDelete(file)}
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
