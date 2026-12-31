;(() => {
  let pending;
  window.castLookup = async raw => {
    pending ??= guide7.json(new URL('search.json',location.href)).then(records => {
      if (!records.length) throw Error('Missing guide index');
      return new Fuse(records, {
        keys: [{name:'title',weight:20},{name:'section',weight:20},{name:'text',weight:10}],
        ignoreLocation:true, threshold:0.1
      });
    }).catch(error => { pending = undefined; throw error; });
    const [index, term] = await Promise.all([pending,guide7.resolveTerm(raw)]);
    const rows = index.search(term,{limit:24}).map(result => result.item);
    return guide7.prioritizeProfiles(rows,term);
  };
})();
