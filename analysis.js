const FrameLens = (() => {
  function parse(text) {
    const lines = text.trim().split(/\r?\n/);
    const header = lines.shift().split(',').map(s => s.trim().toLowerCase());
    const keys = ['frametime_ms', 'msbetweenpresents'];
    const index = header.findIndex(s => keys.includes(s));
    if (index < 0 || header.filter(s => keys.includes(s)).length !== 1)
      throw Error('Expected one frametime_ms or MsBetweenPresents column.');
    if (!lines.length || lines.length > 200000)
      throw Error('Use 1 to 200,000 frames per capture.');
    return lines.map((line, i) => {
      const row = line.split(',');
      const value = row[index]?.trim() || '';
      if (line.includes('"') || row.length !== header.length ||
          !/^\d+(\.\d+)?$/.test(value) || +value < .001 || +value > 60000)
        throw Error('Invalid row at line ' + (i+2) + '. Use plain CSV and positive milliseconds.');
      return +value;
    });
  }

  function summarize(values, target) {
    const sorted = [...values].sort((a,b) => a-b);
    const total = values.reduce((a,b) => a+b, 0);
    const misses = values.filter(v => v > 1000/target).length;
    return {
      frames: values.length,
      seconds: total/1000,
      fps: values.length*1000/total,
      p99: sorted[Math.ceil(.99*values.length)-1],
      worst: sorted.at(-1),
      misses,
      missPercent: misses*100/values.length
    };
  }

  // Peak per horizontal bin keeps isolated spikes visible on narrow charts.
  function peaks(values, width) {
    const bins = Array(Math.min(width, values.length)).fill(0);
    values.forEach((v,i) => {
      const slot = Math.floor(i*bins.length/values.length);
      bins[slot] = Math.max(v,bins[slot]);
    });
    return bins;
  }
  return {parse, summarize, peaks};
})();
if (typeof module !== 'undefined') module.exports = FrameLens;
