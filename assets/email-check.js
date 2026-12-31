// Ten a Day cold email checker. Runs in your browser. Nothing you paste leaves the page.
function checkEmail(subject, body) {
  const S = (subject || '').trim(), raw = (body || '').replace(/\r/g, '').trim();
  // Address, opt-out and signature lines do not count as part of the message.
  const optRx = /(won.t (write|email|contact)|unsubscribe|opt[- ]?out|reply\s+["'“”]?(no|stop)|not relevant\?|(isn.t|not) relevant)/i;
  const addrRx = /\b\d{1,6}\s+(?:[A-Z][\w.'-]*\s+){1,4}(Street|St|Avenue|Ave|Road|Rd|Blvd|Boulevard|Lane|Ln|Drive|Dr|Way|Court|Ct|Place|Square)\b|\bP\.?O\.?\s?Box\b|\b[A-Z]{2}\s?\d{5}\b|\b[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}\b/;
  const lines = raw.split('\n').map((l) => l.trim());
  const msg = lines.map((l) => (l.length < 90 && addrRx.test(l) ? '' : l.split(/(?<=[.!?"”])\s+/).filter((x) => !optRx.test(x)).join(' '))).filter(Boolean);
  const text = msg.join(' ');
  const greet = /^(hi|hey|hello|dear|good (morning|afternoon))\b[^,!.\n]{0,40}[,!.]?\s*/i;
  const main = msg.map((l, i) => (i === 0 ? l.replace(greet, '') : l)).join(' ').trim();
  const words = main ? main.split(/\s+/).length : 0;
  const sentences = main.split(/(?<=[.!?])\s+/).filter(Boolean);
  const first = sentences.slice(0, 2).join(' ');
  const out = [];
  const add = (id, name, points, max, good, fix) => out.push({ id, name, points, max, text: points === max ? good : fix });

  const stock = [/hope (this|you|all)[^.]{0,40}(well|finds)/i, /my name is/i, /i came across/i, /i was (browsing|looking at|on) your/i, /(love|loved|impressed by) your (website|site|work|company|brand)/i, /reaching out/i, /touch(ing)? base/i, /just (following|bumping|checking)/i, /quick (question|call|chat)\b/i, /i(?:'|’)?d love to/i, /pick your brain/i, /to whom it may concern/i, /dear (sir|madam)/i, /we are a (leading|full)/i, /we (help|work with) (companies|businesses|brands|teams|agencies) like yours/i, /(companies|businesses|brands|practices|teams|agencies) like yours/i, /we specialis?z?e in/i, /proven (system|process|track)/i, /qualified (leads|appointments)/i, /open to a (quick|brief|short)/i, /growing fast/i, /busy (person|schedule)/i].filter((r) => r.test(raw)).map((r) => raw.match(r)[0]);
  const merge = raw.match(/\{\{?[^}]+\}\}?|\[(first ?name|name|company)[^\]]*\]|<(first ?name|company)>/i);
  const names = (first.match(/(?<=[a-z,;]\s)[A-Z][a-zA-Z]+/g) || []).length, nums = (first.match(/\d+|\b(two|three|four|five|six|seven|eight|nine|ten)\b/gi) || []).length, quoted = /["“”]/.test(first);
  const about = /\byour?\b/i.test(first), thing = /\byour\s+(?:\w+\s+){0,3}(page|site|form|review|reviews|post|job|ad|listing|menu|booking|blog|podcast|office|team|case stud|portfolio|store|shop|newsletter|pricing|hiring|clinic|studio)/i.test(first);
  const detail = Math.min(names, 2) + (nums ? 1 : 0) + (quoted ? 1 : 0) + (thing ? 2 : 0);
  if (merge) add('specific', 'Written for one person', 0, 25, '', `"${merge[0]}" is still in the email. That is how people know it went to a list.`);
  else add('specific', 'Written for one person', about && detail >= 2 ? 25 : about && detail === 1 ? 14 : 4, 25, 'The opening mentions something about them that would not fit the next company on your list.', 'The first two sentences could go to anyone. Open with one thing you saw: a line on their site, a review, a job they are hiring for, a page that does not work.');
  add('stock', 'No stock phrases', stock.length === 0 ? 15 : stock.length === 1 ? 7 : 0, 15, 'No phrases that people recognise from every other cold email.', `People have read this a hundred times: "${stock.slice(0, 3).join('", "')}". Cut ${stock.length > 1 ? 'them' : 'it'}.`);
  add('length', 'Short enough to read on a phone', words >= 30 && words <= 100 ? 10 : words <= 140 && words >= 15 ? 5 : 0, 10, `${words} words. Good.`, words > 100 ? `${words} words. Get it under 100. Cut the part about you first.` : `Only ${words} words. Say what you noticed, why it matters and what you did for someone similar.`);
  const qs = (main.match(/\?/g) || []).length, big = main.match(/\b(\d{2}[- ]?min\w*|calendar|calendly|schedule|book (a|some) (call|time|meeting|demo)|hop on|jump on|demo|zoom|discovery call|meeting)\b/i);
  add('ask', 'One small question at the end', big ? (qs ? 5 : 2) : qs === 1 ? 15 : qs === 2 ? 9 : qs ? 5 : 0, 15, 'One question they can answer in a word.', big ? `"${big[0]}" is a lot to ask a stranger. Try "Worth a look?" or "Should I send it?"` : qs ? `${qs} questions. Keep the smallest one.` : 'There is no question, so there is nothing to answer. End with one like "Worth a look?"');
  const links = (raw.match(/https?:\/\/|www\.|\b[a-z0-9-]+\.(com|io|co|net|org)\/\S+/gi) || []).length;
  add('links', 'No links', links ? 0 : 10, 10, 'No links. Fewer reasons for a spam filter to stop it.', `${links} link${links > 1 ? 's' : ''}. Leave links out of a first email and offer to send it instead.`);
  const me = (main.match(/\b(i|i'm|i've|we|we're|we've|our|my|us)\b/gi) || []).length, you = (main.match(/\b(you|your|you're|yours)\b/gi) || []).length;
  add('you', 'More about them than you', you >= me ? 10 : you * 2 >= me ? 5 : 0, 10, `"You" ${you} times, "I/we" ${me} times.`, `"I/we" ${me} times, "you" ${you} times. Turn it round.`);
  const hype = raw.match(/\b(guarantee\w*|10x|skyrocket|revolutioni[sz]e|game[- ]chang\w+|cutting[- ]edge|world[- ]class|best[- ]in[- ]class|synerg\w+|leverage|boost your|double your|triple your|explode|limited time|act now|risk[- ]free|free trial)\b/i), bangs = (raw.match(/!/g) || []).length;
  add('hype', 'No hype', hype || bangs > 1 ? 0 : bangs ? 3 : 5, 5, 'Sounds like a person.', hype ? `"${hype[0]}" sounds like an advert.` : 'Drop the exclamation marks.');
  const sw = S ? S.split(/\s+/).length : 0, bad = /^(re|fwd?):/i.test(S) ? 'A fake "Re:" gets one open and no trust.' : /!|\p{Extended_Pictographic}/u.test(S) ? 'No exclamation marks or emoji in the subject.' : S.length > 5 && S === S.toUpperCase() ? 'All capitals reads as shouting.' : !S ? 'No subject yet. Use two to four plain words about their thing, like "booking at northside".' : sw > 6 ? `${sw} words. Two to four plain words about their thing work better.` : '';
  add('subject', 'Plain subject line', bad ? 0 : 5, 5, 'Plain and short.', bad);
  const opt = optRx.test(raw), addr = addrRx.test(raw);
  add('legal', 'Opt-out and postal address', (opt ? 3 : 0) + (addr ? 2 : 0), 5, 'Both are there.', opt ? 'Add your business postal address. US law asks for it in commercial email.' : addr ? 'Add a way out, like: Not relevant? Reply "no" and I won\'t write again.' : 'Add your postal address and a way out, like: Not relevant? Reply "no" and I won\'t write again. US law asks for both.');
  // A leftover merge tag or a pile of stock phrases sinks an email whatever else is right.
  const score = Math.min(out.reduce((a, c) => a + c.points, 0), merge ? 35 : stock.length > 2 ? 45 : stock.length > 1 ? 60 : 100);
  return { score, checks: out.sort((a, b) => (b.max - b.points) - (a.max - a.points)), words };
}
if (typeof module !== 'undefined') module.exports = { checkEmail };
