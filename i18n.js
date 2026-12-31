/* deutsch ist die quelle im html, englisch wird drübergelegt */
const EN={
'ausprobieren':'try it','features':'features','ai':'ai','holen':'get it',
'dein windows.':'your windows.','nur auf zack.':'just zackier.',
'mac-look, dock und dynamic island für windows 10 und 11.':'mac look, dock and dynamic island for windows 10 and 11.',
'joshos installer laden':'download joshos installer','erst ausprobieren':'try it first',
'fass es an.':'touch it.',
'widgets ziehen und werfen, übers dock fahren, oben auf die insel klicken.':'drag and throw the widgets, hover the dock, click the island up top.',
'datei':'file','fenster':'window','⌕ suche':'⌕ search','alt + leertaste':'alt + space',
'alles drin.':"it's all in there.",
'der ganze look':'the whole look','menüleiste, dock, launchpad, hot corner, themes, liquid glass.':'menu bar, dock, launchpad, hot corner, themes, liquid glass.',
'kontrollzentrum':'control center','wlan, bluetooth, ton, fokus. ein klick.':'wi-fi, bluetooth, sound, focus. one click.',
'lyrics in der insel':'lyrics in the island','mit apple music und spotify.':'with apple music and spotify.',
'dock mit vergrößerung':'dock with magnification','inklusive downloads-fächer.':'including the downloads fan.',
'widgets':'widgets','uhr, kalender, musik, ringe, speicher, notiz.':'clock, calendar, music, rings, storage, note.',
'anrufe':'calls','läuft oben mit, mute direkt daneben.':'shows up top, mute right next to it.',
'suche mit rechnen & einheiten':'search with math & units','zwischenablage-verlauf':'clipboard history','quick look auf leertaste':'quick look on space',
'mission control':'mission control','schnelle notizen & erinnerungen':'quick notes & reminders','fenster parken':'window shelf',
'text aus screenshots kopieren':'copy text from screenshots','fokus-modus':'focus mode','wrapped':'wrapped','umzug: c: freiräumen':'mover: free up c:',
'deutsch & englisch':'german & english','ladescreen-themes':'loading screen themes',
'deine ai hat ne eigene insel.':'your ai gets its own island.',
'claude oder codex arbeiten, du zockst. oben siehst du den stand und antwortest per klick.':'claude or codex work, you game. check progress up top and answer with a click.',
'hol dir zack.':'get zack.','lad den joshos installer, start ihn und klick bei zack auf installieren.':'download the joshos installer, run it and hit install on zack.',
'joshos.exe laden':'download joshos.exe',
'dev build, noch wackelig. die exe ist nicht signiert, windows warnt deshalb beim start. mit mac-skin wird die windows-taste neu belegt. getestet nur auf windows 11.':'dev build, still shaky. the exe is not signed, so windows warns you on launch. the mac skin remaps the windows key. only tested on windows 11.',
'alle releases':'all releases','quellcode auf github':'source on github','sha-256 vom installer':'installer sha-256',
'da geht noch mehr.':"there's more.",
'joshos hält sich selbst aktuell. und wenn du willst, lädst du darüber auch andere programme, ganz nach bedarf.':'joshos keeps itself up to date. and if you like, you can grab other programs through it too, whenever you need them.',
'thermik-sim für msfs: aufwinde zum kreisen mit radar':'thermal sim for msfs: updrafts to circle in, with radar',
'pixel-puzzle: straßen stapeln, bis der verkehr fließt':'pixel puzzle: stack roads until traffic flows',
'programme von c: auf eine andere platte schieben':'move programs from c: to another drive',
'WT9 Dynamic D-MHIJ für Microsoft Flight Simulator':'WT9 Dynamic D-MHIJ for Microsoft Flight Simulator',
'zack ist ein eigenes projekt von laendspotter. nicht von apple oder microsoft.':'zack is an independent project by laendspotter. not by apple or microsoft.',
'joshos installer holen':'get joshos installer','ai insel':'ai island'};
let lang=(navigator.language||'de').startsWith('de')?'de':'en';
try{lang=localStorage.getItem('lang')||lang}catch{}
const tr=s=>lang==='en'&&EN[s]||s;
function translate(root=document.body){
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
  for(let n;n=w.nextNode();){
    const de=n._de??n.nodeValue,key=de.trim().replace(/\s+/g,' ');
    if(!EN[key])continue;
    n._de=de;n.nodeValue=lang==='en'?de.replace(de.trim(),EN[key]):de;
  }
}
function setLang(l){
  lang=l;try{localStorage.setItem('lang',l)}catch{}
  document.documentElement.lang=l;
  document.title=l==='en'?'zack. your windows, just prettier.':'zack. dein windows, nur schöner.';
  document.querySelector('meta[name=description]').content=l==='en'?'mac look and dynamic island for windows.':'mac-look und dynamic island für windows.';
  document.querySelector('#q').placeholder=l==='en'?'search or calculate: 20% of 80, sqrt 144, 2^10':'suchen oder rechnen: 20% von 80, wurzel 144, 2^10';
  const b=document.querySelector('#lang');b.textContent=l==='en'?'DE':'EN';b.setAttribute('aria-label',l==='en'?'auf deutsch wechseln':'switch to english');
  translate();
}
