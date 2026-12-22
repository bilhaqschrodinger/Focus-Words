import * as T from "three"
import {kit,group,monster} from "../valley/models"
export function trainModel(el:HTMLCanvasElement){
 const renderer=new T.WebGLRenderer({canvas:el,alpha:true,antialias:true})
 renderer.setSize(1680,960,false)
 const scene=new T.Scene(),cam=new T.OrthographicCamera(0,840,480,0,1,800)
 cam.position.z=500
 scene.add(new T.HemisphereLight("#fff9ee","#ffc4a8",1.8))
 const light=new T.DirectionalLight("#fffaef",2.4)
 light.position.set(-3,7,5);scene.add(light)
 const k=kit(),p=k.part,coal="#233751",red="#db3741",sun="#ffb93f",aqua="#148387"
 const base=group(scene),car=group(base),cab=group(car,-25,14),wheels:T.Group[]=[]
 car.rotation.x=.84
 p(car,"soft",coal,0,0,0,101,11,45)
 p(car,"soft",red,0,6,0,104,7,47)
 p(car,"rod",aqua,15,21,0,18,53,18).rotation.z=Math.PI/2
 for(const x of [-6,24,41])p(car,"rod",sun,x,21,0,18.8,4,18.8).rotation.z=Math.PI/2
 p(car,"rod",coal,44,21,0,15,6,15).rotation.z=Math.PI/2
 p(car,"ball","#ffed8b",48,22,0,6,8,8)
 p(car,"rod",coal,28,40,0,8,16,8)
 p(car,"rod",red,28,48,0,12,6,12)
 p(car,"rod",coal,28,51,0,8,1,8)
 p(car,"ball",sun,6,38,0,7)
 p(cab,"soft",red,0,15,0,40,40,43)
 for(const side of [-1,1]){
  p(cab,"soft",coal,0,19,side*21,26,19,4)
  p(cab,"soft","#bcefff",0,19,side*23,22,15,2)
  p(cab,"box",sun,0,19,side*24,3,16,2)
  for(const x of [-32,-6,23]){
   const g=group(car,x,-4,side*21)
   p(g,"rod",coal,0,0,0,12,6,12).rotation.x=Math.PI/2
   p(g,"rod",sun,0,0,side*3,9,2,9).rotation.x=Math.PI/2
   p(g,"rod",red,0,0,side*4,7,2,7).rotation.x=Math.PI/2
   p(g,"soft",coal,0,0,side*5,3,13,2)
   wheels.push(g)
  }
 }
 p(cab,"soft",coal,0,37,0,49,7,55)
 p(cab,"soft",red,0,42,0,50,8,54)
 const driver=group(cab,0,41,0)
 monster(driver,k);driver.scale.setScalar(23);driver.rotation.y=.43;driver.rotation.x=-.32
 const shadow=p(base,"ball","#303e35",0,-7,-70,54,22,1)
 const shade=new T.MeshBasicMaterial({color:"#193239",transparent:true,opacity:.23})
 shadow.material=shade
 return {
  draw(x:number,y:number,angle:number,d:number){
   base.position.set(x,480-y,0);base.rotation.z=-angle
   base.scale.setScalar(.89)
   wheels.forEach(g=>g.rotation.z=-d/11)
   renderer.render(scene,cam)
  },
  dispose(){k.release();shade.dispose();renderer.dispose()}
 }
}
