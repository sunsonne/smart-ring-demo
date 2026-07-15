// 健康参考免责声明 — 报告页底部固定文案
export function HealthDisclaimer() {
  return (
    <div
      style={{
        background: '#fafafa',
        border: '1px solid #f0f0f0',
        padding: '12px 16px',
        marginTop: 24,
        color: '#8c8c8c',
        fontSize: 12,
        lineHeight: 1.6,
      }}
    >
      本报告基于戒指采集数据生成,仅供健康参考,不构成医疗诊断或治疗建议。如有不适请及时就医。
    </div>
  );
}
