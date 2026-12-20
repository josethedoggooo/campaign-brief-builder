// The questions, the checks and the exports. No DOM here, so it can be tested in Node.
(function (root) {
  const text = (id, label, help, ask, type = 'text') => ({ id, label, help, ask, type });
  const SECTIONS = [
    { title: 'You', fields: [
      text('company', 'Company or brand', '', 'Which company or brand is this for?'),
      text('campaign', 'Campaign name', 'A working title is fine.', ''),
      text('website', 'Website', '', '', 'url'),
      text('contact', 'Main contact', 'Name and email of the person the agency should talk to.', 'Who is our day-to-day contact?'),
      text('product', 'What are you promoting?', 'The product or service, in plain words. Include the price if it matters.', 'What exactly are we promoting?', 'area'),
    ] },
    { title: 'The goal', fields: [
      { id: 'goal', label: 'What should this campaign mainly do?', help: 'Pick one. A campaign with three main goals has none.', ask: 'What is the one main goal?', type: 'select',
        options: ['Make more people aware of us', 'Get leads or inquiries', 'Sell online', 'Bring people to a store or event', 'Launch something new', 'Win back past customers'] },
      text('why', 'Why now?', 'What changed, or what is the problem? This tells the agency what they are really solving.', 'What is the business problem behind this?', 'area'),
      text('success', 'How will you know it worked?', 'Give a number and a date. Example: 60 demo bookings by 30 June.', 'What number would make this a success?'),
    ] },
    { title: 'The people', fields: [
      text('audience', 'Who do you want to reach?', 'Describe a real customer: what they do, what they need, what stops them buying.', 'Who are we talking to?', 'area'),
      text('markets', 'Where are they?', 'Countries, cities or regions, and languages.', 'Which places and languages?'),
      text('think', 'What do they think of you today?', '"They have never heard of us" is a useful answer.', '', 'area'),
      text('competitors', 'Who else could they choose?', 'Competitors, or doing nothing.', 'Who are we up against?'),
    ] },
    { title: 'The message', fields: [
      text('message', 'If they remember one thing, what is it?', 'One sentence.', 'What is the single message?'),
      text('proof', 'Why should they believe it?', 'Facts you can back up: results, reviews, awards, guarantees.', 'What proof can we use?', 'area'),
      text('action', 'What should they do next?', 'Example: book a call, visit a page, use a code.', 'What is the call to action?'),
      text('tone', 'How should it sound and feel?', 'Three words, or links to work you like and dislike.', ''),
      text('rules', 'Anything we must include or avoid?', 'Logos, legal lines, claims you cannot make, topics to stay away from.', 'Are there legal or brand rules?', 'area'),
    ] },
    { title: 'The work', fields: [
      { id: 'channels', label: 'Where do you expect it to run?', help: 'Choose any, or leave it to the agency.', ask: '', type: 'checks',
        options: ['Meta', 'Google Search', 'YouTube', 'TikTok', 'LinkedIn', 'Email', 'Influencers', 'Outdoor', 'TV or radio', 'Agency to recommend'] },
      text('deliverables', 'What do you need made?', 'Example: 3 videos, 6 static ads, 1 landing page. Say "please recommend" if unsure.', 'What do you need us to make?', 'area'),
      text('assets', 'What do you already have?', 'Photos, footage, brand guide, past results, customer lists.', 'What can you give us to start with?', 'area'),
    ] },
    { title: 'Money, dates and decisions', fields: [
      { id: 'currency', label: 'Currency', help: 'Three-letter code.', ask: '', type: 'select', options: ['USD', 'AUD', 'PHP', 'EUR', 'GBP', 'CAD', 'NZD', 'SGD', 'INR', 'JPY'] },
      text('budget', 'Total budget', 'A rough figure gets you a realistic plan. Leaving it blank gets you a guess.', 'What is the budget?', 'number'),
      { id: 'covers', label: 'What does the budget cover?', help: '', ask: 'Does the budget include ad spend, production and fees?', type: 'checks', options: ['Ad spend', 'Production', 'Agency fees', 'Taxes'] },
      text('launch', 'Launch date', '', 'When does it need to launch?', 'date'),
      text('end', 'End date', '', '', 'date'),
      text('approver', 'Who gives the final yes?', 'Name everyone who can say no, and how long approval takes.', 'Who signs off, and how long does it take?'),
    ] },
  ];
  const FIELDS = SECTIONS.flatMap(s => s.fields);
  const has = v => Array.isArray(v) ? v.length > 0 : String(v ?? '').trim() !== '';
  const DAY = 864e5;

  // Files come from other people: keep known questions only, with the right type and a sane length.
  function clean(file) {
    if (!file || file.kind !== 'campaign-brief' || !file.data || typeof file.data !== 'object') throw new Error('This is not a campaign brief file.');
    const out = {};
    for (const f of FIELDS) {
      const v = file.data[f.id];
      if (f.type === 'checks') out[f.id] = Array.isArray(v) ? f.options.filter(o => v.includes(o)) : [];
      else if (typeof v !== 'string') out[f.id] = '';
      else if (f.type === 'select') out[f.id] = f.options.includes(v) ? v : '';
      else if (f.type === 'date') out[f.id] = /^\d{4}-\d\d-\d\d$/.test(v) && !isNaN(Date.parse(v)) ? v : '';
      else if (f.type === 'number') out[f.id] = v.trim() && Number(v) >= 0 && isFinite(v) ? v : '';
      else out[f.id] = v.slice(0, 5000);
    }
    return out;
  }

  // What an agency would have to come back and ask. `today` is YYYY-MM-DD.
  function gaps(d, today) {
    const out = FIELDS.filter(f => f.ask && !has(d[f.id])).map(f => ({ id: f.id, text: f.ask }));
    if (has(d.success) && !/\d/.test(d.success)) out.push({ id: 'success', text: 'Can you put a number on success?' });
    if (has(d.budget) && Number(d.budget) <= 0) out.push({ id: 'budget', text: 'The budget is zero. What can you spend?' });
    if (d.launch && d.end && d.end < d.launch) out.push({ id: 'end', text: 'The end date is before the launch date. Which is right?' });
    if (d.launch) {
      const days = (Date.parse(d.launch) - Date.parse(today)) / DAY;
      if (days < 0) out.push({ id: 'launch', text: 'The launch date has passed. What is the new one?' });
      else if (days < 14) out.push({ id: 'launch', text: 'Launch is under two weeks away. Can it move, or should the work be smaller?' });
    }
    return out;
  }

  function show(f, d) {
    const v = d[f.id];
    if (!has(v)) return '';
    if (f.type === 'checks') return v.join(', ');
    if (f.id === 'budget') return `${d.currency || ''} ${Number(v).toLocaleString('en-US')}`.trim();
    if (f.type === 'date') return new Date(v).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
    return v.trim();
  }

  // [{title, rows: [[label, value]]}], answered questions only.
  const sections = d => SECTIONS.map(s => ({ title: s.title, rows: s.fields.filter(f => f.id !== 'currency').map(f => [f.label, show(f, d)]).filter(r => r[1]) })).filter(s => s.rows.length);
  const title = d => [d.company, d.campaign].filter(has).map(s => s.trim()).join(': ') || 'Campaign brief';

  function toMarkdown(d, today) {
    const open = gaps(d, today);
    return [`# ${title(d)}`, ...sections(d).flatMap(s => [`## ${s.title}`, ...s.rows.map(([l, v]) => `**${l}**\n\n${v}`)]),
      ...(open.length ? ['## Still to answer', open.map(g => `- ${g.text}`).join('\n')] : [])].join('\n\n') + '\n';
  }

  const EXAMPLE = {
    company: 'Northside Coffee (example)', campaign: 'Office subscriptions', website: 'https://example.com', contact: 'Sam Lee, sam@example.com',
    product: 'Weekly delivery of fresh beans to offices, from $45 a week.', goal: 'Get leads or inquiries',
    why: 'Café sales are flat. Offices that try us tend to stay, but few know we deliver.', success: '60 trial sign-ups in 8 weeks',
    audience: 'Office managers at companies of 20 to 150 people. They want good coffee without another supplier to chase.', markets: 'Melbourne, English',
    think: 'They know the café, not the delivery service.', competitors: 'Supermarket beans, pod machines, other roasters', message: 'Café coffee at your office, with nothing to manage.',
    proof: '', action: 'Book a free tasting', tone: 'Warm, dry, unfussy', rules: 'No health claims.', channels: ['Meta', 'Google Search', 'LinkedIn'],
    deliverables: '2 short videos, 4 static ads, 1 landing page', assets: 'Photo library, logo files, customer email list', currency: 'AUD', budget: '18000',
    covers: ['Ad spend', 'Production'], launch: '', end: '', approver: '',
  };

  const api = { SECTIONS, FIELDS, EXAMPLE, clean, gaps, sections, title, toMarkdown };
  if (typeof module !== 'undefined') module.exports = api; else root.Brief = api;
})(this);
