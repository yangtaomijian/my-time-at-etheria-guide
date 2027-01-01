// Keep links from earlier guide versions and saved bookmarks working.
FOLIO.legacy = hash => {
  const [key, peer, index = '0'] = hash.split('-')
  if (key === 'compare') return FOLIO.topics['compare-' + (peer || 'family') + '-' + index] || 'drey'
  const row = DATA[key]?.find(item => item.other && item.other === peer)
  return row ? key + '/r' + row.id + '/' + peer : hash
}
