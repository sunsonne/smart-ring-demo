// JSON Diff 简易显示 — 左右两列
interface Props {
  before: Record<string, unknown> | null;
  after: Record<string, unknown> | null;
}

export function JsonDiff({ before, after }: Props) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
      <div>
        <div style={{ fontSize: 12, color: '#8c8c8c', marginBottom: 4 }}>旧值</div>
        <pre
          style={{
            background: '#fff2f0',
            padding: 8,
            margin: 0,
            fontSize: 12,
            borderRadius: 4,
            maxHeight: 200,
            overflow: 'auto',
          }}
        >
          {before ? JSON.stringify(before, null, 2) : '(空)'}
        </pre>
      </div>
      <div>
        <div style={{ fontSize: 12, color: '#8c8c8c', marginBottom: 4 }}>新值</div>
        <pre
          style={{
            background: '#f6ffed',
            padding: 8,
            margin: 0,
            fontSize: 12,
            borderRadius: 4,
            maxHeight: 200,
            overflow: 'auto',
          }}
        >
          {after ? JSON.stringify(after, null, 2) : '(空)'}
        </pre>
      </div>
    </div>
  );
}
