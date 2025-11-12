'use client';

import { useState } from 'react';
import { FolderNode } from '../lib/types';

interface CreateFolderFormProps {
  parentOptions: FolderNode[];
  onCreate(name: string, parentId?: string): Promise<void>;
}

function flatten(tree: FolderNode[]): FolderNode[] {
  const nodes: FolderNode[] = [];
  const stack = [...tree];
  while (stack.length) {
    const node = stack.shift()!;
    nodes.push(node);
    if (node.children?.length) {
      stack.push(...node.children);
    }
  }
  return nodes;
}

export default function CreateFolderForm({ parentOptions, onCreate }: CreateFolderFormProps) {
  const [name, setName] = useState('');
  const [parentId, setParentId] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const options = flatten(parentOptions);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name.trim()) {
      setError('Folder name is required');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await onCreate(name.trim(), parentId || undefined);
      setName('');
      setParentId('');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="panel" onSubmit={handleSubmit}>
      <h2>Create folder</h2>
      <p className="tagline">Organise your storage by creating nested folders.</p>
      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
        <div style={{ flex: '1 1 220px' }}>
          <label htmlFor="folder-name" style={{ display: 'block', marginBottom: '0.4rem' }}>
            Name
          </label>
          <input
            id="folder-name"
            placeholder="Project documents"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </div>
        <div style={{ flex: '1 1 220px' }}>
          <label htmlFor="parent-folder" style={{ display: 'block', marginBottom: '0.4rem' }}>
            Parent folder (optional)
          </label>
          <select
            id="parent-folder"
            value={parentId}
            onChange={(event) => setParentId(event.target.value)}
          >
            <option value="">/ (root)</option>
            {options.map((folder) => (
              <option key={folder.id} value={folder.id}>
                {folder.path}
              </option>
            ))}
          </select>
        </div>
      </div>
      {error && <p style={{ color: '#fda4af' }}>{error}</p>}
      <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'flex-end' }}>
        <button type="submit" className="primary" disabled={submitting}>
          Create folder
        </button>
      </div>
    </form>
  );
}
