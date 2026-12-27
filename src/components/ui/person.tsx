import type { ReactNode } from "react";

type Hair = "short" | "quiff" | "buzz" | "curly" | "afro" | "bob" | "long" | "bun" | "pony" | "braid" | "hijab" | "turban" | "cap" | "beanie";
type Prop = "none" | "laptop" | "megaphone" | "camera" | "clipboard" | "mug" | "phone" | "pencil" | "book";
type Colour = "brand" | "sky" | "amber" | "brick" | "ink" | "white";
export type Look = {
  skin: number; // 0 to 5, light to dark
  hair: Hair;
  hairColour: number; // black, dark brown, auburn, silver, amber cloth, blue cloth, brick cloth
  top: "tee" | "hoodie" | "shirt" | "blazer" | "turtleneck" | "stripes" | "kurta";
  fill: Colour; // the clothes
  colour: Exclude<Colour, "ink">; // the backdrop
  face: "smile" | "grin" | "flat";
  beard?: "full" | "goatee" | "moustache" | "stubble";
  extras?: ("round" | "square" | "headset" | "earrings")[];
  prop: Prop;
  tilt: number; // degrees the head leans
};

const INK = "#0b1626";
const SKIN = ["#f6d3bd", "#eab994", "#d59a6e", "#b97a4e", "#935a37", "#6b3f28"];
const LIP = ["#c9685a", "#b9574a", "#a24a3c", "#87392e", "#6b2a22", "#4a1c18"];
const HAIR = ["#151922", "#3d2620", "#8a3d22", "#b9c1cc", "#ffb224", "#0673f9", "#f07a57"];
const CLOTH: Record<Colour, string> = { brand: "#0673f9", sky: "#a9d0ff", amber: "#ffb224", brick: "#f07a57", ink: "#16233a", white: "#ffffff" };

const HEAD = "M98 158C96 104 120 84 160 84C200 84 224 104 222 158C221 206 200 246 160 246C120 246 99 206 98 158Z";
// Runs on below the picture, so a person can stand behind another
const BODY = "M8 640V420C8 336 52 306 122 292L198 292C268 306 312 336 312 420V640Z";
const CROWN = "M94 170C82 96 112 66 160 66C208 66 238 96 226 170C222 146 214 130 204 120";

const dots = (list: [x: number, y: number, r: number][]) => list.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} />);

// Hair has a part behind the head and a part in front of it
const HAIRS: Record<Hair, { back?: ReactNode; front?: ReactNode }> = {
  short: { front: <path d={`${CROWN}C178 128 138 124 116 118C104 130 98 146 94 170Z`} /> },
  quiff: { front: <path d="M95 168C86 124 92 96 110 88C104 60 168 38 214 66C240 82 236 128 226 168C222 146 216 134 208 126C176 132 146 122 128 108C112 122 100 142 95 168Z" /> },
  buzz: { front: <path d="M97 158C94 100 122 78 160 78C198 78 226 100 223 158C218 132 206 114 190 110C170 106 150 106 130 110C114 114 102 132 97 158Z" opacity=".82" /> },
  curly: { front: <g>{dots([[104, 128, 22], [112, 98, 25], [140, 78, 27], [172, 74, 28], [202, 92, 26], [218, 122, 22], [148, 100, 22], [180, 102, 21], [98, 152, 14], [223, 148, 14]])}</g> },
  afro: { back: <g>{dots([[160, 116, 88], [92, 118, 34], [228, 118, 34], [112, 62, 34], [208, 62, 34], [160, 44, 36], [84, 160, 24], [236, 160, 24]])}</g>, front: <path d="M98 150C100 112 124 94 160 94C196 94 220 112 222 150C234 100 214 70 160 70C106 70 86 100 98 150Z" /> },
  bob: { back: <path d="M160 58C92 58 76 108 78 168C79 212 74 236 88 250C108 262 212 262 232 250C246 236 241 212 242 168C244 108 228 58 160 58Z" />, front: <path d="M93 176C84 108 108 64 160 64C212 64 236 108 227 176C222 150 218 138 212 130L108 130C102 138 98 150 93 176Z" /> },
  long: { back: <path d="M160 56C88 56 78 116 78 178C78 244 58 292 66 334C96 356 224 356 254 334C262 292 242 244 242 178C242 116 232 56 160 56Z" />, front: <path d="M92 184C82 108 110 62 160 62C210 62 238 108 228 184C222 142 198 112 164 92C136 112 100 134 92 184Z" /> },
  bun: { back: <circle cx="168" cy="42" r="34" />, front: <path d="M95 164C86 98 116 66 160 66C204 66 234 98 225 164C216 128 190 104 160 104C130 104 104 128 95 164Z" /> },
  pony: { back: <path d="M206 66C262 56 286 112 270 170C262 206 274 226 262 246C236 238 230 200 236 168C240 134 228 110 200 100Z" />, front: <path d="M95 164C86 98 116 64 160 64C204 64 234 98 225 164C214 122 186 100 146 100C124 112 104 130 95 164Z" /> },
  braid: { back: <path d="M160 58C94 58 82 112 84 176C86 214 82 228 92 238L228 238C238 228 234 214 236 176C238 112 226 58 160 58Z" />, front: <><path d="M92 180C82 106 110 62 160 62C210 62 238 106 228 180C220 138 198 110 160 92C122 110 100 138 92 180Z" /><g stroke={INK} strokeOpacity=".25" strokeWidth="2">{[0, 1, 2, 3, 4].map((i) => <ellipse key={i} cx={236 - i * 3 + (i % 2) * 6} cy={226 + i * 27} rx={19 - i * 1.6} ry="17" />)}</g></> },
  hijab: {
    back: <path d="M160 52C86 52 70 116 74 184C76 236 58 268 48 318C96 366 224 366 272 318C262 268 244 236 246 184C250 116 234 52 160 52Z" />,
    front: <><path fillRule="evenodd" d="M160 54C96 54 80 112 82 180C83 236 104 292 160 292C216 292 237 236 238 180C240 112 224 54 160 54ZM160 98C194 98 212 122 211 164C210 206 192 238 160 238C128 238 110 206 109 164C108 122 126 98 160 98Z" /><path d="M86 252C122 306 196 312 250 268L262 312C206 352 116 344 66 300Z" /><path d="M96 262C136 304 200 304 246 276" fill="none" stroke={INK} strokeOpacity=".22" strokeWidth="3" /></>,
  },
  turban: { front: <><path d="M88 146C68 84 104 32 162 32C222 32 254 84 232 146C214 118 190 106 160 128C130 106 106 118 88 146Z" /><path d="M96 116C124 76 164 58 214 54M106 128C136 92 180 74 232 82M160 126C182 104 208 98 236 112" fill="none" stroke={INK} strokeOpacity=".25" strokeWidth="3.5" strokeLinecap="round" /></> },
  cap: { back: <path d="M94 140C90 186 98 196 102 200L108 130ZM226 140C230 186 222 196 218 200L212 130Z" fill={HAIR[0]} />, front: <><path d="M92 128C90 78 118 56 160 56C202 56 230 78 228 128Z" /><path d="M86 122C130 104 214 104 270 128C278 136 270 144 258 142C204 130 140 128 92 136C82 136 80 126 86 122Z" /><path d="M160 57V108" stroke={INK} strokeOpacity=".22" strokeWidth="3" /></> },
  beanie: { back: <path d="M94 140C88 186 96 206 100 214L110 130ZM226 140C232 186 224 206 220 214L210 130Z" fill={HAIR[0]} />, front: <><path d="M92 122C88 64 120 40 160 40C200 40 232 64 228 122Z" /><rect x="84" y="106" width="152" height="32" rx="14" /><path d="M106 110V134M124 110V134M142 110V134M160 110V134M178 110V134M196 110V134M214 110V134" stroke={INK} strokeOpacity=".25" strokeWidth="3" /></> },
};

const BEARDS = {
  full: <path d="M97 166C98 226 122 264 160 264C198 264 222 226 223 166C214 186 200 192 186 190C172 184 148 184 134 190C120 192 106 186 97 166ZM140 206C152 200 168 200 180 206C176 222 144 222 140 206Z" fillRule="evenodd" />,
  goatee: <path d="M136 200C146 192 174 192 184 200C188 232 176 254 160 254C144 254 132 232 136 200ZM144 206C154 202 166 202 176 206C172 219 148 219 144 206Z" fillRule="evenodd" />,
  moustache: <path d="M160 192C146 186 130 194 124 206C140 208 152 206 160 200C168 206 180 208 196 206C190 194 174 186 160 192Z" />,
  stubble: <path d="M98 172C100 224 124 250 160 250C196 250 220 224 222 172C212 192 200 196 186 192C172 188 148 188 134 192C120 196 108 192 98 172Z" opacity=".22" />,
};

function Top({ kind, cloth, skin }: { kind: Look["top"]; cloth: string; skin: string }) {
  const line = { fill: "none", stroke: INK, strokeOpacity: 0.28, strokeWidth: 3, strokeLinecap: "round" as const };
  const base = <path d={BODY} fill={cloth} />;
  if (kind === "turtleneck") return <>{base}<path d="M122 262C140 272 180 272 198 262L204 304C180 318 140 318 116 304Z" fill={cloth} /><path d="M120 284C142 296 178 296 200 284" {...line} /></>;
  if (kind === "hoodie") return <>{base}<path d="M100 298C104 262 130 276 160 298C190 276 216 262 220 298C214 330 186 342 160 346C134 342 106 330 100 298Z" fill={cloth} /><path d="M100 298C106 330 134 342 160 346C186 342 214 330 220 298" {...line} /><path d="M142 338V384M178 338V380" stroke="#fff" strokeWidth="5" strokeLinecap="round" /></>;
  if (kind === "shirt") return <>{base}<path d="M124 288L160 326L118 344L102 298Z M196 288L160 326L202 344L218 298Z" fill={cloth} stroke={INK} strokeOpacity=".28" strokeWidth="3" strokeLinejoin="round" /><path d="M160 326V420" {...line} />{dots([[168, 360, 3.4], [168, 394, 3.4]])}</>;
  if (kind === "blazer") return <><path d={BODY} fill="#fff" />{<path d="M8 640V420C8 336 52 306 122 290L160 392L198 290C268 306 312 336 312 420V640Z" fill={cloth} />}<path d="M122 290L92 330L118 340L106 356L160 420L160 392ZM198 290L228 330L202 340L214 356L160 420L160 392Z" fill={cloth} stroke={INK} strokeOpacity=".3" strokeWidth="3" strokeLinejoin="round" /></>;
  if (kind === "kurta") return <>{base}<path d="M118 292C130 316 190 316 202 292" fill={skin} /><path d="M118 292C130 316 190 316 202 292M150 312V400H170V312" {...line} strokeOpacity=".45" />{dots([[160, 334, 3.2], [160, 356, 3.2], [160, 378, 3.2]])}</>;
  return <>
    {base}
    {kind === "stripes" && <path d="M30 352C110 330 210 330 290 352M12 384C104 360 216 360 308 384M8 414C104 392 216 392 312 414" fill="none" stroke={INK} strokeWidth="9" strokeOpacity=".85" />}
    <path d="M118 291C128 322 192 322 202 291" fill={skin} stroke={INK} strokeOpacity=".28" strokeWidth="4" />
  </>;
}

// What they carry, with the hand that holds it
function Carried({ prop, skin }: { prop: Prop; skin: string }) {
  const hand = (x: number, y: number) => <path d={`M${x - 20} ${y + 4}C${x - 22} ${y - 14} ${x + 20} ${y - 16} ${x + 22} ${y + 2}C${x + 24} ${y + 22} ${x - 16} ${y + 24} ${x - 20} ${y + 4}Z M${x - 14} ${y + 2}H${x + 14} M${x - 13} ${y + 10}H${x + 12}`} fill={skin} stroke={INK} strokeOpacity=".3" strokeWidth="2.5" />;
  switch (prop) {
    case "laptop": return <><rect x="70" y="336" width="180" height="100" rx="10" fill="#d5dce6" stroke={INK} strokeWidth="3" /><path d="M148 372h24v24h-24z" fill="#0673f9" />{hand(70, 388)}{hand(250, 388)}</>;
    case "megaphone": return <><g transform="rotate(-14 244 330)"><path d="M212 318L278 280V384L212 350Z" fill="#fff" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" /><rect x="188" y="316" width="28" height="36" rx="6" fill="#ffb224" stroke={INK} strokeWidth="3.5" /><path d="M278 276V388" stroke={INK} strokeWidth="8" strokeLinecap="round" /></g>{hand(224, 372)}</>;
    case "camera": return <><rect x="104" y="326" width="112" height="74" rx="12" fill={INK} /><rect x="138" y="312" width="44" height="20" rx="5" fill={INK} /><circle cx="160" cy="364" r="29" fill="#d5dce6" /><circle cx="160" cy="364" r="19" fill="#0673f9" /><circle cx="167" cy="357" r="5" fill="#fff" />{hand(102, 372)}{hand(218, 372)}</>;
    case "clipboard": return <><g transform="rotate(8 236 350)"><rect x="190" y="304" width="88" height="116" rx="8" fill="#f07a57" stroke={INK} strokeWidth="3" /><rect x="199" y="318" width="70" height="104" fill="#fff" /><rect x="216" y="296" width="36" height="16" rx="5" fill={INK} /><path d="M208 340H258M208 356H258M208 372H242" stroke={INK} strokeWidth="4" strokeLinecap="round" /></g>{hand(196, 382)}</>;
    case "mug": return <><path d="M248 334C276 330 276 372 248 368" fill="none" stroke={INK} strokeWidth="9" /><path d="M192 322H250V376C250 388 242 392 232 392H210C200 392 192 388 192 376Z" fill="#fff" stroke={INK} strokeWidth="3.5" /><path d="M209 344h24v24h-24z" fill="#0673f9" /><path d="M210 310C206 300 216 296 212 286M230 310C226 300 236 296 232 286" fill="none" stroke={INK} strokeOpacity=".4" strokeWidth="4" strokeLinecap="round" />{hand(196, 374)}</>;
    case "phone": return <><g transform="rotate(-10 236 340)"><rect x="208" y="290" width="56" height="102" rx="11" fill={INK} /><rect x="214" y="298" width="44" height="82" rx="4" fill="#a9d0ff" /><path d="M222 314h28M222 326h20" stroke={INK} strokeWidth="4" strokeLinecap="round" /></g>{hand(234, 384)}</>;
    case "pencil": return <><g transform="rotate(20 240 330)"><rect x="228" y="262" width="22" height="118" fill="#ffb224" stroke={INK} strokeWidth="3" /><path d="M228 262L239 234L250 262Z" fill="#f6d3bd" stroke={INK} strokeWidth="3" strokeLinejoin="round" /><path d="M235 244L239 234L243 244Z" fill={INK} /><rect x="228" y="372" width="22" height="16" fill="#f07a57" stroke={INK} strokeWidth="3" /></g>{hand(230, 352)}</>;
    case "book": return <><path d="M80 344C110 332 140 336 160 350C180 336 210 332 240 344V424H80Z" fill="#fff" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" /><path d="M160 350V420M96 362C112 356 130 358 146 366M96 380C112 374 130 376 146 384M174 366C190 358 208 356 224 362M174 384C190 376 208 374 224 380" fill="none" stroke={INK} strokeOpacity=".55" strokeWidth="3.5" strokeLinecap="round" />{hand(78, 392)}{hand(242, 392)}</>;
    default: return null;
  }
}

// A flat portrait in the site's colours. The dotted shade is the same print texture as the shaders.
function Drawing({ look, id }: { look: Look; id: string }) {
  const skin = SKIN[look.skin];
  const hair = HAIR[look.hairColour];
  const has = (e: NonNullable<Look["extras"]>[number]) => look.extras?.includes(e);
  const covered = look.hair === "hijab";
  const beard = look.hairColour > 3 ? HAIR[0] : hair;
  const { back, front } = HAIRS[look.hair];
  const glasses = { fill: "#fff", fillOpacity: 0.25, stroke: INK, strokeWidth: 5 };
  return (
    <>
      <defs>
        <pattern id={`${id}-d`} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="3.5" cy="3.5" r="1.9" fill={INK} /></pattern>
        <clipPath id={`${id}-h`}><path d={HEAD} /></clipPath>
        <clipPath id={`${id}-b`}><path d={BODY} /></clipPath>
      </defs>
      <g transform={`rotate(${look.tilt} 160 250)`} fill={hair}>{back}</g>
      <path d="M130 214H190V292C184 312 136 312 130 292Z" fill={skin} />
      <path d="M130 238C146 262 174 262 190 238V262C172 280 148 280 130 262Z" fill={INK} opacity=".2" />
      <Top kind={look.top} cloth={CLOTH[look.fill]} skin={skin} />
      <path d="M214 280C250 320 250 380 226 420V640H320V280Z" clipPath={`url(#${id}-b)`} fill={`url(#${id}-d)`} opacity=".4" />
      <g transform={`rotate(${look.tilt} 160 250)`}>
        {!covered && <g fill={skin}><ellipse cx="97" cy="168" rx="12" ry="18" /><ellipse cx="223" cy="168" rx="12" ry="18" /></g>}
        <path d={HEAD} fill={skin} />
        <path d="M190 80C206 140 200 206 164 250H230V80Z" clipPath={`url(#${id}-h)`} fill={`url(#${id}-d)`} opacity=".34" />
        {look.beard && <g fill={beard}>{BEARDS[look.beard]}</g>}
        <g fill="none" stroke={INK} strokeLinecap="round">
          <path d="M122 143C128 137 138 137 144 141M176 141C182 137 192 137 198 143" strokeWidth="6" stroke={look.hairColour === 3 ? "#6d7786" : INK} />
          <path d="M161 164C166 176 168 182 158 184" strokeWidth="4" strokeOpacity=".55" />
        </g>
        <ellipse cx="134" cy="162" rx="5.5" ry="6.5" fill={INK} /><ellipse cx="186" cy="162" rx="5.5" ry="6.5" fill={INK} />
        {look.face === "grin" && <path d="M138 203C150 207 170 207 182 203C180 226 140 226 138 203Z" fill="#fff" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />}
        {look.face === "smile" && <path d="M142 207C152 217 168 217 178 207" fill="none" stroke={LIP[look.skin]} strokeWidth="6" strokeLinecap="round" />}
        {look.face === "flat" && <path d="M146 210H175" stroke={LIP[look.skin]} strokeWidth="6" strokeLinecap="round" />}
        <g fill={hair}>{front}</g>
        {has("round") && <g {...glasses}><circle cx="134" cy="162" r="22" /><circle cx="186" cy="162" r="22" /><path d="M156 160C158 156 162 156 164 160M112 158L98 154M208 158L222 154" fill="none" /></g>}
        {has("square") && <g {...glasses}><rect x="110" y="145" width="44" height="34" rx="8" /><rect x="166" y="145" width="44" height="34" rx="8" /><path d="M154 158H166M110 156L98 153M210 156L222 153" fill="none" /></g>}
        {has("earrings") && <g fill="#ffb224" stroke={INK} strokeWidth="2"><circle cx="93" cy="194" r="7" /><circle cx="227" cy="194" r="7" /></g>}
        {has("headset") && <><path d="M92 158C84 84 118 54 160 54C202 54 236 84 228 158" fill="none" stroke={INK} strokeWidth="9" /><rect x="78" y="146" width="24" height="46" rx="11" fill="#ffb224" stroke={INK} strokeWidth="4" /><rect x="218" y="146" width="24" height="46" rx="11" fill="#ffb224" stroke={INK} strokeWidth="4" /><path d="M90 192C92 220 108 228 132 226" fill="none" stroke={INK} strokeWidth="5" /><circle cx="134" cy="226" r="7" fill={INK} /></>}
      </g>
      <Carried prop={look.prop} skin={skin} />
    </>
  );
}

const VIEW = "0 0 320 420";

export function Person({ look, id, className = "" }: { look: Look; id: string; className?: string }) {
  return <svg aria-hidden viewBox={VIEW} className={className}><Drawing look={look} id={id} /></svg>;
}

// Draws each person once for a page that shows them several times with <PersonUse>
export function PersonSprite({ people }: { people: { id: string; look: Look }[] }) {
  return (
    <svg aria-hidden width="0" height="0" className="absolute">
      {people.map((p) => <symbol key={p.id} id={p.id} viewBox={VIEW} overflow="visible"><Drawing look={p.look} id={p.id} /></symbol>)}
    </svg>
  );
}
export const PersonUse = ({ id, className = "" }: { id: string; className?: string }) => <svg aria-hidden viewBox={VIEW} overflow="visible" className={className}><use href={`#${id}`} /></svg>;
