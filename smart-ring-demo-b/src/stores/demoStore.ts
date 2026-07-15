// 演示模式 store — URL ?demo=true 启用悬浮面板;切角色 / 开 MFA / 网络模式 / 加速任务
import { create } from 'zustand';
import type { Role } from '@/services/types';

type NetMode = 'fast' | 'real' | 'slow' | 'unstable';

interface DemoState {
  enabled: boolean;
  role: Role;
  mfaEnabled: boolean;
  netMode: NetMode;
  fastTask: boolean;
  setEnabled: (v: boolean) => void;
  setRole: (r: Role) => void;
  setMfa: (v: boolean) => void;
  setNetMode: (m: NetMode) => void;
  setFastTask: (v: boolean) => void;
  reset: () => void;
}

function loadRole(): Role {
  return (localStorage.getItem('demo_role') as Role) || 'superadmin';
}

function detectEnabled(): boolean {
  if (typeof window === 'undefined') return false;
  const url = new URL(window.location.href);
  return url.searchParams.get('demo') === 'true' || import.meta.env.VITE_DEMO_MODE === 'true';
}

export const useDemoStore = create<DemoState>((set) => ({
  enabled: detectEnabled(),
  role: loadRole(),
  mfaEnabled: localStorage.getItem('demo_mfa') === 'on',
  netMode: (localStorage.getItem('demo_net') as NetMode) || 'real',
  fastTask: localStorage.getItem('demo_fast_task') === 'on',
  setEnabled: (v) => set({ enabled: v }),
  setRole: (r) => {
    localStorage.setItem('demo_role', r);
    set({ role: r });
  },
  setMfa: (v) => {
    localStorage.setItem('demo_mfa', v ? 'on' : 'off');
    set({ mfaEnabled: v });
  },
  setNetMode: (m) => {
    localStorage.setItem('demo_net', m);
    window.__demoNet = m;
    set({ netMode: m });
  },
  setFastTask: (v) => {
    localStorage.setItem('demo_fast_task', v ? 'on' : 'off');
    window.__demoFastTask = v;
    set({ fastTask: v });
  },
  reset: () => {
    localStorage.removeItem('demo_role');
    localStorage.removeItem('demo_mfa');
    localStorage.removeItem('demo_net');
    localStorage.removeItem('demo_fast_task');
    localStorage.removeItem('demo_access_token');
    window.location.href = '/';
  },
}));

// 启动时同步 window 全局
if (typeof window !== 'undefined') {
  const s = useDemoStore.getState();
  window.__demoNet = s.netMode;
  window.__demoFastTask = s.fastTask;
}
