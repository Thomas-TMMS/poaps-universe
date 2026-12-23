import { useEffect, useRef } from "react";
import * as T from "three";

export default function Globe({
  kind,
  health,
  paused,
}: {
  kind: number;
  health: number;
  paused: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const life = useRef({ value: health / 100 });
  const stop = useRef(paused);
  useEffect(() => {
    life.current.value = health / 100;
    stop.current = paused;
  }, [health, paused]);
  useEffect(() => {
    const canvas = ref.current!;
    const context = canvas.getContext("webgl2", {
      alpha: true,
      antialias: true,
    });
    if (!context) return;
    const renderer = new T.WebGLRenderer({ canvas, context, alpha: true });
    const size = kind === 2 ? 128 : kind === 1 ? 176 : 256;
    renderer.setSize(size, size, false);
    const scene = new T.Scene(),
      camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
    camera.position.z = 3;
    const geometry = new T.SphereGeometry(1, 96, 64);
    const material = new T.ShaderMaterial({
      uniforms: {
        life: life.current,
        clock: { value: 0 },
        kind: { value: kind },
      },
      vertexShader: `varying vec3 p,n;
   void main(){p=position;n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec3 p,n;uniform float life,kind,clock;
   float hash(vec3 v){v=fract(v*.1031);v+=dot(v,v.yzx+33.33);return fract((v.x+v.y)*v.z);}
   float noise(vec3 v){vec3 a=floor(v),b=fract(v);b=b*b*(3.-2.*b);
   vec3 x=vec3(1,0,0),y=x.yxz,z=x.yzx;
   return mix(mix(mix(hash(a),hash(a+x),b.x),mix(hash(a+y),hash(a+y+x),b.x),b.y),
   mix(mix(hash(a+z),hash(a+x+z),b.x),mix(hash(a+y+z),hash(a+y+x+z),b.x),b.y),b.z);}
   float fb(vec3 v){float f=0.,w=.52;for(int i=0;i<7;i++){f+=noise(v)*w;v=v*2.08+3.;w*=.49;}return f;}
   void main(){vec3 N=normalize(n);float h=fb(p*3.8+1.5);
   vec3 sea=mix(vec3(.025,.16,.43),vec3(.04,.77,.86),smoothstep(.38,.54,h));
   vec3 land=mix(vec3(.76,.49,.28),vec3(.16,.71,.43),life);
   vec3 c=mix(sea,mix(vec3(.96,.84,.59),land,smoothstep(.53,.57,h)),smoothstep(.523,.535,h));
   c=mix(c,vec3(.94,1.,1.),smoothstep(.57,.74,fb(p*vec3(4.,12.,4.)+h))*.84);
   vec3 rim=vec3(.19,.62,1.);
   if(kind==1.){
    float band=p.y*48.+fb(p*3.)*5.;
    float t=.48+.22*sin(band)+.12*sin(band*2.7)+.65*(h-.5);
    c=mix(vec3(.32,.18,.56),vec3(.98,.85,1.),t);
    rim=vec3(.73,.56,1.);
   }
   if(kind==2.){
    c=mix(vec3(.46,.13,.12),vec3(1.,.76,.42),smoothstep(.24,.74,h+.06*sin(p.y*38.+h*30.)));
    rim=vec3(1.,.47,.22);
   }
   float l=dot(N,normalize(vec3(-1.,.26,.39)));
   c*=.14+.97*smoothstep(-.35,.8,l);
   c+=rim*pow(max(0.,1.-N.z),3.)*(.75+.4*l);
   if(kind==3.){
    float t=fb(p*8.+clock*.06+2.*h)+.21*noise(p*90.);
    c=mix(vec3(1.,.27,.035),vec3(1.,1.,.73),smoothstep(.24,.98,t));
    c+=vec3(.05,.4,.35)*pow(1.-clamp(N.z,0.,1.),2.);
   }
   gl_FragColor=vec4(c,1.);}`,
    });
    const mesh = new T.Mesh(geometry, material);
    scene.add(mesh);
    let prev = -100,
      elapsed = 0,
      lh = -1;
    renderer.setAnimationLoop((now) => {
      if (now - prev < 60) return;
      const dt = Math.min(100, now - prev);
      prev = now;
      if (stop.current && lh === life.current.value) return;
      if (!stop.current) elapsed += dt;
      lh = life.current.value;
      material.uniforms.clock.value = elapsed / 1000;
      mesh.rotation.y = elapsed * 0.00011 + kind;
      renderer.render(scene, camera);
    });
    return () => {
      renderer.setAnimationLoop(null);
      material.dispose();
      geometry.dispose();
      renderer.dispose();
    };
  }, [kind]);
  return <canvas ref={ref} />;
}
