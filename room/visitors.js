import './stories.css';

// Only a few local flags, with a no-storage fallback for private browsing.
export function guestBook() {
  const key = 'chez-elie.visitor.v1';
  let previous = {};
  try {
    const v = JSON.parse(localStorage.getItem(key));
    if (v && typeof v === 'object') previous = v;
  } catch {}
  const saved = { seen: true, pokes: !!previous.pokes, fed: !!previous.fed };
  function remember(flag) {
    saved[flag] = true;
    try {
      localStorage.setItem(key, JSON.stringify(saved));
    } catch {}
  }
  remember('seen');
  return {
    fed: saved.fed,
    remember,
    greeting: previous.pokes
      ? 'let’s behave today.'
      : previous.fed
        ? 'he’s been waiting for you.'
        : previous.seen
          ? 'oh, you again.'
          : '',
  };
}

export function dogResume(dialog, content, photo) {
  const sheet = document.createElement('article');
  sheet.className = 'candidate';
  sheet.innerHTML = `
    <div class="dog-title">
      <div><small>paris, france · available for treats</small>
      <h2>chief happiness<br>officer<span>.</span></h2></div>
      <div class="idphoto"></div>
    </div>
    <p>good boy with a strong nose for bugs and four years of hands-on experience working from home.</p>
    <h3>experience</h3>
    <div class="position"><b>security engineer</b><time>2022 to present</time></div>
    <p>detected 14,382 potential intruders. all of them were neighbors.</p>
    <div class="position"><b>senior software retriever</b><time>2024 to present</time></div>
    <p>shipped my first commit with both paws. recovered a missing cv from a very difficult stakeholder.</p>
    <h3>skills</h3>
    <div class="dog-skills"><code>fetch()</code><code>sit</code><code>stay (beta)</code><code>barking</code><code>emotional support</code></div>
    <h3>expected salary</h3>
    <p>4 treats a day. negotiable.</p>
    <div class="pawstamp" aria-hidden="true"><svg viewBox="0 0 70 60">
      <ellipse cx="11" cy="24" rx="6" ry="10" transform="rotate(-27 11 24)"/>
      <ellipse cx="26" cy="13" rx="7" ry="10"/><ellipse cx="44" cy="13" rx="7" ry="10"/>
      <ellipse cx="59" cy="24" rx="6" ry="10" transform="rotate(27 59 24)"/>
      <path d="M16 40 Q35 8 54 40 Q66 59 43 54 Q35 51 27 54 Q5 59 16 40"/>
    </svg>paw approved</div>
    <button class="hire">hire for 4 treats</button>`;
  sheet.querySelector('.idphoto').append(photo);
  sheet.querySelector('.hire').onclick = (e) => {
    e.currentTarget.textContent = 'offer accepted. woof!';
    e.currentTarget.disabled = true;
    sheet.classList.add('hired');
  };
  content.replaceChildren(sheet);
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}
