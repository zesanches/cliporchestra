import type { Video } from '../../types';

const classColor: Record<string, string> = {
  A: 'var(--green)',
  B: 'var(--yellow)',
  C: 'var(--red)',
};

const cellStyle = { padding: 8, borderBottom: '1px solid var(--border)' };

interface VideoRowProps {
  video: Video;
}

export function VideoRow({ video }: VideoRowProps) {
  return (
    <tr>
      <td style={cellStyle}>{video.channel ?? '-'}</td>
      <td style={cellStyle}>
        <a href={video.url} target="_blank" rel="noreferrer" style={{ color: 'var(--cyan)', textDecoration: 'none' }}>
          {(video.title ?? '').substring(0, 50)}...
        </a>
      </td>
      <td style={cellStyle}>
        {video.views != null ? video.views.toLocaleString() : '-'}
      </td>
      <td style={cellStyle}>
        {video.score != null ? video.score.toFixed(1) : '-'}
      </td>
      <td style={{ ...cellStyle, color: classColor[video.classification ?? ''], fontWeight: 'bold' }}>
        {video.classification ?? '?'}
      </td>
      <td style={cellStyle}>{video.niche ?? '-'}</td>
    </tr>
  );
}
