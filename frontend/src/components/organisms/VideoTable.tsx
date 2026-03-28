import { Card } from '../atoms/Card';
import { Table } from '../atoms/Table';
import { VideoRow } from '../molecules/VideoRow';
import type { Video } from '../../types';

interface VideoTableProps {
  videos: Video[];
}

export function VideoTable({ videos }: VideoTableProps) {
  if (!videos.length) {
    return (
      <Card>
        <Card.Header>Top V\u00eddeos</Card.Header>
        <p style={{ color: 'var(--muted)' }}>Nenhum v\u00eddeo encontrado ainda.</p>
      </Card>
    );
  }

  return (
    <Card>
      <Card.Header>Top V\u00eddeos</Card.Header>
      <Table>
        <Table.Head columns={['Canal', 'T\u00edtulo', 'Views', 'Score', 'Class', 'Nicho']} />
        <Table.Body>
          {videos.map(v => <VideoRow key={v.id} video={v} />)}
        </Table.Body>
      </Table>
    </Card>
  );
}
