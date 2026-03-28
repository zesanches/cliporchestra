import type { ReactNode } from 'react';

interface TableProps {
  children: ReactNode;
}

export function Table({ children }: TableProps) {
  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 'var(--text-base)' }}>
        {children}
      </table>
    </div>
  );
}

interface TableHeadProps {
  columns: string[];
}

function TableHead({ columns }: TableHeadProps) {
  return (
    <thead>
      <tr>
        {columns.map(h => (
          <th key={h} style={{ textAlign: 'left', padding: 8, borderBottom: '2px solid var(--border)', color: 'var(--muted)' }}>
            {h}
          </th>
        ))}
      </tr>
    </thead>
  );
}

interface TableBodyProps {
  children: ReactNode;
}

function TableBody({ children }: TableBodyProps) {
  return <tbody>{children}</tbody>;
}

Table.Head = TableHead;
Table.Body = TableBody;
