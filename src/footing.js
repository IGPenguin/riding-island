// A horse stands on the ground, not in front of it. The light of the sky comes from all around, so a pale horse used to be as bright under the belly and between the legs as on its back, most of all
// under clouds, when there are no real shadows. Now each part gets as much of it as its own body and the dark ground below let through. A few sums per dot of the coat, no picture, no pass.
/** belly: how much of the sky's light is left under the trunk, legs: between the legs, neck: under throat and jaw, low: down at the hooves */
export const FOOTING = { belly: .36, legs: .48, neck: .62, low: .68 };
const f = v => v.toFixed(3);
/** vBind (horse.js) is the place on the horse as it was modelled, in metres: hooves at 0, belly at 1, withers at 1.6 */
const SHADE = () => { const { belly, legs, neck, low } = FOOTING; return `{vec3 b=vBind;float dn=smoothstep(.25,-.85,dot(normal,viewMatrix[1].xyz)),ax=abs(b.x),trunk=smoothstep(1.32,.98,b.y)*smoothstep(.72,.90,b.y)*smoothstep(1.02,.80,b.z),leg=smoothstep(1.12,.86,b.y);
float o=mix(1.,${f(belly)},dn*smoothstep(1.45,1.10,b.y)*smoothstep(.62,.86,b.y));o*=mix(1.,${f(legs)},leg*smoothstep(.17,.045,ax)*smoothstep(.18,.62,b.y));o*=mix(1.,.80,trunk*(1.-dn)*smoothstep(1.24,1.02,b.y));
o*=mix(1.,${f(neck)},dn*smoothstep(1.24,1.42,b.y)*smoothstep(.62,.82,b.z));o*=mix(${f(low)},1.,smoothstep(.02,.70,b.y));reflectedLight.indirectDiffuse*=o;reflectedLight.indirectSpecular*=o*o;}`; };
export function grounded(H) {
  const m = H.coat.material, old = m.onBeforeCompile, key = m.customProgramCacheKey(); m.onBeforeCompile = (s, r) => { old.call(m, s, r); s.fragmentShader = s.fragmentShader.replace('#include <aomap_fragment>', '#include <aomap_fragment>\n' + SHADE()); }; m.customProgramCacheKey = () => key + 'g'; return H;
}
