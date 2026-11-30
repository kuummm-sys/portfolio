(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');

  if ('IntersectionObserver' in window) {
    document.documentElement.classList.add('town-enhanced');
    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        target.classList.add('in');
        if (target.matches('.steps')) target.classList.add('go');
        observer.unobserve(target);
      }
    }, { threshold: 0.12 });
    document.querySelectorAll('.rv, .map, .talk, .steps').forEach(item => observer.observe(item));
  }

  const hero = document.querySelector('#heroMap');
  if (hero) {
    const shops = [
      ['08-hair-salon', '美容室 hotori'],
      ['12-music-school', 'おとね音楽教室'],
      ['15-cafe', '珈琲と焼き菓子 こもれび'],
      ['13-seitai', 'ほぐし処 一歩'],
      ['24-koumuten', '木間舎工務店'],
      ['21-gyosei-wordpress', 'たかぎ行政書士事務所']
    ];
    const pins = [...hero.querySelectorAll('.pin')];
    const card = hero.querySelector('#heroCard');
    const image = hero.querySelector('#heroImg');
    const name = hero.querySelector('#shopName');
    const toggle = hero.querySelector('#mapToggle');
    let current = 0;
    let timer;
    let swap;
    let paused = false;

    function show(index, animate = true) {
      clearTimeout(swap);
      current = index;
      pins.forEach((pin, i) => {
        pin.classList.toggle('on', i === index);
        pin.setAttribute('aria-pressed', String(i === index));
      });
      const [slug, shopName] = shops[index];
      const update = () => {
        image.src = slug === '15-cafe'
          ? '/assets/img/works/15-800.webp'
          : '/assets/img/works/pc/' + slug + '-640.webp';
        name.textContent = shopName;
        card.href = '/works/' + slug + '/';
        card.classList.remove('swap');
      };
      if (!animate || motion.matches) {
        update();
      } else {
        card.classList.add('swap');
        swap = setTimeout(update, 280);
      }
    }

    function restart() {
      clearInterval(timer);
      toggle.hidden = motion.matches;
      toggle.textContent = paused ? '自動切り替えを再開する' : '自動切り替えを止める';
      if (!motion.matches && !paused && !document.hidden) {
        timer = setInterval(() => {
          if (!card.contains(document.activeElement)) show((current + 1) % shops.length);
        }, 3600);
      }
    }

    pins.forEach((pin, index) => pin.addEventListener('click', () => {
      show(index, false);
      restart();
    }));
    toggle.addEventListener('click', () => {
      paused = !paused;
      if (paused) show(current, false);
      restart();
    });
    motion.addEventListener('change', () => {
      show(current, false);
      restart();
    });
    document.addEventListener('visibilitychange', restart);
    show(0, false);
    restart();
  }

  const picker = document.querySelector('#townPick');
  if (picker) {
    const desktop = matchMedia('(min-width: 861px)');
    const entries = [
      ['08-hair-salon', '美容室', '美容室 hotori'],
      ['12-music-school', '教室', 'おとね音楽教室'],
      ['15-cafe', 'カフェ', '珈琲と焼き菓子 こもれび'],
      ['13-seitai', '整体院', 'ほぐし処 一歩'],
      ['24-koumuten', '工務店', '木間舎工務店'],
      ['21-gyosei-wordpress', '士業', 'たかぎ行政書士事務所']
    ];
    const choices = [...picker.querySelectorAll('.town-pick-choice')];
    const phone = picker.querySelector('#pickLink');
    const kind = picker.querySelector('#pickKind');
    const name = picker.querySelector('#pickName');
    let image = picker.querySelector('#pickImage');
    let selected = 0;
    let assets;
    let touchOrigin;
    let suppressClickUntil = 0;

    function measure() {
      if (desktop.matches || !image.naturalWidth) return;
      const imageHeight = image.clientWidth * image.naturalHeight / image.naturalWidth;
      phone.style.setProperty('--travel', Math.min(0, phone.clientHeight - imageHeight) + 'px');
    }

    function warm() {
      if (desktop.matches || assets) return;
      assets = entries.map(([slug]) => {
        const preload = new Image();
        preload.src = '/assets/img/works/sp/' + slug + '-780.webp';
        return preload;
      });
      image.classList.add('is-entering');
      measure();
    }

    function select(index) {
      if (index === selected) return;
      warm();
      selected = index;
      const [slug, label, shop] = entries[index];
      const next = image.cloneNode(false);
      next.src = assets[index].src;
      next.loading = 'eager';
      next.addEventListener('load', measure, { once: true });
      next.classList.add('is-entering');
      image.replaceWith(next);
      image = next;
      measure();
      kind.textContent = label;
      name.textContent = '制作サンプル：' + shop + '（架空）';
      phone.href = '/works/' + slug + '/';
      phone.setAttribute('aria-label', shop + 'の制作サンプル（架空）を開く');
      choices.forEach((button, choice) => button.setAttribute('aria-pressed', String(choice === index)));
    }

    choices.forEach((button, index) => button.addEventListener('click', () => select(index)));
    phone.addEventListener('touchstart', event => {
      const { clientX, clientY } = event.touches[0];
      touchOrigin = [clientX, clientY];
    }, { passive: true });
    phone.addEventListener('touchend', event => {
      if (!touchOrigin) return;
      const { clientX, clientY } = event.changedTouches[0];
      const distance = clientX - touchOrigin[0];
      const vertical = clientY - touchOrigin[1];
      touchOrigin = null;
      if (Math.abs(distance) <= 40 || Math.abs(distance) <= Math.abs(vertical)) return;
      event.preventDefault();
      suppressClickUntil = Date.now() + 500;
      select((selected + (distance < 0 ? 1 : -1) + entries.length) % entries.length);
    });
    phone.addEventListener('touchcancel', () => { touchOrigin = null; });
    phone.addEventListener('click', event => {
      if (Date.now() < suppressClickUntil) event.preventDefault();
    });
    image.addEventListener('load', measure, { once: true });
    addEventListener('resize', measure, { passive: true });
    desktop.addEventListener('change', warm);
    warm();
  }

  const map = document.querySelector('#sampleMap');
  if (map) {
    const pins = [...map.querySelectorAll('.pin')];
    const cards = document.querySelectorAll('.sg');
    let selected = null;
    function highlight(pin) {
      pins.forEach(item => item.classList.toggle('on', item === pin));
      cards.forEach(card => card.classList.toggle('hl', card.dataset.k === pin?.dataset.k));
    }
    pins.forEach(pin => {
      pin.addEventListener('mouseenter', () => highlight(pin));
      pin.addEventListener('mouseleave', () => highlight(selected));
      pin.addEventListener('focus', () => highlight(pin));
      pin.addEventListener('blur', () => highlight(selected));
      pin.addEventListener('click', () => {
        selected = selected === pin ? null : pin;
        pins.forEach(item => item.setAttribute('aria-pressed', String(item === selected)));
        highlight(selected);
      });
    });
  }

  const bar = document.querySelector('#barCta');
  if (bar) {
    const update = () => bar.classList.toggle('show', scrollY > innerHeight * 0.8);
    addEventListener('scroll', update, { passive: true });
    addEventListener('resize', update);
    update();
  }
})();
