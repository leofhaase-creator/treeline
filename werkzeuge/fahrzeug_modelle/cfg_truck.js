{rotY:Math.PI,s:0.8,shift:[-1.56,0,-0.03],split:true,R:0.36,wtolX:.25,wmin:1.5,normal:false,
 wheels:[[-0.696,0.36,-1.426],[0.696,0.36,-1.426],[-0.696,0.36,1.426],[0.696,0.36,1.426]],
 isSteer:(it,c)=>it.n>40&&it.n<140&&c.x<-0.2&&c.x>-0.6&&c.y>0.8&&c.y<1.1&&c.z<-0.35&&c.z>-0.65,
 isGlass:it=>it.mat.name==='windowss',
 dropComp:(it,c,sz)=>(it.n<=20&&Math.abs(c.x)<.15&&c.y>1.3&&c.y<1.6&&c.z<-.4&&c.z>-.65)||(Math.abs(c.x-0.632)<.012&&sz.x<.03&&c.y>1)}
