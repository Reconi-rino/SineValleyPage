
/* Screen texture coordinates projected through the hero render's orthographic camera.
   Positions below use the original screenArt() pixel grids in design/app-studio/model.js. */
const screens = {
  desktop: 'matrix(.94768 .20316 -.02283 .93788 923.99257 101.2238)',
  tablet: 'matrix(.50115 .10972 -.09019 .50525 553.58494 872.57474)',
  phone: 'matrix(.36665 .0612 -.02897 .38367 355.04603 1051.26934)',
};

function playhead(x:number, y:number, width:number, height:number) {
  return `<g transform="translate(${x} ${y})"><g class="hero-playhead" style="--travel:${width}px">
    <rect width="${width/16-3}" height="${height}" fill="#ff8a45" opacity=".33"/>
    <path d="M1 0V${height}" stroke="#ffc59c" stroke-width="3"/></g></g>`;
}

function eqDisplay(x:number, y:number, width:number, height:number) {
  return `<svg x="${x}" y="${y}" width="${width}" height="${height}" viewBox="0 0 240 76" preserveAspectRatio="none">
    <rect width="240" height="76" fill="#212422"/>
    <path d="M30 0v76m30-76v76m30-76v76m30-76v76m30-76v76m30-76v76m30-76v76 M0 19h240M0 38h240M0 57h240" fill="none" stroke="#3a3e39" stroke-width=".65"/>
    <path class="hero-response" d="M0 45 C32 49 51 14 72 29 S112 40 140 33 S193 55 240 39" stroke="#f96920" fill="none" stroke-width="1.6"/>
  </svg>`;
}

function meters(){
  return [0,1].map(channel=>{
    const rows=Array.from({length:15},(_,i)=>
      `<rect x="0" y="${(14-i)*19}" width="22" height="13" fill="${i>=9?'#ef691f':'var(--hero-meter-ink)'}"/>`).join('');
    return `<g transform="translate(${1065+31*channel} 218)">
      <rect width="22" height="279" fill="var(--hero-meter-bed)"/>
      <g class="hero-meter hero-meter-${channel}">${rows}</g></g>`;
  }).join('');
}

// Two halves of the smoked screen glass open from the centreline on power-up.
function wakeGlass(width:number, height:number, delay:number) {
  const half = height / 2;
  return `<g class="hero-wake" style="--wake-delay:${delay}ms">
    <rect class="wake-upper" width="${width}" height="${half + .5}"/>
    <rect class="wake-lower" y="${half}" width="${width}" height="${half}"/>
    <path class="wake-line" d="M0 ${half}H${width}" stroke-width="3"/>
  </g>`;
}

export function heroSignals():string {
  return `<svg class="hero-signals" viewBox="0 0 2400 1600" aria-hidden="true" focusable="false">
    <defs><mask id="app-phone-occlusion" maskUnits="userSpaceOnUse" x="0" y="0" width="2400" height="1600">
      <rect width="2400" height="1600" fill="white"/>
      <rect transform="${screens.phone}" x="-48" y="-38" width="560" height="1007" rx="24" fill="black"/>
    </mask></defs>
    <path class="hero-cable-pulse" pathLength="1" d="M1221 1372 C1190 1365 1180 1360 1160 1365 S1008 1405 1014 1421 S1125 1468 1174 1463 S1169 1365 1163 1347 Q1150 1327 1122 1326"/>
    <g transform="${screens.desktop}">${eqDisplay(245,120,743,222)}${playhead(245,501,744,127)}${meters()}${wakeGlass(1200,680,370)}</g>
    <g mask="url(#app-phone-occlusion)"><g transform="${screens.tablet}">${playhead(40,554,1120,133)}${wakeGlass(1200,760,220)}</g></g>
    <g transform="${screens.phone}">${eqDisplay(24,132,432,215)}${playhead(24,756,432,115)}${wakeGlass(480,924,295)}</g>
  </svg>`;
}

