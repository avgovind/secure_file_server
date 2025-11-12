'use client';

import { StorageStats } from '../lib/types';
import { formatBytes } from '../lib/format';

interface DashboardStatsProps {
  stats?: StorageStats;
  loading: boolean;
  error?: string;
  onRefresh(): void;
}

export default function DashboardStats({ stats, loading, error, onRefresh }: DashboardStatsProps) {
  const used = stats?.usedBytes ?? 0;
  const total = stats?.totalBytes ?? 0;
  const available = total - used > 0 ? total - used : 0;

  return (
    <div className="panel">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2>Storage Dashboard</h2>
          <p className="tagline">Monitor usage, file and folder counts at a glance.</p>
        </div>
        <button type="button" className="primary" onClick={onRefresh} disabled={loading}>
          Refresh
        </button>
      </div>
      {error ? (
        <p style={{ color: '#fda4af' }}>{error}</p>
      ) : (
        <div className="stats-grid">
          <div className="stat-card">
            <span>Total files</span>
            <strong>{stats?.fileCount ?? 0}</strong>
          </div>
          <div className="stat-card">
            <span>Total folders</span>
            <strong>{stats?.folderCount ?? 0}</strong>
          </div>
          <div className="stat-card">
            <span>Used storage</span>
            <strong>{formatBytes(used)}</strong>
          </div>
          <div className="stat-card">
            <span>Available storage</span>
            <strong>{formatBytes(available)}</strong>
          </div>
        </div>
      )}
    </div>
  );
}
