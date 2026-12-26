import {test,expect} from 'vitest'
import {lib} from '../src/data/library'
import {Route} from '../src/core/path'
import {xy,distance} from '../src/core/math'

test('每关都有独立道路，所有塔位在可操作的陆地内',()=>{
 const roads=new Set<string>()
 for(const [i,map] of lib.levels.all.entries()){
  expect(map.index).toBe(i)
  const key=JSON.stringify(map.routes)
  expect(roads.has(key)).toBe(false)
  roads.add(key)
  const paths=map.routes.map(r=>new Route(r))
  const river=new Route(map.river)
  for(const def of map.sites)if(def.kind==='fork'){
    const original=map.routes[def.route??0]
    expect(def.via![0]).toEqual(original[0])
    expect(def.via!.at(-1)).toEqual(original.at(-1))
    const fork=new Route(def.via!)
    expect(fork.length).toBeGreaterThan(paths[def.route??0].length)
    paths.push(fork)
  }
  expect(map.pads.length).toBeGreaterThanOrEqual(8)
  const areas=[...map.pads,...map.sites.map(s=>s.pos)].map(p=>xy(...p))
  for(const [idx,p] of areas.entries()){
    const base=idx<map.pads.length
    const desc=map.name+' '+idx+' '+p.x+','+p.y
    const dist=Math.min(...paths.map(r=>r.project(p).d))
    expect(p.x,desc).toBeGreaterThan(24)
    expect(p.x,desc).toBeLessThan(615)
    expect(p.y,desc).toBeGreaterThan(62)
    expect(p.y,desc).toBeLessThan(302)
    expect(dist,desc).toBeGreaterThan(base?25:21)
    if(base){
      expect(dist,desc).toBeLessThan(82)
      expect(river.project(p).d,desc).toBeGreaterThan(32)
    }
    for(const q of areas.slice(0,idx))expect(distance(p,q),desc).toBeGreaterThan(38)
  }
 }
})
