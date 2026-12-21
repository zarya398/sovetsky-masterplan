(() => {
  const root = document.getElementById('tourismAssessment');
  if (!root) return;

  const fmt = (n, digits = 2) => Number(n).toLocaleString('ru-RU', { minimumFractionDigits: digits, maximumFractionDigits: digits });
  const pct = (n, digits = 2) => `${fmt(n * 100, digits)}%`;
  const signed = (n, digits = 2) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${fmt(Math.abs(n), digits)}`;
  const escapeHtml = (s) => String(s ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));

  fetch('tourism/assessment.json?v=20261221-current-geometry')
    .then(r => { if (!r.ok) throw new Error('Не удалось загрузить расчётную таблицу.'); return r.json(); })
    .then(data => render(data))
    .catch(err => { root.innerHTML = `<p class="tourismError">${escapeHtml(err.message)}</p>`; });

  function render(data) {
    const {index, blocks, criteria, routes, archive_route_assessment_20261127: ranking, current_geometry: geometry} = data;
    const contribution = c => (c.scenario - c.now) * c.weight * 50;
    const deltaPct = (index.scenario / index.current - 1) * 100;
    root.innerHTML = `
      <div class="tourismSource"><span class="tourismSourceMark">ПРОВЕРЕНО</span><span>${escapeHtml(data.source)}</span></div>
      <p class="tourismSmallNote">${escapeHtml(data.assessment_note)}</p>
      <details class="tourismReconcile"><summary>Архивная редакция оценки</summary><p>Значения 38,6 → 68,2 (прирост 29,6; +76,7%), указанные ранее, не подтверждаются последней проверенной таблицей. По ней индекс составляет <strong>${fmt(index.current)} → ${fmt(index.scenario)}</strong>: <strong>+${fmt(index.delta)} п.п.</strong> или <strong>+${fmt(deltaPct,1)}%</strong> к исходному значению.</p></details>
      <div class="tourismKpis" aria-label="Результат расчёта">
        <div class="tourismKpi"><span>Существующее положение</span><strong>${fmt(index.current)}</strong><small>из 100 баллов</small></div>
        <div class="tourismKpi tourismKpiProject"><span>Проектный сценарий</span><strong>${fmt(index.scenario)}</strong><small>из 100 баллов</small></div>
        <div class="tourismKpi tourismKpiDelta"><span>Прирост индекса</span><strong>+${fmt(index.delta)}</strong><small>процентных пункта</small></div>
        <div class="tourismKpi"><span>Относительный прирост</span><strong>+${fmt(deltaPct,1)}%</strong><small>к текущему индексу</small></div>
      </div>
      <section class="tourismPanel">
        <div class="tourismSectionHeading"><div><h4>Сравнение интегрального индекса</h4><p>Взвешенная оценка по 18 критериям, шкала 0–100</p></div></div>
        <div class="tourismIndexBars">
          <div class="tourismIndexRow"><span>Существующее положение</span><div class="tourismIndexTrack"><i style="width:${index.current}%"></i></div><b>${fmt(index.current)}</b></div>
          <div class="tourismIndexRow tourismIndexRowProject"><span>Проектный сценарий</span><div class="tourismIndexTrack"><i style="width:${index.scenario}%"></i></div><b>${fmt(index.scenario)}</b></div>
        </div>
        <div class="tourismScale"><span>0</span><span>25</span><span>50</span><span>75</span><span>100</span></div>
        <p class="tourismCaveat"><b>Ограничение интерпретации.</b> В книге ноль при флаге «нет данных» означает отсутствие подтверждения, а не доказанное отсутствие объекта. По принятому правилу такие значения вошли в расчёт как 0. При заполнении пробелов диапазон прироста составляет ${signed(index.delta_min_unknown)}…+${fmt(index.delta_max_unknown)} п.п.; он включает ноль. Поэтому рост на графике — результат сценарной оценки, а не гарантированный эффект.</p>
      </section>
      <details class="tourismPanel tourismMethod">
        <summary>Методика, формула и веса</summary>
        <div class="tourismMethodBody">
          <p>Восемнадцать критериев сгруппированы в шесть блоков A–F. Каждый критерий оценивается от 0 до 2 по указанному для него порогу. Балл блока равен сумме трёх критериев, делённой на максимум 6. Итоговый индекс — взвешенная сумма блоков.</p>
          <div class="tourismFormula" aria-label="Формула индекса">I = 100 × Σ<sub>b</sub> W<sub>b</sub> × (Σ<sub>i∈b</sub> s<sub>i</sub> / 6), &nbsp; W<sub>b</sub> = q<sub>b</sub> / Σq</div>
          <p>Сырые веса блоков взяты из опроса в расчётной книге; доли нормированы до 100%. Внутри каждого блока вес трёх критериев распределён поровну. Это веса на основе опроса, а не экспертная проверка: в файле отмечено, что эксперты ещё не оценивали критерии.</p>
          <div class="tourismTableWrap"><table class="tourismTable tourismWeightTable"><thead><tr><th>Блок</th><th>Значение опроса q</th><th>Вес блока</th><th>Вес одного критерия</th></tr></thead><tbody>${blocks.map(b => `<tr><td>${escapeHtml(b.id)} · ${escapeHtml(b.name)}</td><td>${fmt(b.survey_count,0)}</td><td>${pct(b.weight)}</td><td>${pct(b.weight/3)}</td></tr>`).join('')}</tbody></table></div>
          <p class="tourismSmallNote">Источник формулы и весов: листы «Итог» и «Критерии» файла расчётов. Сценарные баллы условны и предполагают реализацию мероприятий и обеспечение доступа.</p>
        </div>
      </details>
      <section class="tourismPanel">
        <div class="tourismSectionHeading"><div><h4>Изменение по критериям</h4><p>Сравнение исходного и проектного балла по шкале 0–2</p></div></div>
        <div class="tourismLegend"><span><i class="tourismSwatch current"></i>Сейчас</span><span><i class="tourismSwatch project"></i>Проект</span></div>
        <div class="tourismChartWrap"><svg class="tourismCriteriaChart" role="img" aria-label="Сравнительная диаграмма значений по 18 критериям" viewBox="0 0 920 ${criteria.length * 38 + 38}" preserveAspectRatio="xMinYMin meet">${criteriaChart(criteria)}</svg></div>
      </section>
      <details class="tourismPanel tourismCriteriaDetails">
        <summary>Все 18 критериев: веса, значения и основания</summary>
        <div class="tourismTableWrap"><table class="tourismTable tourismCriteriaTable"><thead><tr><th>Код</th><th>Критерий</th><th>Вес</th><th>Сейчас</th><th>Проект</th><th>Вклад в индекс, п.п.</th><th>Данные</th><th>Основание и правило оценки</th></tr></thead><tbody>${criteria.map(c => {
          const d = contribution(c);
          const dataStatus = `${c.now_known ? 'есть' : 'нет'} / ${c.scenario_known ? 'есть' : 'нет'}`;
          return `<tr><td><span class="tourismCode">${escapeHtml(c.id)}</span></td><td>${escapeHtml(c.name)}</td><td>${pct(c.weight)}</td><td>${c.now}</td><td>${c.scenario}</td><td class="${d > 0 ? 'positive' : d < 0 ? 'negative' : ''}">${signed(d)}</td><td><span class="tourismDataStatus ${c.now_known && c.scenario_known ? 'known' : 'unknown'}">${dataStatus}</span></td><td><details class="tourismEvidence"><summary>Подробнее</summary><div><b>Порог:</b> ${escapeHtml(c.rubric)}<br><b>Сейчас:</b> ${escapeHtml(c.now_evidence)}<br><b>Сценарий:</b> ${escapeHtml(c.scenario_evidence)}<br><b>Основание:</b> ${escapeHtml(c.quality)} · ${escapeHtml(c.method)}</div></details></td></tr>`;
        }).join('')}</tbody></table></div>
        <p class="tourismSmallNote">«Данные» показывают флаги текущей и проектной оценки соответственно. «Нет» означает, что основание не подтверждено; нулевой балл не следует трактовать как установленное отсутствие.</p>
      </details>
      <section class="tourismPanel">
        <div class="tourismSectionHeading"><div><h4>Какие решения меняют индекс</h4><p>Расчётный вклад критерия = его вес × изменение балла (0–2)</p></div></div>
        <div class="tourismImpactList">${criteria.filter(c => c.scenario !== c.now).map(c => {
          const d = contribution(c);
          const title = impactTitle(c.id);
          return `<article class="tourismImpact ${d < 0 ? 'tourismImpactDown' : ''}"><div class="tourismImpactValue">${signed(d)}<small>п.п.</small></div><div><h5>${escapeHtml(title)} <span>${escapeHtml(c.id)} · ${escapeHtml(c.name)}</span></h5><p>${escapeHtml(impactText(c))}</p></div></article>`;
        }).join('')}</div>
        <p class="tourismSmallNote">Отрицательный вклад шума отражает ухудшение модельного результата; это учтено в общей сумме. Вклады рассчитаны из тех же весов и значений, не являются отдельной оценкой эффекта проекта.</p>
      </section>
      <section class="tourismPanel tourismMapPanel">
        <div class="tourismSectionHeading"><div><h4>Актуальная маршрутная сеть</h4><p>3 водных маршрута · ${fmt(geometry.water_length_km,2)} км; ${geometry.trails_count} экотроп · ${fmt(geometry.trail_length_km,2)} км; ${geometry.piers_existing} существующих + ${geometry.piers_projected} проектных пирсов = ${geometry.piers_total}</p></div></div>
        <button type="button" class="themeAction" id="tourismRouteJump">Показать маршруты на общей карте ↑</button>
        <div class="tourismTableWrap"><table class="tourismTable"><thead><tr><th>Маршрут</th><th>Длина, км</th><th>Время при 4 км/ч, мин</th><th>Пирсы по маршруту</th></tr></thead><tbody>${routes.map(r => `<tr><td>${escapeHtml(r.name)}</td><td>${fmt(r.length_km,2)}</td><td>${fmt(r.water_minutes_4kmh,0)}</td><td>${escapeHtml(r.piers)}</td></tr>`).join('')}</tbody></table></div>
        <p class="tourismSmallNote">Длины рассчитаны по актуальной геометрии основной карты (EPSG:32635). Материковый участок М01 — ${fmt(geometry.M01_length_km,2)} км. Время без остановок и возврата; доступность и возможность причаливания не подтверждены.</p>
        <details class="tourismMethod"><summary>Архивная сравнительная оценка маршрутов от 27.11.2026</summary><p class="tourismSmallNote">Приоритет A установлен по геометрии и критериям архивной модели; рейтинг не пересчитан после уточнения трасс. Архивные длины здесь не являются текущей геометрией.</p><div class="tourismTableWrap"><table class="tourismTable tourismRouteTable"><thead><tr><th>Маршрут</th><th>Архивная длина, км</th><th>Максимальное плечо, км</th><th>Берег в пределах 300 м</th><th>Индекс аудитории</th><th>Равные веса</th><th>Удвоенные R1/R2</th></tr></thead><tbody>${ranking.map(r => `<tr class="${r.code === 'A' ? 'tourismRoutePriority' : ''}"><td>${escapeHtml(r.name)}${r.code === 'A' ? ' · приоритетный' : ''}</td><td>${fmt(r.length_km,2)}</td><td>${fmt(r.max_leg_km,2)}</td><td>${fmt(r.shore_pct,1)}%</td><td>${fmt(r.audience_index,1)}</td><td>${fmt(r.equal_index,1)}</td><td>${fmt(r.safety_index,1)}</td></tr>`).join('')}</tbody></table></div><p class="tourismSmallNote"><a href="./tourism/archive-2026-11-27/assessment.json" target="_blank" rel="noopener">Исходная расчетная таблица (архив)</a></p></details>
      </section>
      <section class="tourismPanel tourismConclusions"><div class="tourismSectionHeading"><div><h4>Выводы</h4></div></div><ul>
        <li>В проверенной редакции индекс растёт с ${fmt(index.current)} до ${fmt(index.scenario)} балла при полном выполнении проектных предпосылок.</li>
        <li>Наибольший положительный вклад связан с режимом тихого отдыха и маршрутной навигацией; шум в сценарном расчёте ухудшается и уменьшает общий прирост.</li>
        <li>В архивной оценке от 27.11.2026 маршрут A — приоритетный (${fmt(ranking[0].audience_index,1)} балла); после уточнения геометрии маршрутный рейтинг требует пересчета.</li>
        <li>Интервал неопределённости из-за пропусков включает нулевой или отрицательный прирост; результат следует считать предварительной сценарной оценкой до подтверждения неизвестных критериев и проверки экспертами.</li>
      </ul></section>
    `;
    drawCriteriaChart(root.querySelector('.tourismCriteriaChart'), criteria);
    root.querySelector('#tourismRouteJump').addEventListener('click',()=>{themeOptions.quiet.layer='routes';applyTheme('quiet');themeFit('quiet');document.getElementById('tm-quiet').closest('.themeMapSection').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});});
  }

  function criteriaChart(data) {
    return `<text x="320" y="18" class="chartScaleLabel">0</text><text x="520" y="18" class="chartScaleLabel">1</text><text x="720" y="18" class="chartScaleLabel">2 балла</text>${data.map((c,i) => {
      const y = 33 + i*38;
      const max = 400;
      const x = 320;
      const currentW = c.now/2*max, projectW = c.scenario/2*max;
      return `<g class="criteriaRow"><title>${escapeHtml(c.id)} · ${escapeHtml(c.name)}: ${c.now} → ${c.scenario}</title><text x="8" y="${y+15}" class="chartName">${escapeHtml(c.id)} · ${escapeHtml(c.name.length > 34 ? c.name.slice(0,32)+'…' : c.name)}</text><line x1="${x}" y1="${y+9}" x2="${x+max}" y2="${y+9}" class="chartTrack"/><line x1="${x}" y1="${y+21}" x2="${x+max}" y2="${y+21}" class="chartTrack"/><line x1="${x}" y1="${y+9}" x2="${x+currentW}" y2="${y+9}" class="chartCurrent"/><line x1="${x}" y1="${y+21}" x2="${x+projectW}" y2="${y+21}" class="chartProject"/><text x="${x+currentW+7}" y="${y+12}" class="chartValue">${c.now}</text><text x="${x+projectW+7}" y="${y+24}" class="chartValue">${c.scenario}</text></g>`;
    }).join('')}`;
  }
  function drawCriteriaChart(svg, data) {
    const width = Math.min(svg.parentElement.clientWidth || 900, 1000);
    svg.style.width = `${width}px`;
  }
  function impactTitle(id) {
    return ({A1:'Новые выходы к воде',B1:'Акустические условия',B3:'Правила тихого отдыха',C2:'Навигация',C3:'Варианты отдыха',D1:'Оборудование у воды'})[id] || 'Изменение критерия';
  }
  function impactText(c) {
    return ({
      A1:'Актуальная схема включает 10 проектируемых пирсов и 2 существующих. Балл зависит от подтверждения не менее 3 общедоступных оборудованных выходов; пирсы не приравниваются к выходам автоматически.',
      B1:'В исходной модели максимум сетки 43,49 дБА, в сценарии 46,17 дБА; оценка снижается с 1 до 0. Это модель, не натурное измерение.',
      B3:'Предложены правила немоторных экскурсий, тихих остановок, отказа от усиленной музыки и выноса мусора; вклад условен при их утверждении.',
      C2:'Единая навигация для маршрутов A/B/C и экотроп: обозначение входов, развилок и остановок.',
      C3:'К двум документированным видам отдыха добавляются SUP, пешие экотропы и исторические экскурсии; сценарное значение зависит от реализации.',
      D1:'Предусмотрены оборудованные зоны выхода и посадки к воде. Спасательный пост в исходном проекте не задан, поэтому критерий оценивается только в 1 балл.'
    })[c.id] || c.scenario_evidence;
  }

})();
