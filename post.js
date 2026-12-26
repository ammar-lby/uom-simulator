// Finishing passes: contact shadows, glow, sun shafts and colour, drawn over the finished scene.
// level 2 is everything, level 1 drops the contact shadows and shafts, level 0 only copies the picture.
import { T, sunAt } from './world'

const quad = `varying vec2 uv0;void main(){uv0=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`
const noise = `float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}\n`
// Distance and position in front of the camera, straight from the terms of its projection
const viewPos = `uniform sampler2D depth;uniform vec2 zs;uniform vec4 xy;
float far(vec2 u){return zs.y/(textureLod(depth,u,0.).r*2.-1.+zs.x);}
vec3 at(vec2 u){float z=far(u);return vec3((u*2.-1.+xy.zw)*xy.xy*z,-z);}\n`

export function finisher(renderer) {
  const scene = new T.Scene(),
    lens = new T.Camera(),
    tri = new T.Mesh(new T.BufferGeometry())
  tri.geometry.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3))
  tri.frustumCulled = false
  scene.add(tri)
  const pass = (fragmentShader, uniforms, extra) =>
    new T.ShaderMaterial({
      vertexShader: quad,
      fragmentShader: 'varying vec2 uv0;\n' + fragmentShader,
      uniforms: Object.fromEntries(Object.entries(uniforms).map(([k, value]) => [k, { value }])),
      depthTest: false,
      depthWrite: false,
      ...extra,
    })
  const target = (type = T.HalfFloatType, more) => new T.WebGLRenderTarget(1, 1, { type, depthBuffer: false, ...more })

  const depth = new T.DepthTexture(1, 1, T.UnsignedIntType)
  const main = target(T.HalfFloatType, { samples: 4, depthBuffer: true, depthTexture: depth })
  const contact = [target(T.UnsignedByteType), target(T.UnsignedByteType)],
    glow = Array.from({ length: 5 }, () => target()),
    rays = target()

  // Contact shadows: darken points that have solid things close by in front of them
  const zs = new T.Vector2(),
    xy = new T.Vector4()
  const contactMat = pass(
    viewPos + noise + `uniform vec2 px;uniform float focal;
void main(){ vec3 P=at(uv0); if(P.z<-140.){gl_FragColor=vec4(1.);return;}
 vec3 r=at(uv0+vec2(px.x,0.))-P,l=P-at(uv0-vec2(px.x,0.)),t=at(uv0+vec2(0.,px.y))-P,b=P-at(uv0-vec2(0.,px.y));
 vec3 N=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(t.z)<abs(b.z)?t:b));
 float R=1.3,size=clamp(R*focal/-P.z,px.y*3.,.16),turn=ign(gl_FragCoord.xy)*6.2832,sum=0.;
 for(int i=0;i<12;i++){ float k=(float(i)+.5)/12.,a=turn+float(i)*2.39996;
  vec3 v=at(uv0+vec2(cos(a)*px.x/px.y,sin(a))*size*k)-P; float d=dot(v,v);
  sum+=max(0.,dot(v,N)-.02-.0012*-P.z)/(d+.06)*max(0.,1.-d/(R*R)); }
 float open=max(0.,1.-sum*.17);
 gl_FragColor=vec4(vec3(mix(open,1.,smoothstep(70.,140.,-P.z))),1.); }`,
    { depth, zs, xy, px: new T.Vector2(), focal: 1 },
  )
  // Average the 4 × 4 noise pattern without crossing depth edges
  const smoothMat = pass(
    viewPos + `uniform sampler2D src;uniform vec2 px;
void main(){ float z=far(uv0),sum=0.,all=0.;
 for(int i=0;i<4;i++)for(int j=0;j<4;j++){ vec2 u=uv0+(vec2(float(i),float(j))-1.5)*px;
  float w=max(.001,1.-abs(far(u)-z)/(.25+.02*z)); sum+=texture2D(src,u).r*w; all+=w; }
 gl_FragColor=vec4(vec3(sum/all),1.); }`,
    { depth, zs, xy, src: contact[0].texture, px: new T.Vector2() },
  )
  const downMat = pass(
    `uniform sampler2D src;uniform vec2 px;uniform float cut;
vec3 s(vec2 o){vec3 c=min(texture2D(src,uv0+o*px).rgb,vec3(6.));float m=max(c.r,max(c.g,c.b));return cut>0.?c*smoothstep(cut,cut+.5,m):c;}
void main(){gl_FragColor=vec4((s(vec2(0.))*4.+s(vec2(-1.))+s(vec2(1.))+s(vec2(1.,-1.))+s(vec2(-1.,1.)))/8.,1.);}`,
    { src: null, px: new T.Vector2(), cut: 0 },
  )
  const upMat = pass(
    `uniform sampler2D src;uniform vec2 px;
vec3 s(float x,float y){return texture2D(src,uv0+vec2(x,y)*px).rgb;}
void main(){gl_FragColor=vec4((s(-2.,0.)+s(2.,0.)+s(0.,2.)+s(0.,-2.)+2.*(s(-1.,1.)+s(1.,1.)+s(1.,-1.)+s(-1.,-1.)))/12.*.8,1.);}`,
    { src: null, px: new T.Vector2() },
    { blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, transparent: true },
  )
  // Smear the open sky around the sun outwards, so walls and trees cut shafts into it
  const raysMat = pass(
    noise + `uniform sampler2D src,depth;uniform vec2 sun;uniform float aspect;
void main(){ vec2 go=(sun-uv0)/28.,u=uv0+go*ign(gl_FragCoord.xy); vec3 c=vec3(0.); float f=1.;
 for(int i=0;i<28;i++){ vec2 q=(u-sun)*vec2(aspect,1.);
  if(textureLod(depth,u,0.).r>=1.)c+=min(textureLod(src,u,0.).rgb,vec3(2.))*f*exp(-dot(q,q)*9.);
  u+=go;f*=.95; }
 gl_FragColor=vec4(c/28.,1.); }`,
    { src: main.texture, depth, sun: new T.Vector2(), aspect: 1 },
  )
  const lastMat = pass(
    noise + `uniform sampler2D src,shade,glow,rays;uniform vec2 px;uniform float level,shafts;
void main(){ vec3 c=texture2D(src,uv0).rgb;
 if(level>.5){
  // Bring back the edge contrast that antialiasing takes away, within the range of the neighbours
  vec3 a=texture2D(src,uv0+vec2(px.x,0.)).rgb,b=texture2D(src,uv0-vec2(px.x,0.)).rgb,d=texture2D(src,uv0+vec2(0.,px.y)).rgb,e=texture2D(src,uv0-vec2(0.,px.y)).rgb;
  c=clamp(c+(c-(a+b+d+e)*.25)*.45,min(c,min(min(a,b),min(d,e))),max(c,max(max(a,b),max(d,e))));
  if(level>1.5){float o=texture2D(shade,uv0).r;c*=mix(vec3(.24,.17,.3),vec3(1.),o);}
  c+=texture2D(glow,uv0).rgb*.16;
  c+=texture2D(rays,uv0).rgb*vec3(1.,.74,.62)*shafts;
  c*=1.14;
  // Roll bright light off by its strongest channel, so sunset orange does not turn yellow
  float m=max(c.r,max(c.g,c.b)); if(m>.72)c*=(.72+.28*(1.-exp(-(m-.72)/.28)))/m;
 }
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 if(level>.5){ vec3 g=clamp(gl_FragColor.rgb,0.,1.); g=mix(g,g*g*(3.-2.*g),.22);
  g=mix(vec3(dot(g,vec3(.3,.59,.11))),g,1.07);
  vec2 q=uv0-.5; g*=1.-.26*smoothstep(.14,.62,dot(q,q));
  gl_FragColor.rgb=g+(ign(gl_FragCoord.xy)-.5)/255.; } }`,
    { src: main.texture, shade: contact[1].texture, glow: glow[0].texture, rays: rays.texture, px: new T.Vector2(), level: 2, shafts: 0 },
  )

  const draw = (material, to, clear = true) => {
    tri.material = material
    renderer.setRenderTarget(to)
    renderer.autoClear = clear
    renderer.render(scene, lens)
  }
  const sun = new T.Vector3(),
    ahead = new T.Vector3(),
    fx = {
      level: 2,
      resize(w, h) {
        main.setSize(w, h)
        for (let t of contact) t.setSize(Math.ceil(w / 2), Math.ceil(h / 2))
        rays.setSize(Math.ceil(w / 4), Math.ceil(h / 4))
        glow.forEach((t, i) => t.setSize(Math.max(2, w >> (i + 1)), Math.max(2, h >> (i + 1))))
        for (let m of [contactMat, smoothMat]) m.uniforms.px.value.set(1 / contact[0].width, 1 / contact[0].height)
        lastMat.uniforms.px.value.set(1 / w, 1 / h)
        raysMat.uniforms.aspect.value = w / h
      },
      render(world, camera) {
        const clear = renderer.autoClear
        renderer.setRenderTarget(main)
        renderer.render(world, camera)
        lastMat.uniforms.level.value = fx.level
        lastMat.uniforms.shafts.value = 0
        if (fx.level > 1) {
          let e = camera.projectionMatrix.elements
          zs.set(e[10], e[14])
          xy.set(1 / e[0], 1 / e[5], e[8], e[9])
          contactMat.uniforms.focal.value = e[5] / 2
          draw(contactMat, contact[0])
          draw(smoothMat, contact[1])
          let facing = camera.getWorldDirection(ahead).dot(sun.copy(sunAt).normalize())
          if (facing > 0.25) {
            sun.multiplyScalar(300).add(camera.position).project(camera)
            raysMat.uniforms.sun.value.set(sun.x * 0.5 + 0.5, sun.y * 0.5 + 0.5)
            draw(raysMat, rays)
            lastMat.uniforms.shafts.value = 0.3 * T.MathUtils.smoothstep(facing, 0.25, 0.7)
          }
        }
        if (fx.level > 0) {
          let from = main
          for (let t of glow) {
            downMat.uniforms.src.value = from.texture
            downMat.uniforms.px.value.set(1 / from.width, 1 / from.height)
            downMat.uniforms.cut.value = from == main ? 0.72 : 0
            draw(downMat, t)
            from = t
          }
          for (let i = glow.length - 1; i > 0; i--) {
            upMat.uniforms.src.value = glow[i].texture
            upMat.uniforms.px.value.set(0.5 / glow[i].width, 0.5 / glow[i].height)
            draw(upMat, glow[i - 1], false)
          }
        }
        draw(lastMat, null)
        renderer.autoClear = clear
      },
    }
  return fx
}
