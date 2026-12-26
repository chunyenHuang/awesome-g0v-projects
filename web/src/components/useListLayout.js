import { useEffect, useState } from 'react';
import useMediaQuery from '@material-ui/core/useMediaQuery';

const preferences = new Map();
function read(key, mobile) {
  let layout = preferences.get(key);
  try { layout = localStorage.getItem(key) || layout; } catch { /* Storage blocked */ }
  return ['grid','table'].includes(layout) ? layout : mobile ? 'grid' : 'table';
}

export default function useListLayout() {
  const mobile = useMediaQuery('(max-width: 800px)', { noSsr:true });
  const key = 'g0v.listLayout.' + (mobile ? 'mobile' : 'desktop');
  const [layout,setLayout] = useState(() => read(key,mobile));
  useEffect(() => {
    const sync = () => setLayout(read(key,mobile));
    sync();
    window.addEventListener('g0v-layout',sync);
    return () => window.removeEventListener('g0v-layout',sync);
  },[key,mobile]);
  function choose(value) {
    preferences.set(key,value);
    try { localStorage.setItem(key,value); } catch { /* Session-only fallback */ }
    window.dispatchEvent(new Event('g0v-layout'));
  }
  return {mobile,layout,choose};
}
