'use client';

import { useMemo } from 'react';
import { FolderNode } from '../lib/types';

interface FolderTreeProps {
  tree: FolderNode[];
  selectedFolderId?: string;
  onSelect(folder: FolderNode): void;
}

function sortTree(nodes: FolderNode[]): FolderNode[] {
  return [...nodes].sort((a, b) => a.name.localeCompare(b.name));
}

export default function FolderTree({
  tree,
  selectedFolderId,
  onSelect
}: FolderTreeProps) {
  const sortedTree = useMemo(() => sortTree(tree), [tree]);

  const renderNode = (node: FolderNode) => {
    const isActive = node.id === selectedFolderId;

    return (
      <li key={node.id}>
        <div
          className={`folder-node${isActive ? ' active' : ''}`}
          role="button"
          tabIndex={0}
          onClick={() => onSelect(node)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              onSelect(node);
            }
          }}
        >
          <span>{isActive ? '📂' : '📁'}</span>
          <span>{node.name}</span>
        </div>
        {node.children && node.children.length > 0 && (
          <ul className="folder-tree folder-children">
            {sortTree(node.children).map((child) => renderNode(child))}
          </ul>
        )}
      </li>
    );
  };

  if (!sortedTree.length) {
    return <p className="tagline">No folders yet. Create one to get started.</p>;
  }

  return <ul className="folder-tree">{sortedTree.map((node) => renderNode(node))}</ul>;
}
