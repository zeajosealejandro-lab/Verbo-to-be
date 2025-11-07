// script.js - lógica de la página (sin backend)
document.addEventListener('DOMContentLoaded', ()=>{
  // --- Upload videos (local preview only) ---
  const uploadInput = document.getElementById('video-upload');
  const uploadedGrid = document.getElementById('uploaded-videos');
  uploadInput.addEventListener('change', (e)=>{
    const files = Array.from(e.target.files);
    for(const f of files){
      if(!f.type.startsWith('video/')) continue;
      const url = URL.createObjectURL(f);
      const wrap = document.createElement('div');
      wrap.className = 'uploaded-item';
      wrap.innerHTML = `<video src="${url}" controls></video><div class="small">${escapeHtml(f.name)} - ${Math.round(f.size/1024)} KB <button data-name="${escapeHtml(f.name)}" class="btn-remove" style="float:right">Eliminar</button></div>`;
      uploadedGrid.prepend(wrap);
      // remove handler
      wrap.querySelector('.btn-remove').addEventListener('click', ()=> wrap.remove());
    }
    uploadInput.value = '';
  });

  // --- QUIZ ---
  const quizQuestions = [
    {q:'I ___ a student.', options:['am','is','are'], a:'am'},
    {q:'She ___ my sister.', options:['am','is','are'], a:'is'},
    {q:'They ___ hungry.', options:['am','is','are'], a:'are'}
  ];
  let quizIndex = 0, quizScore = 0, quizAnswered=false;
  const quizQ = document.getElementById('quiz-question');
  const quizOpts = document.getElementById('quiz-options');
  const quizScoreEl = document.getElementById('quiz-score');
  function renderQuiz(){
    const cur = quizQuestions[quizIndex];
    quizQ.textContent = cur.q;
    quizOpts.innerHTML = '';
    cur.options.forEach(opt=>{
      const btn = document.createElement('button');
      btn.textContent = opt;
      btn.addEventListener('click', ()=>{
        if(quizAnswered) return;
        quizAnswered = true;
        if(opt === cur.a){ quizScore++; quizScoreEl.textContent = quizScore; btn.style.borderColor='#16a34a'; btn.style.background='#ecfdf5';}
        else { btn.style.borderColor='#ef4444'; btn.style.background='#fff1f2'; }
        setTimeout(()=>{ quizAnswered=false; quizIndex = (quizIndex+1)%quizQuestions.length; renderQuiz(); }, 900);
      });
      quizOpts.appendChild(btn);
    });
  }
  renderQuiz();

  // --- FILL THE BLANKS ---
  const fillSentences = [
    {id:1, sentence:'He ___ a teacher.', answer:'is'},
    {id:2, sentence:'We ___ friends.', answer:'are'},
    {id:3, sentence:'I ___ happy.', answer:'am'}
  ];
  const fillList = document.getElementById('fill-list');
  fillSentences.forEach(s=>{
    const row = document.createElement('div');
    row.className = 'fill-row';
    row.innerHTML = `<div style="flex:1">${s.sentence.replace('___','_____')}</div><input data-id="${s.id}" />`;
    fillList.appendChild(row);
  });
  document.getElementById('check-fill').addEventListener('click', ()=>{
    let correct=0;
    fillSentences.forEach(s=>{
      const val = (document.querySelector(`input[data-id="${s.id}"]`).value||'').trim().toLowerCase();
      if(val === s.answer) correct++;
    });
    alert('Has acertado '+correct+' de '+fillSentences.length);
  });

  // --- MATCHING ---
  const matchPairs = [
    {left:'I', right:'am'},
    {left:'You', right:'are'},
    {left:'He', right:'is'},
    {left:'She', right:'is'},
    {left:'They', right:'are'}
  ];
  let leftItems=[], rightItems=[], selectedLeft=null, matches=0;
  const matchLeft = document.getElementById('match-left');
  const matchRight = document.getElementById('match-right');
  const matchCount = document.getElementById('match-count');
  function shuffle(a){ for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } }
  function resetMatch(){
    leftItems = shuffleClone(matchPairs.map(p=>p.left));
    rightItems = shuffleClone(matchPairs.map(p=>p.right));
    selectedLeft = null;
    matches = 0;
    renderMatch();
  }
  function shuffleClone(arr){ const c = arr.slice(); shuffle(c); return c; }
  function renderMatch(){
    matchLeft.innerHTML=''; matchRight.innerHTML='';
    leftItems.forEach((t,i)=>{
      const d = document.createElement('div'); d.className='match-item'; d.textContent=t; d.dataset.val=t;
      d.addEventListener('click', ()=>{ selectedLeft = selectedLeft===t?null:t; highlightSelected(); });
      matchLeft.appendChild(d);
    });
    rightItems.forEach((t)=>{
      const d = document.createElement('div'); d.className='match-item'; d.textContent=t; d.dataset.val=t;
      d.addEventListener('click', ()=>{
        if(!selectedLeft) return;
        // check pair
        const ok = matchPairs.some(p=>p.left===selectedLeft && p.right===t);
        if(ok){
          // remove items
          leftItems = leftItems.filter(x=>x!==selectedLeft);
          rightItems = rightItems.filter(x=>x!==t);
          matches++; matchCount.textContent = matches;
          selectedLeft = null; renderMatch();
        } else {
          alert('No es la pareja correcta. Intenta otra vez.');
          selectedLeft = null; highlightSelected();
        }
      });
      matchRight.appendChild(d);
    });
    highlightSelected();
  }
  function highlightSelected(){
    Array.from(matchLeft.querySelectorAll('.match-item')).forEach(el=> el.style.background = el.dataset.val===selectedLeft ? '#eef2ff' : '#fff');
  }
  document.getElementById('reset-match').addEventListener('click', resetMatch);
  resetMatch();

  // small util
  function escapeHtml(s){ return s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'); }
});
