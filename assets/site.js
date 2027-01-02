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
})();

// Previews play while the cursor (or keyboard focus) is on them:
// photographs slide one after the other, CHOMP plays its film without sound.
(() => {
  const still = matchMedia("(prefers-reduced-motion:reduce)");
  const ease = "cubic-bezier(.65,0,.2,1)";
  const SLIDE = 1000, HOLD = 950;
  const wait = ms => new Promise(done => setTimeout(done, ms));
  const stops = [];
  for (const card of document.querySelectorAll("a[data-reel],a[data-film]")) {
    const frame = card.querySelector("div");
    const cover = frame.querySelector("img");
    const ids = card.dataset.reel?.split(",");
    let layer, run = 0, on = false, fade, index = -1, current;
    const sheet = image => {
      const box = document.createElement("i");
      box.append(image);
      return box;
    };
    const load = async id => {
      const image = new Image();
      const path = card.dataset.media + id;
      image.alt = "";
      image.sizes = Math.ceil(frame.clientWidth) + "px";
      image.srcset = `${path}-sm.webp 720w, ${path}.webp 1600w`;
      image.src = path + "-sm.webp";
      await image.decode();
      return sheet(image);
    };
    const show = visible => {
      const from = layer ? getComputedStyle(layer).opacity : 0;
      fade?.cancel();
      layer.style.opacity = visible ? 1 : 0;
      fade = layer.animate({opacity:[from, visible ? 1 : 0]}, {duration:visible ? 300 : 450, easing:"ease"});
      return fade.finished.then(() => true, () => false);
    };
    async function slide(turn) {
      if (!layer) {
        layer = document.createElement("span");
        layer.className = "reel";
        const first = cover.cloneNode();
        first.removeAttribute("loading");
        current = sheet(first);
        await first.decode().catch(() => {});
        if (turn !== run) { layer = undefined; return; }
        layer.append(current);
        frame.append(layer);
      } else show(true);
      let failures = 0;
      while (turn === run && failures <= ids.length) {
        // -1 is the cover, so the loop passes through it again.
        const target = index + 1 >= ids.length ? -1 : index + 1;
        let next;
        try {
          if (target < 0) {
            const image = cover.cloneNode();
            image.removeAttribute("loading");
            await image.decode();
            next = sheet(image);
          } else next = await load(ids[target]);
          failures = 0;
        } catch { index = target; failures++; continue; }
        if (turn !== run) return;
        index = target;
        const old = current;
        const timing = {duration:SLIDE, easing:ease, fill:"both"};
        layer.append(next);
        current = next;
        old.animate({transform:["none","translateX(-100%)"]}, timing);
        await next.animate({transform:["translateX(100%)","none"]}, timing).finished.catch(() => {});
        old.remove();
        if (turn === run) await wait(HOLD);
      }
    }
    async function film(turn) {
      if (!layer) {
        layer = document.createElement("video");
        layer.className = "reel";
        Object.assign(layer, {muted:true, loop:true, playsInline:true, preload:"auto", tabIndex:-1});
        layer.setAttribute("aria-hidden", "true");
        layer.style.opacity = 0;
        layer.src = card.dataset.film;
        frame.append(layer);
      }
      try { await layer.play(); } catch { return; }
      if (turn === run) show(true);
    }
    const start = () => {
      if (on || still.matches || navigator.connection?.saveData) return;
      on = true;
      const turn = ++run;
      (ids ? slide : film)(turn);
    };
    const stop = async () => {
      if (!on) return;
      on = false;
      const turn = ++run;
      if (!layer?.isConnected) return;
      if (!await show(false) || turn !== run) return;
      if (ids) { layer.remove(); layer = undefined; index = -1; }
      else { layer.pause(); layer.currentTime = 0; }
    };
    const idle = () => { if (!card.matches(":hover") && !card.matches(":focus-visible")) stop(); };
    // A finger has no hover: on touch the first tap simply opens the page.
    card.addEventListener("pointerenter", event => { if (event.pointerType !== "touch") start(); });
    card.addEventListener("pointerleave", idle);
    card.addEventListener("focus", () => { if (card.matches(":focus-visible")) start(); });
    card.addEventListener("blur", idle);
    stops.push(stop);
  }
  addEventListener("pagehide", () => stops.forEach(stop => stop()));
  still.addEventListener("change", () => { if (still.matches) stops.forEach(stop => stop()); });
})();
