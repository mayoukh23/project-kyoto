export class Controls {
  constructor(camera, canvas) {
    this.keys = new Set(); this.move = {x:0,y:0}; this.look = {x:0,y:0};
    this.yaw = 0; this.pitch = -0.18; this.drag = null;
    window.addEventListener('keydown',e=>this.keys.add(e.key.toLowerCase()));
    window.addEventListener('keyup',e=>this.keys.delete(e.key.toLowerCase()));
    canvas.addEventListener('pointerdown',e=>{ if(e.pointerType==='mouse' && e.button===0) this.drag={x:e.clientX,y:e.clientY}; });
    window.addEventListener('pointerup',()=>this.drag=null);
    window.addEventListener('pointermove',e=>{if(this.drag){this.yaw-=(e.clientX-this.drag.x)*.004;this.pitch=Math.max(-.65,Math.min(.18,this.pitch+(e.clientY-this.drag.y)*.003));this.drag={x:e.clientX,y:e.clientY};}});
    this.bindStick('move-stick',this.move); this.bindStick('look-stick',this.look);
  }
  bindStick(id,out){const el=document.getElementById(id),knob=el.querySelector('.stick-knob');let active=null;const update=e=>{const r=el.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let x=(e.clientX-cx)/43,y=(e.clientY-cy)/43;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}out.x=x;out.y=y;knob.style.transform=`translate(${x*34}px,${y*34}px)`};el.addEventListener('pointerdown',e=>{active=e.pointerId;el.setPointerCapture(active);update(e)});el.addEventListener('pointermove',e=>{if(e.pointerId===active)update(e)});const end=e=>{if(e.pointerId===active){active=null;out.x=out.y=0;knob.style.transform='translate(0,0)'}};el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end)}
  update(dt){const k=this.keys;let x=(k.has('d')||k.has('arrowright')?1:0)-(k.has('a')||k.has('arrowleft')?1:0)+this.move.x;let y=(k.has('w')||k.has('arrowup')?1:0)-(k.has('s')||k.has('arrowdown')?1:0)-this.move.y;this.yaw-=this.look.x*dt*2.2;this.pitch=Math.max(-.65,Math.min(.18,this.pitch+this.look.y*dt*1.5));const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}return{x,y,yaw:this.yaw,pitch:this.pitch}}
}
