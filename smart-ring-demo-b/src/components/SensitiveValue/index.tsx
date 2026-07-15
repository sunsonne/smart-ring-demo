// 脱敏值组件 — 显示脱敏字符串,点击触发 onUnmask
import { EyeOutlined } from '@ant-design/icons';
import { Button, Tooltip } from 'antd';
import type { ReactNode } from 'react';

interface Props {
  value: string;
  unmasked?: string | null;
  countdown?: number; // 剩余秒
  onUnmask?: () => void;
  suffix?: ReactNode;
}

export function SensitiveValue({ value, unmasked, countdown, onUnmask, suffix }: Props) {
  if (unmasked) {
    return (
      <span>
        <span style={{ fontFamily: 'monospace' }}>{unmasked}</span>
        {countdown !== undefined && (
          <Tooltip title="剩余秒数,到点自动恢复脱敏">
            <span style={{ marginLeft: 8, color: '#fa541c', fontSize: 12 }}>
              ⏱ {countdown}s
            </span>
          </Tooltip>
        )}
        {suffix}
      </span>
    );
  }
  return (
    <span>
      <span style={{ fontFamily: 'monospace' }}>{value}</span>
      {onUnmask && (
        <Button type="link" size="small" icon={<EyeOutlined />} onClick={onUnmask}>
          显示完整
        </Button>
      )}
      {suffix}
    </span>
  );
}
