// TEXTURE FIX (build 140). The textured triangle routine ttri of demo-ui-49 shades every texel with the factor sh (up to 300 of 256, i.e. up to 1.17 times brighter). A channel above 255 (a bright texel times 1.17, e.g. 240 * 300 >> 8 = 281) overflowed into the next channel of the packed pixel:
// red spilled into green, green into blue, so bright parts of the texture (the floors of the strongholds, light metal) were covered with yellow, red and black speckles. Here ttri is replaced by the same routine with every channel clamped to 255.
// Everything else (mip level choice, perspective correct interpolation, depth test) is unchanged; drawTexMesh of demo-ui-49 and demo-ui-72 and the operative models call ttri by name, so they pick this one up.
{
ttri=function(a,b,c,uv,i0,i1,i2,mips,sh){const x0=a[0],y0=a[1],x1=b[0],y1=b[1],x2=c[0],y2=c[1],d=(y1-y2)*(x0-x2)+(x2-x1)*(y0-y2);if(d>-1e-6&&d<1e-6)return;
const minx=Math.max(0,Math.floor(Math.min(x0,x1,x2))),maxx=Math.min(W-1,Math.ceil(Math.max(x0,x1,x2))),miny=Math.max(0,Math.floor(Math.min(y0,y1,y2))),maxy=Math.min(H-1,Math.ceil(Math.max(y0,y1,y2)));if(minx>maxx||miny>maxy)return;
const u0=uv[i0*2],v0=uv[i0*2+1],u1=uv[i1*2],v1=uv[i1*2+1],u2=uv[i2*2],v2=uv[i2*2+1],m0=mips[0],ua=Math.abs((u1-u0)*(v2-v0)-(u2-u0)*(v1-v0))*0.5,sa=Math.abs(d)*0.5;
let lv=0;if(ua>0&&sa>0){const rho=Math.sqrt(ua*m0.w*m0.h/sa);lv=rho>1?Math.min(mips.length-1,Math.floor(Math.log2(rho))):0;}
const mp=mips[lv],mw=mp.w,mh=mp.h,md=mp.d,id=1/d,A0=(y1-y2)*id,B0=(x2-x1)*id,A1=(y2-y0)*id,B1=(x0-x2)*id,ia=1/a[2],ib=1/b[2],ic=1/c[2],
ua_=u0*ia,ub_=u1*ib,uc_=u2*ic,va_=v0*ia,vb_=v1*ib,vc_=v2*ic,mw1=mw-1,mh1=mh-1;
for(let y=miny;y<=maxy;y++){const py=y+0.5;let w0=A0*(minx+0.5-x2)+B0*(py-y2),w1=A1*(minx+0.5-x2)+B1*(py-y2);let i=y*W+minx;
for(let x=minx;x<=maxx;x++,i++,w0+=A0,w1+=A1){const w2=1-w0-w1;if(w0<-1e-4||w1<-1e-4||w2<-1e-4)continue;const iz=w0*ia+w1*ib+w2*ic;if(iz<=zb[i])continue;zb[i]=iz;
let u=(w0*ua_+w1*ub_+w2*uc_)/iz,v=(w0*va_+w1*vb_+w2*vc_)/iz;let tx=(u*mw1+0.5)|0,ty=((1-v)*mh1+0.5)|0;if(tx<0)tx=0;else if(tx>mw1)tx=mw1;if(ty<0)ty=0;else if(ty>mh1)ty=mh1;
const t=md[ty*mw+tx];let r=((t&255)*sh)>>8,g=(((t>>8)&255)*sh)>>8,bl=(((t>>16)&255)*sh)>>8;if(r>255)r=255;if(g>255)g=255;if(bl>255)bl=255;buf32[i]=0xff000000|(bl<<16)|(g<<8)|r;}}};
}
