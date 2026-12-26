(() => {
  const root = document.getElementById('connections');
  const {people,projects,project:origin} = JSON.parse(document.getElementById('connections-data').textContent);
  const size = 5;
  const self = origin || document.querySelector('.bio h1').textContent;
  const projectLabel = origin ? '其他專案' : '共同專案';
  for (const project of projects) project.shared = [];
  people.forEach((p,i)=>p.shared.forEach(id=>projects[id].shared.push(i)));
  const ranked = [...projects].sort((a,b)=>b.shared.length-a.shared.length);
  let byPerson = true, page = 0, otherPage = 0, selected;
  root.innerHTML = `
    <div class="net-tools">
      <div role="group" aria-label="探索方式">
        <button aria-pressed="true">依參與者 <b>${people.length}</b></button>
        <button aria-pressed="false">依專案 <b>${projects.length}</b></button>
      </div>
      <input type="search" autocomplete="off">
    </div>
    <div class="net-map">
      <svg aria-hidden="true"></svg>
      <div class="net-self"></div>
      <div class="net-col"><h3></h3><div class="net-nodes"></div><div class="net-page"></div></div>
      <div class="net-col"><h3></h3><div class="net-nodes"></div><div class="net-page"></div></div>
    </div>
    <div role="status" class="net-summary"></div>`;
  const find = s=>root.querySelector(s);
  const map = find('.net-map'), svg = find('svg'), hub = find('.net-self');
  const [middle,end] = root.querySelectorAll('.net-nodes');
  const [first,last] = root.querySelectorAll('h3');
  const [prev,next] = root.querySelectorAll('.net-page');
  const [personMode,projectMode] = root.querySelectorAll('.net-tools button');
  const input = find('input'), summary = find('.net-summary');
  const el = (tag,text) => {
    const node = document.createElement(tag);
    node.textContent = text;
    return node;
  };
  const link = item => {
    const a = el('a','');
    a.href = item.url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    return a;
  };
  const icon = origin ? el('i','') : document.querySelector('.portrait img').cloneNode();
  if (origin) icon.className = 'folder';
  hub.append(icon,el('strong',self));
  function draw() {
    svg.replaceChildren();
    if (!selected) return;
    const base = map.getBoundingClientRect();
    function connect(from,to,active) {
      const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
      const vertical = a.bottom < b.top && a.right >= b.left;
      const x = (vertical ? a.left+a.width/2 : a.right)-base.left;
      const y = (vertical ? a.bottom : a.top+a.height/2)-base.top;
      const stop = b.left-base.left, dy = b.top+b.height/2-base.top;
      const mid = (x+stop)/2;
      const path = document.createElementNS('http://www.w3.org/2000/svg','path');
      path.setAttribute('d',vertical ? `M${x} ${y} V${y+8} H${stop-9} V${dy} H${stop}` :
        `M${x} ${y} C${mid} ${y},${mid} ${dy},${stop} ${dy}`);
      if (active) path.setAttribute('class','bright');
      svg.append(path);
    }
    const focus = middle.querySelector('[aria-pressed=true]');
    for (const n of middle.children) if (n!==focus) connect(hub,n,false);
    connect(hub,focus,true);
    for (const n of end.querySelectorAll('.net-node')) connect(focus,n,true);
  }
  function node(item,interactive) {
    const n = interactive ? el('button','') : link(item);
    n.className = 'net-node '+(item.photo?'peer':'work');
    if (item.photo) {
      const img = new Image(32,32);
      img.alt = '';
      img.referrerPolicy = 'no-referrer';
      img.onerror = ()=>{img.onerror=null;img.src=item.url.replace(/\.html$/,'.svg');};
      img.src = item.photo;
      n.append(img);
    } else {
      const folder = el('i','');
      folder.setAttribute('aria-hidden','true');
      n.append(folder);
    }
    n.append(el('span',item.name));
    if (interactive) {
      n.title = item.name;
      n.append(el('b',item.shared.length));
      n.setAttribute('aria-label',item.name+'，'+item.shared.length+(byPerson?' 個'+projectLabel:' 位共同參與者'));
      n.setAttribute('aria-pressed',selected===item);
      n.onclick = ()=>{
        selected = item;
        otherPage = 0;
        for (const child of middle.children) child.setAttribute('aria-pressed',child===n);
        renderEnd();
      };
    } else n.append(el('b','↗'));
    return n;
  }
  function pager(container,total,current,change) {
    container.replaceChildren();
    if (total<=size) return;
    const count = Math.ceil(total/size);
    for (const direction of [-1,1]) {
      const b = el('button',direction<0?'‹':'›');
      b.setAttribute('aria-label',container.parentElement.querySelector('h3').textContent+(direction<0?'上一頁':'下一頁'));
      b.disabled = current+direction<0 || current+direction>=count;
      b.onclick = ()=>{
        change(current+direction);
        const target = container.querySelectorAll('button')[direction<0?0:1];
        (target.disabled ? container.querySelector('button:enabled') : target).focus({preventScroll:true});
      };
      container.append(b);
      if (direction<0) container.append(el('small',(current+1)+' / '+count));
    }
  }
  function renderEnd() {
    const items = selected?.shared || [];
    last.textContent = (byPerson?projectLabel:'共同參與者')+' · '+items.length;
    end.replaceChildren(...items.slice(otherPage*size,(otherPage+1)*size).map(id=>node((byPerson?projects:people)[id],false)));
    if (!items.length) {
      const note = el('small','未收錄其他參與專案。');
      note.className = 'no-record';
      end.append(note);
    }
    pager(next,items.length,otherPage,i=>{otherPage=i;renderEnd();});
    summary.replaceChildren();
    if (selected) {
      const open = link(selected);
      open.textContent = byPerson ? '查看參與者介紹 ↗' : '查看專案 ↗';
      const description = origin ?
        (byPerson ? selected.name+' 另有 '+items.length+' 個參與專案' : '與「'+selected.name+'」有 '+items.length+' 位共同參與者') :
        (byPerson ? self+' 與 '+selected.name+' 共同參與 '+items.length+' 個專案' :
        '「'+selected.name+'」另有 '+items.length+' 位參與者');
      summary.append(el('strong',description),open);
    } else summary.textContent = '沒有符合的紀錄，請更換關鍵字。';
    map.hidden = !selected;
    draw();
  }
  function render() {
    const norm = s=>s.normalize('NFKC').toLowerCase().replaceAll('臺','台');
    const q = norm(input.value.trim());
    const items = (byPerson?people:ranked).filter(p=>[p.name,...(p.aliases || [])].some(v=>norm(v).includes(q)));
    first.textContent = (byPerson?'選擇參與者':'選擇專案')+' · '+items.length;
    selected = items[page*size];
    otherPage = 0;
    middle.replaceChildren(...items.slice(page*size,(page+1)*size).map(p=>node(p,true)));
    pager(prev,items.length,page,i=>{page=i;render();});
    renderEnd();
  }
  function mode(value) {
    byPerson = value;
    personMode.setAttribute('aria-pressed',value);
    projectMode.setAttribute('aria-pressed',!value);
    input.placeholder = value?(origin?'搜尋專案參與者':'搜尋共同參與者'):'搜尋'+projectLabel;
    input.setAttribute('aria-label',input.placeholder);
    input.value = '';
    page = 0;
    render();
  }
  personMode.onclick = ()=>mode(true);
  projectMode.onclick = ()=>mode(false);
  input.oninput = ()=>{page=0;render();};
  mode(true);
  const observer = new ResizeObserver(draw);
  for (const element of [map,hub,middle,end]) observer.observe(element);
})();
