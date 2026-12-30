const musicCredits={"c":["BALDO!"],"d":["Drose","Blue Punisher · 18K, Silent Bob & Drose (2025)","1815713003"],"f":["4997","Yemen · 18K, 4997 & Masoo (2024)","1781067785"],"b":["Drose & 4997","HowToBasic · 18K, Macello, Drose & 4997 (2026)","6769566989"],"g":["Drose & 4997","Cesare · 18K, Drose & 4997 (2026)","6769566992"]};
(() => {
  const normalize = value => value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();
  const filters = document.querySelector("[data-filters]");
  if (filters) {
    const gallery = document.querySelector("[data-gallery]");
    const items = [...gallery.querySelectorAll("[data-project]")];
    const empty = document.querySelector("[data-empty]");
    const count = document.querySelector("[data-count]");
    const views = [...filters.querySelectorAll("[data-view]")];
    const params = new URLSearchParams(location.search);
    const form = filters.elements;
    form.search.value = params.get("q") || "";
    form.category.value = [...form.category.options].some(option => option.value === params.get("category"))
      ? params.get("category") : "";
    form.sort.value = ["alphabetical", "recent"].includes(params.get("sort")) ? params.get("sort") : "curated";
    const defaultView = gallery.classList.contains("is-list") ? "list" : "grid";
    const groupLabels = new Map([...form.category.options].map(o=>[o.value,o.textContent]));
    const groupHeadings = new Map();
    for (const item of items) {
      item.id = "item-"+item.dataset.slug;
      const key = item.dataset.category;
      if (!groupHeadings.has(key)) {
        const heading = document.createElement("h2");
        heading.className = "group-title";
        heading.textContent = groupLabels.get(key);
        groupHeadings.set(key,heading);
      }
    }
    let view = ["list", "grid"].includes(params.get("view")) ? params.get("view") : defaultView;
    const collator = new Intl.Collator(document.documentElement.lang);

    function render() {
      const terms = normalize(form.search.value).split(/\s+/).filter(Boolean);
      const category = form.category.value;
      const sort = form.sort.value;
      const compare = (first, second) => {
        if (sort === "alphabetical") return collator.compare(first.dataset.title, second.dataset.title);
        if (sort === "recent" && first.dataset.year !== second.dataset.year) {
          return Number(second.dataset.year) - Number(first.dataset.year);
        }
        return Number(first.dataset.order) - Number(second.dataset.order);
      };
      for (const heading of groupHeadings.values()) heading.remove();
      let total = 0;
      for (const item of [...items].sort(compare)) {
        item.hidden = Boolean(category && item.dataset.category !== category)
          || !terms.every(term => normalize(item.dataset.search).includes(term));
        if (!item.hidden) {
          total++;
          const heading = groupHeadings.get(item.dataset.category);
          if (!category && sort==="curated" && !terms.length && !heading.isConnected) gallery.append(heading);
        }
        gallery.append(item);
      }
      count.textContent = total;
      empty.hidden = total !== 0;
      gallery.classList.toggle("is-list", view === "list");
      for (const button of views) button.setAttribute("aria-pressed", String(button.dataset.view === view));
      const state = new URLSearchParams();
      if (form.search.value) state.set("q", form.search.value);
      if (category) state.set("category", category);
      if (sort !== "curated") state.set("sort", sort);
      if (view !== defaultView) state.set("view", view);
      document.querySelector(".lang").search = state.toString();
      for (const item of items) {
        const route = new URLSearchParams(state);
        route.set("from","archive");
        item.querySelector("a").search = route.toString();
      }
      const next = new URL(location.href);
      next.search = state.toString();
      if (next.href !== location.href) {
        try { history.replaceState(null, "", next); } catch { /* Local file URLs can restrict history updates. */ }
      }
    }

    filters.addEventListener("input", render);
    filters.addEventListener("change", render);
    filters.addEventListener("submit", event => { event.preventDefault(); render(); });
    for (const button of views) button.addEventListener("click", () => { view = button.dataset.view; render(); });
    document.querySelector("[data-reset]").addEventListener("click", () => {
      filters.reset();
      view = defaultView;
      render();
      form.search.focus();
    });
    render();
    if (location.hash.startsWith("#item-")) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }

  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  for (const scene of document.querySelectorAll("[data-scene]")) {
    const control = scene.parentElement.querySelector("[data-scene-control]");
    const update = (x, y = 50) => {
      scene.style.setProperty("--dx", (x - 50) / 50);
      scene.style.setProperty("--dy", (y - 50) / 50);
      scene.style.setProperty("--split", `${x}%`);
      scene.dataset.frame = Math.min(2, Math.floor(x * .03));
      if (control) control.value = x;
    };
    const move = event => {
      if (reduced.matches || (event.pointerType === "touch" && event.buttons === 0)) return;
      const rect = scene.getBoundingClientRect();
      const position = (point, start, size) => Math.round(Math.max(0, Math.min(100, (point - start) / size * 100)));
      update(position(event.clientX, rect.left, rect.width), position(event.clientY, rect.top, rect.height));
    };
    scene.addEventListener("pointermove", move, { passive: true });
    scene.addEventListener("pointerdown", move, { passive: true });
    scene.addEventListener("pointerleave", () => { if (!control) update(50); });
    control?.addEventListener("input", () => update(Number(control.value)));
  }

  const viewer = document.querySelector("[data-viewer]");
  if (viewer?.showModal) {
    const allPhotos=[...document.querySelectorAll('[data-lightbox]')];
    let pictures=allPhotos;
    const chips=[...document.querySelectorAll('[data-filter]')];
    if(chips.length){
      let picked;
      const update=()=>{
        const choice=picked||new URLSearchParams(location.hash.slice(1)).get('serie')||new URLSearchParams(location.search).get('serie');
        const key=chips.some(a=>a.dataset.filter===choice)?choice:'all';
        chips.forEach(a=>a.dataset.filter===key?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
        pictures=allPhotos.filter(a=>{
          const tags=a.dataset.tags.split(' ');
          a.hidden=key==='all'?tags.includes('2025'):!tags.includes(key);
          return !a.hidden;
        });
        document.querySelector('.collection sup').textContent=pictures.length;
        document.querySelector('.lang').search='?serie='+key;
        document.querySelector('.proofs').dataset.active=key;
      };
      update();
      chips.forEach(a=>a.onclick=e=>{
        if(e.ctrlKey||e.shiftKey||e.altKey||e.metaKey)return;
        e.preventDefault();
        const target=location.protocol==='file:'?'#serie='+a.dataset.filter:a.href;
        picked=a.dataset.filter;
        try{history.replaceState(null,'',target)}catch{ /* Sandboxed frames can restrict history updates. */ }
        update();
      });
    }
    const en=document.documentElement.lang==='en';
    const note=document.createElement('span');
    note.className='music-credit';
    const captionFor=(picture,current)=>{
      const credit=musicCredits[picture.dataset.credit];
      const count=(current+1)+' / '+pictures.length;
      const label=credit?(en?'For ':'Per ')+credit[0]+' · ':'';
      caption.textContent=count+' · '+label+picture.dataset.alt;
      if(!credit?.[2])return;
      const ref=document.createElement('a');
      ref.href='https://music.apple.com/us/song/'+credit[2];
      ref.textContent=credit[1]+' ↗';
      ref.target='_blank';ref.rel='noopener noreferrer';
      note.replaceChildren(document.createTextNode(en?'Music credits · ':'Crediti musicali · '),ref);
      const album=document.createElement('a');
      album.href='https://18kmerch.io/pages/io';
      album.target='_blank';album.rel='noopener noreferrer';
      album.textContent=en?'Production · IO by 18K ↗':'Produzione · IO di 18K ↗';
      note.append(document.createElement('br'),album);
      caption.append(note);
    };
    const image = viewer.querySelector("img");
    const caption = viewer.querySelector("p");
    const close = viewer.querySelector("form button");
    let current = 0;
    let origin;
    const display = index => {
      current = (index + pictures.length) % pictures.length;
      const picture = pictures[current];
      image.style.transform = picture.hasAttribute("data-flip")?"scaleX(-1)":"";
      image.src = picture.href;
      image.alt = picture.dataset.alt;
      captionFor(picture,current);
    };
    if (pictures.length < 2) {
      viewer.querySelector("[data-prev]").hidden = true;
      viewer.querySelector("[data-next]").hidden = true;
    }
    allPhotos.forEach((picture, index) => {
      picture.addEventListener("click", event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        origin = picture;
        display(pictures.indexOf(picture));
        viewer.showModal();
        close.focus();
      });
    });
    viewer.querySelector("[data-prev]").addEventListener("click", () => display(current - 1));
    viewer.querySelector("[data-next]").addEventListener("click", () => display(current + 1));
    let start;
    image.addEventListener("touchstart",e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
    image.addEventListener("touchend",e=>{
      if(!start||e.touches.length||window.visualViewport?.scale>1)return;
      const end=e.changedTouches[0], dx=end.clientX-start.clientX;
      if(Math.abs(dx)>50 && Math.abs(dx)>Math.abs(end.clientY-start.clientY)*1.5)display(current+(dx<0?1:-1));
      start=null;
    });
    viewer.addEventListener("keydown", event => {
      if (pictures.length > 1 && ["ArrowRight", "ArrowLeft"].includes(event.key)) {
        event.preventDefault();
        display(current + (event.key === "ArrowRight" ? 1 : -1));
      }
    });
    viewer.addEventListener("click", event => { if (event.target === viewer) viewer.close(); });
    viewer.addEventListener("close", () => origin?.focus());
  }
})();

(() => {
  const reel = document.querySelector(".reel");
  const footer = document.querySelector("[data-journeys]");
  const langLink = document.querySelector(".lang");
  if (footer) {
    const params = new URLSearchParams(location.search);
    const from = params.get("from");
    const journeys = JSON.parse(footer.dataset.journeys);
    if (Object.hasOwn(journeys, from)) {
      const route = journeys[from];
      const back = footer.querySelector("a");
      const next = new URL(route.href, location.href);
      if (from === "archive") {
        for (const key of ["q","category","sort","view"]) {
          if (params.has(key)) next.searchParams.set(key,params.get(key));
        }
        next.hash = "item-"+location.pathname.split("/").at(-2);
      }
      back.href = next.href;
      back.textContent = "← "+route.label;
      const filtered = from==="archive" && ["q","category","sort"].some(key=>params.has(key));
      if (route.next && !filtered) {
        const forward = footer.querySelector("a+a") || footer.appendChild(document.createElement("a"));
        forward.href = route.next+location.search;
        forward.textContent = route.title+" →";
      } else footer.querySelector("a+a")?.remove();
      langLink.search = location.search;
    }
  }
  if (!reel?.classList.contains("orbit")) return;
  const stage = reel.querySelector(".stage");
  const drum = stage.querySelector(".turntable");
  const cards = [...stage.querySelectorAll(".screen")];
  const title = reel.querySelector(".art-title");
  const rail = stage.querySelector("canvas");
  const ctx = rail.getContext("2d");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const N = cards.length;
  const wrap = n => ((n%N)+N)%N;
  const offset = (i,pos) => wrap(i-pos+N/2)-N/2;
  const clamp = (x,lo,hi) => Math.min(hi,Math.max(lo,x));
  const step = Math.PI/4;
  let width, height, panel, radius, distance;
  let destination = 0, pos = 0, speed = 0, active = 0, frameId = 0, last = 0;
  let pointer, moved = false, slope = 0, lift = 0, aim = 0, rise = 0;
  const fine = matchMedia("(hover:hover) and (pointer:fine)");

  // Project the same cylinder onto the black planes above and below the artwork.
  function rails(zoom) {
    if (!ctx) return;
    ctx.clearRect(0,0,width,height);
    if (N < 2) return;
    const project = a => {
      const k = distance/(distance+zoom+radius*(1-Math.cos(a)));
      return [width/2+radius*Math.sin(a)*k, (panel/2+height*.065)*k];
    };
    const away = Math.min(1.13,Math.asin(Math.min(.96,.54*width/radius))+.34);
    for(const dir of [-1,1]) {
      ctx.lineWidth=.8;
      const sheen=ctx.createLinearGradient(0,0,width,0);
      sheen.addColorStop(0,"rgba(170,189,207,0)");
      sheen.addColorStop(.14,"rgba(170,189,207,.28)");
      sheen.addColorStop(.5,"rgba(204,214,228,.38)");
      sheen.addColorStop(.86,"rgba(170,189,207,.28)");
      sheen.addColorStop(1,"rgba(170,189,207,0)");
      ctx.strokeStyle=sheen;
      ctx.beginPath();
      for(let j=0;j<=96;j++){
        const [x,y]=project((j/48-1)*away);
        ctx.lineTo(x,height/2+dir*y);
      }
      ctx.stroke();
      for(let j=-38;j<=38;j++){
        const a=(j-(pos-Math.floor(pos))*24)*step/24;
        if(Math.abs(a)>away) continue;
        const [x,y]=project(a);
        const major = j%24===0;
        const d = major ? 5 : j%6===0 ? 2.5 : 1.2;
        ctx.strokeStyle=major ? "#edf5ff" : "rgba(165,188,207,.48)";
        ctx.lineWidth=major ? 1.5 : .85;
        ctx.beginPath();
        ctx.moveTo(x,height/2+dir*(y-d));
        ctx.lineTo(x,height/2+dir*(y+d));
        ctx.stroke();
      }
    }
  }

  function select(index) {
    const next = cards[index];
    const focused = cards.includes(document.activeElement);
    for(const card of cards){
      if(card===next) {
        card.removeAttribute("aria-hidden"); card.removeAttribute("tabindex");
        card.setAttribute("aria-current","true");
      } else {
        card.setAttribute("aria-hidden","true");card.tabIndex=-1;
        card.removeAttribute("aria-current");
      }
    }
    active=index;
    title.textContent=next.dataset.title;
    title.href=next.href;
    reel.dataset.current=next.dataset.slide;
    if(focused) next.focus({preventScroll:true});
  }
  function draw() {
    const index=wrap(Math.round(pos));
    const zoom = reduced.matches ? 0 : width*.054*Math.pow(Math.sin(Math.PI*pos),2);
    rails(zoom);
    drum.style.perspectiveOrigin = (50+slope*3)+"% "+(50+lift*3)+"%";
    cards.forEach((card,i)=>{
      const delta=offset(i,pos);
      const abs=Math.abs(delta);
      const visible=abs<1.78;
      card.style.visibility=visible?"visible":"hidden";
      if(!visible) return;
      const a=delta*step;
      const depth = radius*(Math.cos(a)-1)-zoom;
      const x = radius*Math.sin(a);
      card.style.transform="translate3d("+x+"px,0,"+depth+"px) rotateY("+a+"rad)";
      card.style.opacity=String(Math.max(0,1-.48*abs**1.8));
      const img=card.firstElementChild;
      if(!img.hasAttribute("src")) img.src=img.dataset.src;
      if(abs<.74 && img.getAttribute("src")!==img.dataset.full) img.src=img.dataset.full;
    });
    if(index!==active || !reel.dataset.current) select(index);
  }
  function resize(){
    width=stage.clientWidth; height=stage.clientHeight;panel=cards[0].offsetHeight;
    radius=(cards[0].offsetWidth+width*(width<650 ? .034 : .041))/(2*Math.tan(step/2));
    distance=Math.max(width*.97,340);
    drum.style.setProperty("--distance",distance+"px");
    const dpr=Math.min(devicePixelRatio,2);
    rail.width=Math.round(width*dpr);rail.height=Math.round(height*dpr);
    ctx?.setTransform(dpr,0,0,dpr,0,0);
    draw();
  }
  function tick(now){
    const dt=clamp((now-last)/1000,.001,.04);
    last=now;frameId=0;
    if(!pointer) {
      // Analytic critically damped spring, in screen intervals per second.
      const k=13, delta=pos-destination, c=speed+k*delta, decay=Math.exp(-k*dt);
      pos=destination+(delta+c*dt)*decay;
      speed=(speed-k*c*dt)*decay;
      if(Math.abs(pos-destination)<.0006 && Math.abs(speed)<.016) {pos=destination;speed=0}
    }
    const blend=1-Math.exp(-dt*10);
    slope+=(aim-slope)*blend;lift+=(rise-lift)*blend;
    draw();
    if((!pointer && pos!==destination) || Math.abs(aim-slope)+Math.abs(rise-lift)>.003) {
      frameId=requestAnimationFrame(tick);
    } else if(!pointer) reel.dataset.rest="true";
  }
  function wake(){
    if(frameId) return;
    last=performance.now();
    frameId=requestAnimationFrame(tick);
  }
  function target(to,velocity=0){
    if(pointer) return;
    destination=Math.round(to);speed=clamp(velocity,-3,3);
    if(reduced.matches || N<2) {
      pos=destination;speed=0;slope=lift=aim=rise=0;
      draw();reel.dataset.rest="true";
    } else {reel.dataset.rest="false";wake()}
  }
  function advance(dir){
    if(N>1) target(destination+dir);
  }
  reel.querySelectorAll("[data-step]").forEach(b=>b.onclick=()=>advance(+b.dataset.step));
  document.addEventListener("keydown",event=>{
    if(event.altKey||event.metaKey||event.ctrlKey||pointer) return;
    if(!["ArrowLeft","ArrowRight","Home","End"].includes(event.key)) return;
    event.preventDefault();
    if(event.key==="Home"||event.key==="End"){
      target(destination+offset(event.key==="Home"?0:N-1,destination));
    } else advance(event.key==="ArrowLeft"?-1:1);
  });
  stage.addEventListener("pointerdown",e=>{
    if(!e.isPrimary || e.button!==0 || N<2) return;
    moved=false;
    pointer={id:e.pointerId,x:e.clientX,y:e.clientY,start:pos,last:pos,t:e.timeStamp,v:0};
    e.target.setPointerCapture(e.pointerId);
  });
  stage.addEventListener("pointermove",e=>{
    if(!e.isPrimary) return;
    if(!pointer) {
      if(e.pointerType==="mouse" && fine.matches && !reduced.matches){
        aim=(e.clientX/width-.5)*2;rise=(e.clientY/innerHeight-.5)*2;wake();
      }
      return;
    }
    if(e.pointerId!==pointer.id) return;
    const diff=pointer.x-e.clientX;
    if(!moved && (Math.abs(diff)<6 || Math.abs(diff)<Math.abs(pointer.y-e.clientY))) return;
    moved=true;stage.classList.add("grabbed");reel.dataset.rest="false";
    const next=pointer.start+diff/(width*(width<700 ? .59 : .52));
    const dt=e.timeStamp-pointer.t;
    if(dt>0) pointer.v=clamp(.3*pointer.v+.7*(next-pointer.last)*1000/dt,-4,4);
    pointer.last=next;pointer.t=e.timeStamp;
    if(!reduced.matches) {pos=next;draw()}
  });
  function release(e){
    if(!pointer || e.pointerId!==pointer.id) return;
    const p=pointer;pointer=null;stage.classList.remove("grabbed");
    if(!moved || e.type==="pointercancel"){target(moved?Math.round(pos):destination);return}
    const v=e.timeStamp-p.t>115 ? 0 : p.v;
    const dx=p.last-p.start;
    const to=Math.abs(dx)<.85 && Math.abs(dx)>.15 ?
      Math.round(p.start)+Math.sign(dx) : Math.round(p.last+.11*v);
    target(to,v);
  }
  for(const name of ["pointerup","pointercancel","lostpointercapture"]) stage.addEventListener(name,release);
  stage.addEventListener("pointerleave",()=>{aim=rise=0;if(!reduced.matches)wake()});
  stage.addEventListener("click",e=>{
    const card=e.target.closest(".screen");
    if(moved && e.detail){e.preventDefault();moved=false;return}
    if(!card || e.metaKey || e.ctrlKey) return;
    const i=cards.indexOf(card);
    if(i!==active) {e.preventDefault();target(pos+offset(i,pos))}
  });
  let wheelTime=-Infinity;
  stage.addEventListener("wheel",e=>{
    if(e.ctrlKey||e.altKey||Math.abs(e.deltaX)<=Math.abs(e.deltaY))return;
    e.preventDefault();
    if(e.timeStamp-wheelTime>180 && Math.abs(e.deltaX)>3) advance(Math.sign(e.deltaX));
    wheelTime=e.timeStamp;
  },{passive:false});
  reduced.addEventListener("change",()=>target(destination));
  if(!reduced.matches && N>1) pos=-.32;
  resize();
  new ResizeObserver(resize).observe(stage);
  target(0);
})();
