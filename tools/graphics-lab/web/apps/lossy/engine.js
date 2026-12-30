// All classes use the same coefficient order, so no per-letter indices are needed.
function packModel({width, height, rank: fullRank, classes}, compression=0) {
  const fullSize=width*height/4, keep=1-compression/100;
  const rank=Math.round(fullRank*keep**1.5);
  // Give the low-detail end more slider travel. Keep at least twelve terms.
  const count=Math.round(12+100*keep+(fullSize-112)*keep*keep);
  const frequency=i=>((i%(width/2))/width)**2+(Math.floor(i/(width/2))/height)**2;
  const indices=Array.from({length:fullSize},(_,i)=>i)
    .sort((a,b)=>frequency(a)-frequency(b)).slice(0,count).sort((a,b)=>a-b);
  const header=4*(2*rank+1), sourceHeader=4*(2*fullRank+1);
  const records=new Map();
  for(const [key,encoded] of Object.entries(classes)) {
    const raw=atob(encoded);
    const bytes=new Int8Array(header+(rank+1)*count);
    // Float32 scales (mean and axes) followed by retained Float32 variances.
    for(let i=0;i<4*(rank+1);i++) bytes[i]=raw.charCodeAt(i);
    for(let i=0;i<4*rank;i++) bytes[4*(rank+1)+i]=raw.charCodeAt(4*(fullRank+1)+i);
    for(let row=0;row<=rank;row++) {
      const start=sourceHeader+row*fullSize;
      for(let j=0;j<count;j++) bytes[header+row*count+j]=raw.charCodeAt(start+indices[j]);
    }
    records.set(key,bytes);
  }
  return {rank,indices,records};
}

// Linear Gaussian flow in the low-frequency subspace of a 24 x 32 ink field.
function createEngine(source,compression=0) {
  const {width: W, height: H}=source;
  const {rank,indices,records}=packModel(source,compression);
  const N=indices.length, fullSize=W*H/4, steps = 24, floor = 0.16 ** 2;
  const bytesPerCharacter=records.values().next().value.byteLength;
  const vec = n => new Float32Array(n);
  const dot = (a,b) => {
    let v = 0;
    for (let i=0;i<N;i++) v += a[i]*b[i];
    return v;
  };
  function add(x,a,v) {
    for(let i=0;i<N;i++) x[i] += a*v[i];
  }

  const models = new Map(Array.from(records,([key, bytes]) => {
    const header = new DataView(bytes.buffer);
    const read = i => header.getFloat32(i*4,true);
    const rows = Array.from({length:rank+1}, (_,i) => {
      const offset = (2*rank+1)*4 + i*N;
      return Float32Array.from(bytes.subarray(offset,offset+N), x => x*read(i));
    });
    const mu = rows.shift();
    // Restore orthogonality after 8-bit quantization.
    const eig = rows.map((v,j) => {
      for (let k=0;k<j;k++) add(v,-dot(v,rows[k]),rows[k]);
      const len = Math.sqrt(dot(v,v));
      if(len<1e-8) {v.fill(0);return 0}
      for(let i=0;i<N;i++) v[i] /= len;
      // Discarding frequencies also removes some variation along this axis.
      return Math.max(0,read(rank+1+j)-floor)*(N===fullSize?1:len*len);
    });
    return [key,{key,mu,rows,eig}];
  }));

  function random(seed) {
    return () => {
      seed = seed + 0x6d2b79f5 | 0;
      let v = Math.imul(seed ^ seed >>> 15,1|seed);
      v ^= v + Math.imul(v ^ v >>> 7,61|v);
      return ((v ^ v >>> 14) >>> 0) / 4294967296;
    };
  }
  function noise(key,index,seed) {
    const next = random(seed ^ Math.imul(index+1,0x93f1a61d) ^ Math.imul(key.charCodeAt(0),0x637dc5cb));
    // Keep the random draw for each retained frequency stable while dragging.
    const all=Float32Array.from({length:fullSize}, () =>
      Math.sqrt(-2*Math.log(1-next()))*Math.cos(2*Math.PI*next()));
    return N===fullSize?all:Float32Array.from(indices,i=>all[i]);
  }
  // Use one independent draw per occurrence. Changing the maximum keeps the
  // same quantile, so moving the slider right can only stop a glyph earlier.
  function stopStep(key,index,seed,maximum) {
    const u=random(seed ^ 0x7d8b319a ^ Math.imul(index+1,0x93f1a61d) ^
                   Math.imul(key.charCodeAt(0),0x637dc5cb))();
    return steps-Math.floor(u*(maximum+1));
  }

  // At time t, x = t * handwriting + (1-t) * white noise.
  const base = t => (1-t)**2 + t*t*floor;
  function classify(x,t) {
    const b = base(t), d = vec(N), scores = [];
    for (const model of models.values()) {
      for(let i=0;i<N;i++) d[i]=x[i]-t*model.mu[i];
      let cost = dot(d,d)/b;
      for(let j=0;j<rank;j++){
        const s = t*t*model.eig[j]/b;
        cost += Math.log1p(s) - dot(d,model.rows[j])**2 / b * s/(1+s);
      }
      scores.push({model,logp:-.5*cost});
    }
    scores.sort((a,b)=>b.logp-a.logp);
    let sum=0;
    for (const r of scores) sum += r.p = Math.exp(r.logp-scores[0].logp);
    for (const r of scores) r.p /= sum;
    return scores;
  }
  // Score of one Gaussian. The common -x/base term cancels in the posterior.
  function score(out,x,t,{mu,rows,eig},weight) {
    const b=base(t);
    add(out,weight*t/b,mu);
    for(let j=0;j<rank;j++) {
      const s=t*t*eig[j]/b, u=rows[j];
      add(out,weight*s/(b*(1+s))*(dot(x,u)-t*dot(mu,u)),u);
    }
  }
  function guide(x,t,target) {
    const scores=classify(x,t);
    const grad=vec(N);
    score(grad,x,t,target,1);
    for(const {model,p} of scores) if(p>1e-6) score(grad,x,t,model,-p);
    // A small gradient ascent step on log P(target | x_t).
    add(x,.085*(1-t),grad);
  }
  function advance(x,t,next,model) {
    const {mu,rows,eig}=model;
    const a=base(t), b=base(next), scale=Math.sqrt(b/a);
    const y=vec(N);
    for(let i=0;i<N;i++) y[i] = scale*(x[i]-t*mu[i])+next*mu[i];
    for(let j=0;j<rank;j++){
      const u=rows[j], e=eig[j];
      const factor=Math.sqrt((b+next*next*e)/(a+t*t*e));
      add(y,(factor-scale)*(dot(x,u)-t*dot(mu,u)),u);
    }
    return y;
  }
  const basis = n => Array.from({length:n},(_,i) =>
    Float32Array.from({length:n/2},(_,k)=>Math.cos(Math.PI*k*(i+.5)/n)*Math.sqrt((k?2:1)/n)));
  const bx=basis(W), by=basis(H);
  function raster(x) {
    const temp=vec(fullSize*2), out=vec(W*H);
    const spectrum=N===fullSize?x:vec(fullSize);
    if(N!==fullSize) for(let i=0;i<N;i++) spectrum[indices[i]]=x[i];
    for(let y=0;y<H/2;y++) for(let i=0;i<W;i++){
      let v=0;
      for(let k=0;k<W/2;k++) v+=bx[i][k]*spectrum[y*W/2+k];
      temp[y*W+i]=v;
    }
    for(let y=0;y<H;y++) for(let i=0;i<W;i++){
      let v=0;
      for(let k=0;k<H/2;k++) v+=by[y][k]*temp[k*W+i];
      out[y*W+i]=v;
    }
    return out;
  }
  function generate(key,index,seed) {
    const target=models.get(key);
    if(!target) throw new RangeError('Unsupported glyph '+key);
    let x=noise(key,index,seed);
    const frames=[x];
    frames.mean=target.mu;
    for(let i=0;i<steps;i++){
      const t=i/steps;
      if ([2,4,6,8,11].includes(i)) guide(x,t,target);
      x=advance(x,t,(i+1)/steps,target);
      frames.push(x);
    }
    return frames;
  }
  return {W,H,steps,compression,bytesPerCharacter,frequencies:N,rank,
    random,raster,generate,stopStep,has:key=>models.has(key),
    guesses:(x,step)=>classify(x,step/steps).slice(0,3).map(r=>({key:r.model.key,p:r.p}))};
}
