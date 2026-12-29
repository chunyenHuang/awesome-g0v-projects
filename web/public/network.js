(() => {
  const root = document.getElementById('connections');
  const {people,projects,project:origin} = JSON.parse(document.getElementById('connections-data').textContent);
  const size = 5;
  const self = origin || document.querySelector('.bio h1').textContent;
  let lang = document.documentElement.lang;
  const tr = (zh,en,ja,ko)=>({'en-US':en,'ja-JP':ja,'ko-KR':ko})[lang] ?? zh;
  const projectLabel = ()=>origin ? tr('其他專案','Other projects','他の参加プロジェクト','다른 참여 프로젝트') : tr('共同專案','Shared projects','共通のプロジェクト','공동 프로젝트');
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
    a.href = (document.documentElement.dataset.localePrefix || '') + item.url;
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
      n.setAttribute('aria-label',item.name+' · '+item.shared.length+(byPerson?' '+projectLabel():tr(' 位共同參與者',' shared participants',' 人の共通参加者','명의 공통 참여자')));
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
      b.setAttribute('aria-label',container.parentElement.querySelector('h3').textContent+(direction<0?tr('上一頁',' previous page',' 前のページ',' 이전 페이지'):tr('下一頁',' next page',' 次のページ',' 다음 페이지')));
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
    last.textContent = (byPerson?projectLabel():tr('共同參與者','Shared participants','共通の参加者','공통 참여자'))+' · '+items.length;
    end.replaceChildren(...items.slice(otherPage*size,(otherPage+1)*size).map(id=>node((byPerson?projects:people)[id],false)));
    if (!items.length) {
      const note = el('small',tr('未收錄其他參與專案。','No other projects found.','他のプロジェクトはありません。','다른 프로젝트가 없습니다.'));
      note.className = 'no-record';
      end.append(note);
    }
    pager(next,items.length,otherPage,i=>{otherPage=i;renderEnd();});
    summary.replaceChildren();
    if (selected) {
      const open = link(selected);
      open.textContent = byPerson ? tr('查看參與者介紹 ↗','View profile ↗','プロフィールを見る ↗','프로필 보기 ↗') : tr('查看專案 ↗','View project ↗','プロジェクトを見る ↗','프로젝트 보기 ↗');
      const description = ['ja-JP','ko-KR','en-US'].includes(lang) ?
        (byPerson ? ((origin?'':self+' & ')+selected.name+' · '+projectLabel()+': ')+items.length :
          selected.name+(origin?tr('',' · Shared participants: ',' · 共通の参加者：',' · 공통 참여자: '):tr('',' · Other participants: ',' · 他の参加者：',' · 다른 참여자: '))+items.length) :
        origin ?
        (byPerson ? selected.name+' 另有 '+items.length+' 個參與專案' : '與「'+selected.name+'」有 '+items.length+' 位共同參與者') :
        (byPerson ? self+' 與 '+selected.name+' 共同參與 '+items.length+' 個專案' :
        '「'+selected.name+'」另有 '+items.length+' 位參與者');
      summary.append(el('strong',description),open);
    } else summary.textContent = tr('沒有符合的紀錄，請更換關鍵字。','No matches. Try another search.','該当する記録がありません。検索語を変えてください。','결과가 없습니다. 검색어를 바꿔 보세요.');
    map.hidden = !selected;
    draw();
  }
  function render(preserve=false) {
    const norm = s=>s.normalize('NFKC').toLowerCase().replaceAll('臺','台');
    const q = norm(input.value.trim());
    const items = (byPerson?people:ranked).filter(p=>[p.name,...(p.aliases || [])].some(v=>norm(v).includes(q)));
    first.textContent = (byPerson?tr('選擇參與者','Choose a person','参加者を選択','참여자 선택'):tr('選擇專案','Choose a project','プロジェクトを選択','프로젝트 선택'))+' · '+items.length;
    if (!preserve) { selected = items[page*size]; otherPage = 0; }
    middle.replaceChildren(...items.slice(page*size,(page+1)*size).map(p=>node(p,true)));
    pager(prev,items.length,page,i=>{page=i;render();});
    renderEnd();
  }
  function labels() {
    personMode.parentElement.setAttribute('aria-label',tr('探索方式','Explore by','探索方法','탐색 방식'));
    personMode.firstChild.textContent = tr('依參與者 ','By person ','参加者別 ','참여자별 ');
    projectMode.firstChild.textContent = tr('依專案 ','By project ','プロジェクト別 ','프로젝트별 ');
    input.placeholder = byPerson ? (origin?tr('搜尋專案參與者','Search participants','参加者を検索','참여자 검색'):tr('搜尋共同參與者','Search collaborators','共同参加者を検索','공동 참여자 검색')) :
      tr('搜尋','Search ','検索：','검색 · ')+projectLabel();
    input.setAttribute('aria-label',input.placeholder);
  }
  document.addEventListener('g0v-language',event=>{
    lang = event.detail;
    labels();
    render(true);
  });
  function mode(value) {
    byPerson = value;
    personMode.setAttribute('aria-pressed',value);
    projectMode.setAttribute('aria-pressed',!value);
    labels();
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
