// Keep guide results local to this edition. World and character text is already in DATA.
FOLIO.guide = async () => {
  const response = await fetch('./search.json', {signal: AbortSignal.timeout(10000)})
  if (!response.ok) throw new Error('Guide index HTTP ' + response.status)
  const rows = await response.json()
  return rows.filter(row => !row.href.startsWith('profiles.html') && !row.href.startsWith('world.html'))
}
