const $ = id => document.getElementById(id);
const ids = ['a','b'];
const versions = [0,0];
let captures, report;
function demo() {
  captures = ids.map((id,k) => {
    versions[k]++;
    return {
      name: 'Synthetic demo ' + id.toUpperCase(),
      values: Array.from({length:900}, (_,i) => {
        const wave = Math.sin(i*.039)+.6*Math.cos(i*.12);
        const noise = Math.abs(Math.sin(i*345.763+k)*Math.cos(i*13.7));
        const spike = (i+17) % (k ? 193 : 113);
        return +(10.5+(k ? 0 : 3)+wave*1.6+noise*3+
          (spike<5 ? (k ? 13 : 24)*Math.exp(-spike*.6) : 0)).toFixed(3);
      })
    };
  });
  $('error').textContent = '';
  render();
}
ids.forEach((id,k) => {
  $(id).nextElementSibling.onchange = async event => {
    const file = event.target.files[0];
    if (!file) return;
    event.target.value = '';
    const version = ++versions[k];
    try {
      if (file.size > 8388608) throw Error('Maximum file size is 8 MiB.');
      const values = FrameLens.parse(await file.text());
      if (version !== versions[k]) return;
      captures[k] = {name:file.name, values};
      $('error').textContent = '';
      render();
    } catch (e) {
      if (version === versions[k]) $('error').textContent = id.toUpperCase() + ' unchanged. ' + e.message;
    }
  };
});
function render() {
  const target = parseInt($('target').value,10);
  const stats = captures.map(({name,values},i) => {
    $(ids[i]).textContent = name;
    return {name,...FrameLens.summarize(values,target)};
  });
  report = {targetFPS:target, A:stats[0], B:stats[1]};
  $('metrics').innerHTML = [
    ['Average FPS','fps'],['P99 time · ms','p99'],['Worst frame · ms','worst'],['Over budget · %','missPercent']
  ].map(([label,key]) => '<div class="card">'+label+'<div>'+
    stats.map(s => '<b>'+s[key].toFixed(1)+'</b>').join('')+'</div></div>').join('');
  $('budget').textContent = '┄ Budget '+(1000/target).toFixed(2)+' ms';
  $('counts').textContent = stats.map((s,i) => ids[i].toUpperCase()+' '+s.frames+' frames').join('  /  ');
  draw();
}
function draw() {
  const canvas = document.querySelector('canvas');
  const w = canvas.clientWidth, h = canvas.clientHeight, scale = devicePixelRatio;
  canvas.width = w*scale;
  canvas.height = h*scale;
  const ctx = canvas.getContext('2d');
  ctx.scale(scale,scale);
  const left = 46, width = Math.max(1,w-left-14), budget = 1000/report.targetFPS;
  const max = Math.ceil(Math.max(report.A.worst,report.B.worst,budget)/5)*5;
  const y = ms => 10+(h-38)*(1-ms/max);
  ctx.font = '12px Consolas, monospace';
  ctx.fillStyle = '#a7b0be';
  for(let i=0;i<=5;i++){
    const row = y(i*max/5);
    ctx.fillText(String(i*max/5),1,row+4);
    ctx.fillRect(left,row,width,.18);
    ctx.fillText(i*20+'%',left+i*width/5-12,h-4);
  }
  ctx.strokeStyle = '#b7bdc8';
  ctx.setLineDash([6,5]);
  ctx.beginPath();
  ctx.moveTo(left,y(budget));
  ctx.lineTo(left+width,y(budget));
  ctx.stroke();
  ctx.setLineDash([]);
  captures.forEach(({values},k) => {
    const bins = FrameLens.peaks(values,width);
    const color = k ? '#77caff' : '#bdfa72';
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    if (bins.length === 1) ctx.moveTo(left,y(bins[0]));
    bins.forEach((v,i) => ctx.lineTo(left+width*(bins.length===1 ? 1 : i/(bins.length-1)),y(v)));
    ctx.stroke();
    ctx.lineTo(left+width,y(0));
    ctx.lineTo(left,y(0));
    const fill = ctx.createLinearGradient(0,0,0,h);
    fill.addColorStop(0,color+'55');
    fill.addColorStop(1,color+'00');
    ctx.fillStyle = fill;
    ctx.fill();
  });
}
$('reset').onclick = demo;
$('target').onchange = render;
$('save').onclick = () => {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));
  link.download = 'framelens.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href),10000);
};
window.onresize = draw;
demo();
