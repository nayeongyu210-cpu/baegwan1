const assert=require('node:assert/strict'),fs=require('node:fs'),m=require('./lib/region-pages.cjs'),api=require('./api/region.js'),d=decodeURIComponent
function run(query){
 const r={statusCode:200,setHeader(k,v){this[k]=v},end(v){this.body=v}}
 api({query},r)
 return r
}
const areas=require('node:vm').runInNewContext(fs.readFileSync('data-v3.js','utf8')+';areas'),keys=new Set()
for(const [province,cities] of Object.entries(areas))for(const [city,names] of Object.entries(cities))for(const dong of names){
 const res=run({kind:'resolve',province,city,dong})
 assert.equal(res.statusCode,200,[province,city,dong].join('/'))
 keys.add(d(JSON.parse(res.body).url))
}
for(const r of m.data.regions)if(['town','life'].includes(r.kind)&&!keys.has('/regions/'+r.key))assert(r.city==='(직할)' && keys.has('/regions/sejong/세종시/'+r.name),r.key)
for(const [p,cities] of Object.entries(m.selector))for(const [city,names] of Object.entries(cities)){
 for(const name of names)assert(areas[p][city].includes(name),[p,city,name].join('/'))
}
for(const n of ['전주신시가지','서부신시가지','신시가지']){
 const res=run({path:'jeonbuk/전주시-완산구/'+n})
 assert.equal(res.statusCode,200)
 assert.equal(d(res.body.match(/rel="canonical" href="([^"]+)"/)[1]),m.origin+'/regions/jeonbuk/전주시-완산구/'+n)
}
const groups=m.sitemapGroups(),pages=new Set(Object.values(groups).flat().filter(p=>p.startsWith('/regions')).map(d)),links=new Map(),titles=new Set(),desc=new Set()
for(const section in groups)assert.deepEqual([...run({kind:'sitemap',section}).body.matchAll(/<loc>(.*?)<\/loc>/g)].map(x=>x[1]),groups[section].map(p=>m.origin+p))
for(const k of pages){
 const res=run({path:k.slice(9)}),h=res.body,head=h.split('</head>')[0]
 assert.equal(res.statusCode,200,k)
 assert.equal(d(head.match(/rel="canonical" href="([^"]+)"/)[1]),m.origin+k)
 assert.equal(d(head.match(/property="og:url" content="([^"]+)"/)[1]),m.origin+k)
 assert(!/noindex/i.test(head))
 const t=head.match(/<title>(.+?)<\/title>/)[1],b=head.match(/name="description" content="([^"]+)"/)[1]
 assert(head.includes('property="og:title" content="'+t+'"')&&head.includes('property="og:description" content="'+b+'"'))
 if(m.regions.has(k.slice(9))){if(titles.has(t)||desc.has(b))console.log('dup',k);titles.add(t);desc.add(b)}
 const targets=new Set()
 for(const x of h.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'').matchAll(/<a\s[^>]*?href="([^"]*)"/gi)){
 let v=d(x[1].replace(m.origin,'').split(/[?#]/)[0])
 if(!v.startsWith('/regions'))continue
 if(!pages.has(v)){let a=m.parseRoute(v.slice(9));assert(a?.redirect,v);v=d(m.urlPath(a.region,a.service));assert(pages.has(v),v)}
 targets.add(v)
 }
 links.set(k,targets)
}
const seen=new Set(['/regions'])
for(const k of seen)for(const v of links.get(k))seen.add(v)
console.log({pages:pages.size,seen:seen.size,keys:keys.size,titles:titles.size,desc:desc.size},[...pages].filter(k=>!seen.has(k)).slice(0,6))
assert.equal(seen.size,pages.size)
assert.equal(titles.size,m.regions.size)
assert.equal(desc.size,m.regions.size)
