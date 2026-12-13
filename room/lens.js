import * as T from 'three';

// Only allocate a second render target while the fingertip is touching the glass.
export function glassRipple(renderer) {
  const size = renderer.getDrawingBufferSize(new T.Vector2());
  const target = new T.WebGLRenderTarget(size.x, size.y, { depthBuffer: true });
  const quad = new T.Scene(),
    lens = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const uniforms = {
    screenMap: { value: target.texture },
    contact: { value: new T.Vector2() },
    elapsed: { value: 0 },
    ratio: { value: size.x / size.y },
  };
  const shader = new T.ShaderMaterial({
    uniforms,
    vertexShader: `
      varying vec2 coord;
      void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}
    `,
    fragmentShader: `
      uniform sampler2D screenMap;
      uniform float elapsed, ratio;
      uniform vec2 contact;
      varying vec2 coord;
      void main(){
        vec2 stretch=vec2(ratio,1.);
        vec2 p=(coord-contact)*stretch;
        float radius=length(p);
        vec2 axis=p/max(radius,0.0001)/stretch;
        float t=elapsed;
        float front=1.38*t-.21*t*t;
        float r=radius-front;
        float decay=(1.-smoothstep(.0,1.,t));
        float swell=exp(-r*r*180.)*decay;
        float height=sin(r*87.)*swell;
        float dent=exp(-radius*radius*47.)*(1.-smoothstep(.02,.38,t));
        vec2 uv=coord+axis*(.041*height-.092*dent);
        vec2 shift=axis*(.009*swell+.006*dent);
        vec3 col=vec3(texture2D(screenMap,uv+shift).r,texture2D(screenMap,uv).g,texture2D(screenMap,uv-shift).b);
        float glint=pow(max(0.,cos(r*91.)),20.)*swell;
        col+=vec3(.69,.85,1.)*glint*(.42+.3*axis.y)+.08*dent;
        gl_FragColor=vec4(col,texture2D(screenMap,uv).a);
        #include <colorspace_fragment>
      }
    `,
  });
  const mesh = new T.Mesh(new T.PlaneGeometry(2, 2), shader);
  quad.add(mesh);
  return {
    render(scene, camera, point, t) {
      uniforms.contact.value.set((point.x + 1) / 2, (point.y + 1) / 2);
      uniforms.elapsed.value = t;
      renderer.setRenderTarget(target);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      renderer.render(quad, lens);
    },
    dispose() {
      target.dispose();
      shader.dispose();
      mesh.geometry.dispose();
    },
  };
}

// A portrait from the same articulated model, isolated from the apartment and its lighting.
export function passport(renderer, face, eyes) {
  const portrait = new T.Scene();
  const camera = new T.OrthographicCamera(-0.287, 0.287, 0.287, -0.287, 0.1, 4);
  camera.position.set(0, 0, 1.3);
  const clone = face.clone(true);
  for (const eye of eyes) clone.children[face.children.indexOf(eye)].scale.y = 1;
  clone.position.set(0, -0.016, 0);
  clone.rotation.set(-0.03, 0.08, -0.105);
  clone.scale.setScalar(1.11);
  const sun = new T.DirectionalLight('#fff1d2', 2);
  sun.position.set(2, 4, 4);
  const fill = new T.HemisphereLight('#fff4e1', '#d09888', 1.8);
  const coat = new T.Mesh(new T.SphereGeometry(0.165, 32, 20), new T.MeshStandardMaterial({ color: '#fff4dc' }));
  coat.position.set(0, -0.225, -0.08);
  const collar = new T.Mesh(
    new T.TorusGeometry(0.137, 0.022, 10, 40),
    new T.MeshStandardMaterial({ color: '#187a73' }),
  );
  collar.rotation.x = Math.PI / 2;
  collar.position.set(0, -0.134, -0.033);
  portrait.add(sun, fill, clone, coat, collar);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 320;
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', 'one very employable dog');
  const view = renderer.getViewport(new T.Vector4());
  const width = Math.min(view.z, view.w);
  renderer.setViewport(0, 0, width, width);
  renderer.render(portrait, camera);
  const px = Math.floor(width * renderer.getPixelRatio());
  canvas
    .getContext('2d')
    .drawImage(renderer.domElement, 0, renderer.domElement.height - px, px, px, 0, 0, 320, 320);
  renderer.setViewport(view);
  for (const mesh of [coat, collar]) {
    mesh.geometry.dispose();
    mesh.material.dispose();
  }
  return canvas;
}
