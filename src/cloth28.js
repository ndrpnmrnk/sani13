// Полы плаща. Сетка точек 12×10 на каждую полу считается в luch28.js и лежит в текстуре. Каждая вершина модели знает своё место на выкройке (cu: вдоль, вниз, наружу) и нормаль в осях ткани (cn),
// а шейдер кладёт её на гладкую поверхность через ближайшие 16 точек. Поэтому швы, пуговицы и карманы гнутся вместе с тканью. DRAPE подменяет LIMB у деталей из CLOTH
import { PO, R0, A0 } from './luch28d.js';
export const CNU = 12, CNV = 10, CSL = 4, CLOTH = /^pola[LR]$/;
// точка выкройки в покое: g=1 левая пола, -1 правая; w от борта к спине, v сверху вниз. Ось x вперёд, y вверх, z вправо
export function rest(g, w, v, o = [0, 0, 0]) { const a = A0(v) + (PO.bk - A0(v)) * w, r = R0(v) + (g < 0 ? .007 : 0); o[0] = r * Math.cos(a) * PO.ex; o[1] = PO.zt - (PO.zt - PO.zb) * v; o[2] = -g * r * Math.sin(a) * PO.ey; return o; }
const nrm = a => { const l = Math.hypot(...a) || 1; return a.map(q => q / l); }, cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export function tailor(name, P, N, n) {   // раскладывает вершины модели по выкройке
  const g = name === 'polaL' ? 1 : -1, cu = new Float32Array(n * 3), cn = new Float32Array(n * 3), e = .002, sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  for (let i = 0; i < n; i++) {
    const x = P[i * 3] / PO.ex, y = P[i * 3 + 1], z = -g * P[i * 3 + 2] / PO.ey; let a = Math.atan2(z, x); if (a < -1.2) a += 6.28318; const v = (PO.zt - y) / (PO.zt - PO.zb), w = (a - A0(v)) / (PO.bk - A0(v)), d = Math.hypot(x, z) - R0(v) - (g < 0 ? .007 : 0);
    const T = nrm(sub(rest(g, w + e, v), rest(g, w - e, v))), B = sub(rest(g, w, v + e), rest(g, w, v - e)), Q = nrm(cr(T, B)), C = cr(Q, T), m = [N[i * 3], N[i * 3 + 1], N[i * 3 + 2]]; cu[i * 3] = w * (CNU - 1); cu[i * 3 + 1] = v * (CNV - 1); cu[i * 3 + 2] = -g * d; cn[i * 3] = dot(m, T); cn[i * 3 + 1] = dot(m, C); cn[i * 3 + 2] = dot(m, Q);
  } return [cu, cn];
}
export const DRAPE = /* glsl */`attribute vec4 bd; attribute vec3 cu,cn; uniform sampler2D uCl;
vec3 cl0(int i,int j){ return texelFetch(uCl,ivec2(i,j+int(bd.x+.5)),0).xyz; }
vec3 cl1(int i,int j){ return i<0?2.*cl0(0,j)-cl0(1,j):i>${CNU - 1}?2.*cl0(${CNU - 1},j)-cl0(${CNU - 2},j):cl0(i,j); }
vec3 cl2(int i,int j){ return j<0?2.*cl1(i,0)-cl1(i,1):j>${CNV - 1}?2.*cl1(i,${CNV - 1})-cl1(i,${CNV - 2}):cl1(i,j); }
vec4 cw(float f){ return .5*vec4(-f+2.*f*f-f*f*f,2.-5.*f*f+3.*f*f*f,f+4.*f*f-3.*f*f*f,-f*f+f*f*f); }
vec4 cv(float f){ return .5*vec4(-1.+4.*f-3.*f*f,-10.*f+9.*f*f,1.+8.*f-9.*f*f,-2.*f+3.*f*f); }
void drp(out vec3 c,out mat3 F){ int i=int(clamp(floor(cu.x),0.,${CNU - 2}.)),j=int(clamp(floor(cu.y),0.,${CNV - 2}.)); float f=cu.x-float(i),g=cu.y-float(j); vec4 a=cw(f),da=cv(f),b=cw(g),db=cv(g); c=vec3(0.); vec3 T=vec3(0.),B=vec3(0.);
  for(int q=0;q<4;q++){ vec3 r=vec3(0.),e=vec3(0.); for(int k=0;k<4;k++){ vec3 p=cl2(i+k-1,j+q-1); r+=p*a[k]; e+=p*da[k]; } c+=r*b[q]; T+=e*b[q]; B+=r*db[q]; } T=normalize(T+vec3(1e-6)); vec3 N=normalize(cross(T,B)+vec3(1e-7)); F=mat3(T,cross(N,T),N); }
vec3 lb(vec3 p){ vec3 c; mat3 F; drp(c,F); return c+F[2]*cu.z; } vec3 ln(vec3 p,vec3 n){ vec3 c; mat3 F; drp(c,F); return F*cn; }`;
