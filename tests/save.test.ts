import {expect,test} from 'vitest'
import {fresh,migrate,SaveBook} from '../src/core/save'
import {Battle} from '../src/core/battle'
import {setup} from '../src/core/state'

function memory(){
 const data=new Map<string,string>()
 return {getItem:(k:string)=>data.get(k)??null,setItem:(k:string,v:string)=>{data.set(k,v)}}
}
const name='blockbound.slot.0'

test('离开旧战场时不能覆盖另一页面较新的记录',()=>{
 const storage=memory()
 const first=new SaveBook(storage),second=new SaveBook(storage)
 second.data.hero='mage'
 expect(second.save()).toBe(true)
 first.data.hero='smith'
 expect(first.save()).toBe(false)
 expect(first.warning).toContain('其他页面')
 expect(new SaveBook(storage).data.hero).toBe('mage')
 expect(first.pick(0)).toBe(true)
 expect(first.data.hero).toBe('mage')
 first.data.hero='scout'
 expect(first.save()).toBe(true)
 expect(second.save()).toBe(false)
 expect(new SaveBook(storage).data.hero).toBe('scout')
})
test('主记录损坏时从备份恢复，不将损坏数据写入备份',()=>{
 const s=memory(),p=fresh()
 p.hero='mage'
 s.setItem(name+'.backup',JSON.stringify(p))
 s.setItem(name,'{')
 const book=new SaveBook(s)
 expect(book.warning).toContain('已从备份恢复')
 expect(book.data.hero).toBe('mage')
 expect(book.save()).toBe(true)
 expect(s.getItem(name+'.backup')).toBe(JSON.stringify(p))
 expect(new SaveBook(s).data.hero).toBe('mage')
})
test('未识别的新版和双份损坏记录受到保护，其他槽仍可保存',()=>{
 for(const v of [JSON.stringify({version:9}),'bad']){
  const s=memory()
  s.setItem(name,v)
  const b=new SaveBook(s)
  expect(b.save()).toBe(false)
  expect(s.getItem(name)).toBe(v)
  expect(b.pick(1)).toBe(true)
  expect(b.save()).toBe(true)
  expect(b.pick(0)).toBe(false)
  expect(b.slot).toBe(1)
 }
})
test('旧版升级保留合法成绩，忽略无效指令并保留可读进度',()=>{
 const battle=new Battle(setup(),false)
 battle.command({op:'wave'})
 battle.step()
 const pending=battle.snapshot()
 const p=migrate({version:1,scores:{meadow:2,pine:2,unknown:3},pending})
 expect(p.version).toBe(3)
 expect(p.stars).toEqual({meadow:2,pine:2})
 expect(p.pending?.end).toBe(1)
 pending.events[0].tick=1
 expect(migrate({...p,pending}).pending).toBeUndefined()
 expect(migrate({...p,pending}).stars).toEqual(p.stars)
})
