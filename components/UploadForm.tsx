'use client';

import { useEffect, useRef, useState } from 'react';
import { FolderNode } from '../lib/types';

interface UploadFormProps {
  folders: FolderNode[];
  selectedFolderId?: string;
  onUpload(folderId: string, file: File): Promise<void>;
}

function flatten(tree: FolderNode[]): FolderNode[] {
  const result: FolderNode[] = [];
  const visit = (nodes: FolderNode[]) => {
    nodes.forEach((node) => {
      result.push(node);
      if (node.children?.length) {
        visit(node.children);
      }
    });
  };
  visit(tree);
  return result;
}

export default function UploadForm({ folders, selectedFolderId, onUpload }: UploadFormProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [folderId, setFolderId] = useState<string>(selectedFolderId ?? '');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const allFolders = flatten(folders);

  useEffect(() => {
    if (selectedFolderId) {
      setFolderId(selectedFolderId);
    }
  }, [selectedFolderId]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const file = fileInputRef.current?.files?.[0];
    const targetFolder = folderId || selectedFolderId || allFolders[0]?.id;

    if (!file || !targetFolder) {
      setError('Select a file and destination folder.');
      return;
    }

    setUploading(true);
    setError(null);
    try {
      await onUpload(targetFolder, file);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <form className="panel" onSubmit={handleSubmit}>
      <h2>Upload file</h2>
      <p className="tagline">Drop files securely into your selected folder.</p>
      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
        <div style={{ flex: '1 1 220px' }}>
          <label htmlFor="upload-file" style={{ display: 'block', marginBottom: '0.4rem' }}>
            File
          </label>
          <input id="upload-file" type="file" ref={fileInputRef} />
        </div>
        <div style={{ flex: '1 1 220px' }}>
          <label htmlFor="upload-folder" style={{ display: 'block', marginBottom: '0.4rem' }}>
            Destination folder
          </label>
          <select
            id="upload-folder"
            value={folderId || selectedFolderId || ''}
            onChange={(event) => setFolderId(event.target.value)}
          >
            <option value="">Select folder</option>
            {allFolders.map((folder) => (
              <option key={folder.id} value={folder.id}>
                {folder.path}
              </option>
            ))}
          </select>
        </div>
      </div>
      {error && <p style={{ color: '#fda4af' }}>{error}</p>}
      <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'flex-end' }}>
        <button type="submit" className="primary" disabled={uploading}>
          Upload
        </button>
      </div>
    </form>
  );
}
