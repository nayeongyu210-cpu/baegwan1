// Canonical regional keys explicitly confirmed for each photo set.
// Never infer a location from the page being rendered or from an image.
// A new-town overview and its individual dong must each be assigned explicitly.
const scopeByImage = Object.freeze({});

function filterRegionalCases(html, key, scopes = scopeByImage) {
  const section = /<section id="cases"(?=[\s>])[\s\S]*?<\/section>/;
  const match = html.match(section);
  if (!match) return html;
  const cards = [...match[0].matchAll(/<article class="case surface">[\s\S]*?<\/article>/g)].map(v => v[0]);
  const matching = cards.filter(card => {
    const images = [...card.matchAll(/<img\b[^>]*src="([^"]+)"/g)].map(v => v[1]);
    return images.length > 0 && images.every(src => Array.isArray(scopes[src]) && scopes[src].includes(key));
  });
  if (!matching.length) {
    return html.replace(section, '').replaceAll('href="#cases"', 'href="/workcases"');
  }
  const filtered = match[0].replace(/(<div class="cases-rail" id="casesRail">)[\s\S]*?(<\/div><\/div><\/section>)/,
    (_, start, end) => start + matching.join('') + end);
  return html.replace(section, () => filtered);
}

module.exports = { scopeByImage, filterRegionalCases };
