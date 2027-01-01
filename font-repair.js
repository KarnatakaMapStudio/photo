/* Local, conservative fallback for older TrueType fonts rejected by a browser.
 * Keep glyph IDs, geometry, Unicode/legacy cmap, metrics and licensing data.
 * Repack only after the original failed; second pass removes obsolete hints.
 */
function repairTrueType(bytes,stripHints=false){
 let b=bytes instanceof Uint8Array?bytes:new Uint8Array(bytes);
 const rd=a=>new DataView(a.buffer,a.byteOffset,a.byteLength),v=rd(b),tag=(a,o)=>String.fromCharCode(...a.subarray(o,o+4));
 if(b.length<12||![0x10000,0x74727565].includes(v.getUint32(0)))throw Error('Not a repairable TrueType font');
 const count=v.getUint16(4),tables=new Map();
 if(!count||count>256||12+count*16>b.length)throw Error('Invalid font table directory');
 for(let i=0;i<count;i++){const o=12+i*16,n=tag(b,o),at=v.getUint32(o+8),len=v.getUint32(o+12);if(at>b.length||len>b.length-at||tables.has(n))throw Error('Damaged font table');tables.set(n,b.slice(at,at+len))}
 const essential=['head','hhea','hmtx','maxp','cmap','name','OS/2','glyf','loca','post'];
 if(essential.some(k=>!tables.has(k)))throw Error('Missing required TrueType tables');
 for(let k of ['DSIG','hdmx','LTSH','VDMX','PCLT'])tables.delete(k);
 const head=tables.get('head'),hv=rd(head),maxp=tables.get('maxp'),mv=rd(maxp);
 if(head.length<54||maxp.length<6||hv.getUint32(12)!==0x5f0f3cf5)throw Error('Invalid font metrics');
 if(stripHints){
  // Never modify variable fonts; their glyph variation data references original points.
  if(tables.has('fvar')||tables.has('gvar'))throw Error('Variable font requires original tables');
  const glyf=tables.get('glyf'),loca=tables.get('loca'),lv=rd(loca),n=mv.getUint16(4),fmt=hv.getInt16(50);
  if((fmt!==0&&fmt!==1)||loca.length<(n+1)*(fmt?4:2))throw Error('Invalid glyph offsets');
  const at=i=>fmt?lv.getUint32(4*i):lv.getUint16(2*i)*2;
  let chunks=[],offsets=new Uint8Array((n+1)*4),ov=rd(offsets),len=0;
  for(let i=0;i<n;i++){
   const a=at(i),z=at(i+1);if(a>z||z>glyf.length)throw Error('Damaged glyph bounds');
   let g=glyf.slice(a,z);
   if(g.length){
    if(g.length<10)throw Error('Truncated glyph');const gv=rd(g),contours=gv.getInt16(0);
    if(contours>=0){
     let p=10+2*contours;if(p+2>g.length)throw Error('Invalid glyph contours');
     const ins=gv.getUint16(p);if(p+2+ins>g.length)throw Error('Truncated glyph instructions');
     if(ins){let q=new Uint8Array(g.length-ins);q.set(g.subarray(0,p),0);q.set(g.subarray(p+2+ins),p+2);g=q}
    }else if(contours===-1){
     let p=10,flags=0,flagOffsets=[];
     do{if(p+4>g.length)throw Error('Truncated composite glyph');const f=gv.getUint16(p);flagOffsets.push(p);flags=f;p+=4+(f&1?4:2)+(f&8?2:f&64?4:f&128?8:0);if(p>g.length)throw Error('Truncated component')}while(flags&32);
     if(flagOffsets.some(q=>gv.getUint16(q)&256)){
      if(p+2>g.length||p+2+gv.getUint16(p)>g.length)throw Error('Truncated composite instructions');
      for(let q of flagOffsets)gv.setUint16(q,gv.getUint16(q)&~256);
      g=g.slice(0,p);
     }
    }else throw Error('Invalid contour count');
   }
   ov.setUint32(i*4,len);chunks.push(g);len+=(g.length+3)&~3;
  }
  ov.setUint32(n*4,len);const all=new Uint8Array(len);let pos=0;for(let g of chunks){all.set(g,pos);pos+=(g.length+3)&~3}
  tables.set('glyf',all);tables.set('loca',offsets);hv.setInt16(50,1);
  hv.setUint16(16,hv.getUint16(16)&~0x18); // no instruction-dependent metrics
  if(maxp.length>=32){mv.setUint16(14,1);for(let p=16;p<=26;p+=2)mv.setUint16(p,0)}
  for(let k of ['fpgm','prep','cvt ','gasp'])tables.delete(k);
  // PostScript glyph names are not required for rendering; preserve the post metrics.
  const post=tables.get('post');if(post.length>=32){const q=post.slice(0,32);rd(q).setUint32(0,0x30000);tables.set('post',q)}
 }
 hv.setUint32(8,0);
 const names=[...tables.keys()].sort(),n=names.length,power=2**Math.floor(Math.log2(n)),dir=12+16*n;
 let size=dir;for(let k of names)size+=(tables.get(k).length+3)&~3;
 if(size>32*1024**2)throw Error('Repaired font exceeds 32 MB');
 const out=new Uint8Array(size),o=rd(out),sum=a=>{let v=0;for(let i=0;i<a.length;i+=4)v=(v+(((a[i]||0)*0x1000000)+((a[i+1]||0)<<16)+((a[i+2]||0)<<8)+(a[i+3]||0)))>>>0;return v};
 o.setUint32(0,0x10000);o.setUint16(4,n);o.setUint16(6,16*power);o.setUint16(8,Math.log2(power));o.setUint16(10,16*n-16*power);
 let off=dir,headOff=0;
 names.forEach((k,i)=>{const a=tables.get(k),p=12+16*i;for(let j=0;j<4;j++)out[p+j]=k.charCodeAt(j);o.setUint32(p+4,sum(a));o.setUint32(p+8,off);o.setUint32(p+12,a.length);out.set(a,off);if(k==='head')headOff=off;off+=(a.length+3)&~3});
 o.setUint32(headOff+8,(0xb1b0afba-sum(out))>>>0);return out;
}
