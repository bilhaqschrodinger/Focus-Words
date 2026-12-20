import type {Sculpture} from "./mesh"

// A depth-buffered triangle rasterizer for devices with WebGL disabled.
export function raster(mesh:Sculpture,size:number,rgba:Uint8ClampedArray,z:Float32Array){
 rgba.fill(0);z.fill(-Infinity)
 const data=mesh.data,I=mesh.model.index,h=size*.5
 for(let i=0;i<I.length;i+=3){
  const a=6*I[i],b=6*I[i+1],c=6*I[i+2]
  const x0=(data[a]+1)*h-.5,y0=(1-data[a+1])*h-.5
  const x1=(data[b]+1)*h-.5,y1=(1-data[b+1])*h-.5
  const x2=(data[c]+1)*h-.5,y2=(1-data[c+1])*h-.5
  const bx=x1-x0,by=y1-y0,cx=x2-x0,cy=y2-y0
  const den=bx*cy-by*cx
  if(Math.abs(den)<1e-7)continue
  const l=Math.max(0,Math.ceil(Math.min(x0,x1,x2))),r=Math.min(size-1,Math.floor(Math.max(x0,x1,x2)))
  const top=Math.max(0,Math.ceil(Math.min(y0,y1,y2))),bottom=Math.min(size-1,Math.floor(Math.max(y0,y1,y2)))
  for(let y=top;y<=bottom;y++)for(let x=l;x<=r;x++){
   const u=((x-x0)*cy-(y-y0)*cx)/den
   if(u<-.00001||u>1.00001)continue
   const v=((y-y0)*bx-(x-x0)*by)/den,w=1-u-v
   if(v<-.00001||w<-.00001)continue
   const p=y*size+x,depth=data[a+2]*w+data[b+2]*u+data[c+2]*v
   if(z[p]>=depth)continue
   z[p]=depth
   for(let j=0;j<3;j++)rgba[p*4+j]=data[a+3+j]*w+data[b+3+j]*u+data[c+3+j]*v
   rgba[p*4+3]=255
  }
 }
}
export function renderer(canvas:HTMLCanvasElement,mesh:Sculpture,cpu=false){
 const gl=cpu?null:canvas.getContext("webgl2",{antialias:true,alpha:true,powerPreference:"low-power",preserveDrawingBuffer:true})
 if(!gl){
  const ctx=canvas.getContext("2d")
  if(!ctx)throw new Error("Canvas unavailable")
  let image:ImageData,depth:Float32Array
  return {
   draw(size:number){
    const d=Math.min(560,size)
    if(!image||image.width!==d){
     canvas.width=canvas.height=d;image=ctx.createImageData(d,d);depth=new Float32Array(d*d)
    }
    raster(mesh,d,image.data,depth);ctx.putImageData(image,0,0)
   },destroy(){}
  }
 }
 const program=gl.createProgram()!
 function attach(g:WebGL2RenderingContext,type:number,code:string){
  const shader=g.createShader(type)!
  g.shaderSource(shader,code);g.compileShader(shader)
  if(!g.getShaderParameter(shader,g.COMPILE_STATUS))throw Error("Shader failed")
  g.attachShader(program,shader);g.deleteShader(shader)
 }
 attach(gl,gl.VERTEX_SHADER,`#version 300 es
 layout(location=0) in vec3 p;
 layout(location=1) in vec3 col;
 out vec3 shade;
 void main(){gl_Position=vec4(p.xy,-p.z*.65,1.);shade=col/255.;}`)
 attach(gl,gl.FRAGMENT_SHADER,`#version 300 es
 precision highp float;
 in vec3 shade;
 out vec4 result;
 void main(){result=vec4(shade,1.);}`)
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error("Link failed")
 gl.useProgram(program)
 const vertices=gl.createBuffer(),indices=gl.createBuffer()
 gl.bindBuffer(gl.ARRAY_BUFFER,vertices)
 gl.bufferData(gl.ARRAY_BUFFER,mesh.data.byteLength,gl.DYNAMIC_DRAW)
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indices)
 gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,mesh.model.index,gl.STATIC_DRAW)
 for(const j of [0,1]){gl.enableVertexAttribArray(j);gl.vertexAttribPointer(j,3,gl.FLOAT,false,24,12*j)}
 gl.enable(gl.DEPTH_TEST)
 return {
  draw(size:number){
   if(canvas.width!==size||canvas.height!==size)canvas.width=canvas.height=size
   gl.viewport(0,0,size,size)
   gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
   gl.bufferSubData(gl.ARRAY_BUFFER,0,mesh.data)
   gl.drawElements(gl.TRIANGLES,mesh.model.index.length,gl.UNSIGNED_INT,0)
  },
  destroy(){
   gl.deleteBuffer(vertices);gl.deleteBuffer(indices);gl.deleteProgram(program)
   gl.getExtension("WEBGL_lose_context")?.loseContext()
  }
 }
}