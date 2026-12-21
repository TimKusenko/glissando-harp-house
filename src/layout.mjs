const paths={
 arrow:'M3 12h18m-7-7 7 7-7 7', up:'M5 19 19 5M6 5h13v13',
 bag:'M4 7h16l1 14H3L4 7Zm5 2V5a3 3 0 0 1 6 0v4',
 sound:'M2 11v2m4-6v10m4-14v18m4-15v12m4-10v8m4-5v2',
 down:'M6 9l6 6 6-6',menu:'M2 8h20M2 16h20',close:'M4 4l16 16M4 20 20 4'
}
const icon=k=>`<svg class="icon ${k}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[k]}"/></svg>`
const logo=`<a class="brand" href="/" aria-label="Glissando Startseite"><img src="/harfe.svg" width="46" height="54" alt="">Glissando</a>`
const groups={
 Harfen:{harfen:'Harfen entdecken',portfolio:'Portfolio',harfentypen:'Harfentypen',mietprogramm:'Harfe mieten',preislisten:'Preislisten'},
 'Service':{service:'Service & Werkstatt',beratung:'Wissen & Beratung','harfe-lernen':'Harfe lernen',kurse:'Harfenkurse',besaitungen:'Besaitungen','erste-hilfe':'Erste Hilfe',ankauf:'Ankauf',finanzierung:'Finanzierung'},
 'Über uns':{'ueber-uns':'Über Glissando',team:'Unser Team',ausstellung:'Ausstellung',kunden:'Unsere Kunden',ferienhaus:'Ferienhaus'}
}
const links=g=>Object.entries(g).map(([k,v])=>`<a href="/${k}">${v}</a>`).join('')
const nav=Object.entries(groups).map(([title,g],i)=>`<details><summary>${title}${icon('down')}</summary><div>${links(g)}</div></details>${i===0?'<a href="/harfenbau">Manufaktur</a>':''}`).join('')
const phone='<a href="tel:+499172669211">09172 669211</a>'
export const header=`<header>${logo}<nav aria-label="Hauptmenü" id="menue">${nav}<a class="shop-link" href="/shop">${icon('bag')}Shop</a></nav>
<a href="/kontakt" class="contact">Kontakt ${icon('up')}</a>
<button id="toggle" aria-expanded="false" aria-controls="menue" aria-label="Menü öffnen">${icon('menu')}${icon('close')}</button></header>`
export const footer=`<footer><div>${logo}<p>Fachzentrum für Harfe<br>seit 1987</p></div>
${Object.entries(groups).map(([title,g],i)=>`<div><strong>${title}</strong>${links(g)}${i===0?links({harfenbau:'Manufaktur',shop:'Shop'}):''}</div>`).join('')}
<div><strong>Kontakt</strong><p>Heidecker Straße 4<br>91187 Röttenbach-Mühlstetten</p>${phone}<a href="mailto:harfe@glissando.de">harfe@glissando.de</a><a href="/kontakt">Kontakt & Anfahrt ${icon('up')}</a></div>
<div class="fine"><span>© Glissando</span>${links({impressum:'Impressum',datenschutz:'Datenschutz',agb:'AGB',widerruf:'Widerruf'})}</div></footer>`
export const band=`<section class="band"><div><span class="eyebrow">Röttenbach-Mühlstetten</span><h2>Ihre Harfe vor Ort ausprobieren.</h2><p>Vereinbaren Sie einen Termin für Ihren Besuch. Wir nehmen uns Zeit für Sie.</p></div><a class="button" href="/kontakt">Besuch planen ${icon('up')}</a></section>`
const slides=[
 ['klang','Fachzentrum für Harfe · Seit 1987','Ein Zuhause','für Ihren Klang.','Entdecken Sie handgefertigte Harfen und lassen Sie sich in unserer Ausstellung in Röttenbach persönlich beraten.','Harfen entdecken','/harfen'],
 ['werkstatt','Manufaktur Bernadette Kerscher','Vom Holz','zum Instrument.','Ahorn, Kirsche oder Nussbaum? Wählen Sie mit uns das Tonholz und die feinen Details Ihrer eigenen Harfe.','Zur Manufaktur','/harfenbau'],
 ['ausstellung','Ausstellung · Röttenbach','Viele Harfen,','Ihre Wahl.','Spielen Sie Haken- und Pedalharfen im direkten Vergleich. Für Ihren Besuch vereinbaren wir einen persönlichen Termin.','Zur Ausstellung','/ausstellung']
]
const arrows=(action)=>[-1,1].map((n,i)=>`<button class="round" data-${action}="${n}" aria-label="${action==='slide'?(i?'Nächstes Bild':'Vorheriges Bild'):(i?'Nach rechts drehen':'Nach links drehen')}">${icon('arrow')}</button>`).join('')
const hero=`<section class="hero" aria-label="Glissando entdecken" aria-roledescription="Karussell">
<div class="scenery">${slides.map(([image],i)=>`<img class="scene ${i?'':'active'}" ${i?'data-src':'fetchpriority="high" srcset="/images/klang-klein.webp 1000w, /images/klang.webp 1672w" sizes="(max-width: 700px) 140vw, 108vw" src'}="/images/${image}.webp" alt="">`).join('')}</div>
<div class="dust" aria-hidden="true"></div>
<div class="copy" aria-live="polite">
${slides.map(([,label,a,b,text,cta,url],i)=>`<div class="slide" ${i?'hidden':''}><span class="eyebrow">${label}</span>
<h${i?2:1}><span>${a}</span> <em>${b}</em></h${i?2:1}><p>${text}</p>
<div class="actions"><a class="button" href="${url}">${cta} ${icon('arrow')}</a><a class="listen" href="#klang"><span>${icon('sound')}</span>Klang erleben</a></div></div>`).join('')}
</div>
<div class="rail"><a class="scroll" href="#klang">${icon('arrow')}Weiter scrollen</a>
<div class="pager"><span class="counter">01</span><span class="track"></span>03 ${arrows('slide')}</div></div></section>`

export const studio=`<section class="studio" id="klang" aria-labelledby="spiel">
<div class="stage"><img src="/images/turmalin.webp" loading="lazy" alt="Hakenharfe Turmalin" width="281" height="500">
<div class="orbit" hidden>${arrows('turn')}</div></div>
<div class="instrument"><span class="eyebrow">Interaktives Klangmodell</span>
<h2 id="spiel">Ein Glissando<br><em>selbst spielen.</em></h2>
<p>Streichen Sie über die Töne oder spielen Sie sie einzeln. Von der langen zur kurzen Saite steigt die Tonhöhe.</p>
<div class="keys" role="group" aria-label="Töne der Harfe">${['C','D','E','F','G','A','H','C′'].map((n,i)=>`<button data-note="${i}" aria-label="Ton ${n}${i===7?' hoch':''}">${n}</button>`).join('')}</div>
<button class="play">${icon('sound')}<span>Glissando abspielen</span></button>
<small role="status">Die Töne werden digital erzeugt. Wie Ihre Harfe klingt, hören Sie vor Ort.</small></div></section>`
const models=[
 ['Turmalin','38 Saiten · Hakenharfe','Die gedrechselte Säule erinnert an eine Konzertharfe. Holz und Veredelung wählen Sie individuell.'],
 ['Beryll','35 Saiten · Hakenharfe','Runder Klangkörper und runder Hals. Ausgewogen im Klang und in verschiedenen massiven Tonhölzern erhältlich.'],
 ['Azurit','35 Saiten · Hakenharfe','Die Schwester der Beryll mit spitz zulaufendem Hals. Auf Wunsch mit breiterem Resonanzkörper.'],
 ['Jade','29 Saiten · Reiseharfe','Kompakt für unterwegs. Mit dem Ausziehfuß passen Sie die Spielhöhe an.']
]
export const collection=`<section class="collection"><span class="eyebrow">Harfenmanufaktur Bernadette Kerscher</span>
<div class="line"><h2>Aus unserer Manufaktur</h2><a href="/harfenbau">Zum Harfenbau ${icon('up')}</a></div>
<div class="models">${models.map(([name,kind,text])=>`<article><img src="/images/${name.toLowerCase()}.webp" width="281" height="500" alt="Originalaufnahme der ${name}" loading="lazy"><span class="eyebrow">${kind}</span><h3>${name}</h3><p>${text}</p><a href="/kontakt">${name} kennenlernen ${icon('up')}</a></article>`).join('')}</div></section>`
const routes=[
 ['Harfe mieten','Probieren Sie das Harfenspiel in Ihrem Alltag aus.','mietprogramm'],
 ['Schnupperkurse','Spielen Sie am Wochenende Ihre ersten Töne.','kurse'],
 ['Service & Werkstatt','Von der Regulierung bis zur Reparatur.','service'],
 ['Noten & Zubehör','Harfennoten, Saiten, Zubehör und Musik im Glissando-Shop.','shop']
]
export const home=hero+studio+collection.replace('href="/harfenbau">Zum Harfenbau','href="/portfolio">Gesamtes Portfolio')+`
<section class="story split-content"><img width="1960" height="676" loading="lazy" src="/images/ausstellung.webp" alt="Blick in die Harfenausstellung in Röttenbach">
<div><span class="eyebrow">Über Glissando</span><h2>Für die Harfe.<br><em>Für die Menschen.</em></h2>
<p>Als Harfenlehrerin suchte Bernadette Kerscher passende Instrumente für ihre Schüler. 1987 gründete sie Glissando. Seit 2000 finden Sie unsere Ausstellung und Werkstatt in Röttenbach.</p>
<a href="/ueber-uns" class="text-link">Glissando kennenlernen ${icon('up')}</a></div></section>
<section class="paths"><span class="eyebrow">Rund um Ihre Harfe</span>${routes.map(([title,text,url],i)=>`<a href="/${url}"><span>0${i+1}</span><h2>${title}</h2><p>${text}</p>${icon('up')}</a>`).join('')}</section>
<section class="reviews"><span class="eyebrow">4,9 von 5 · 72 Google-Rezensionen</span><div><blockquote>„Kompetente, freundliche Leute, große Auswahl an Noten und Instrumenten.“</blockquote>
<blockquote>„Sehr guter Harfenservice – danke für die schnelle Reparatur!“</blockquote></div><small>Auszüge aus den bereitgestellten Google-Rezensionen. Die Bewertung wird nicht live aktualisiert.</small></section>`
const info={
 impressum:['Impressum','Bernadette Kerscher · Glissando<br>Heidecker Straße 4<br>91187 Röttenbach, Deutschland','Telefon '+phone+'<br>Fax +49 3222 3942701<br><a href="mailto:harfe@glissando.de">harfe@glissando.de</a><br>Umsatzsteuer-ID DE133369300'],
 datenschutz:['Datenschutz','Diese Website wird über GitHub Pages ausgeliefert. GitHub protokolliert die IP-Adresse für Sicherheitszwecke. Bilder, Schriften und das Klangmodell werden vom selben Server geladen. <a href="https://docs.github.com/de/site-policy/privacy-policies/github-general-privacy-statement">Datenschutzerklärung von GitHub</a>. Die Töne entstehen in Ihrem Browser. Die Anwendung selbst setzt keine Cookies und verwendet keine Besucherstatistik.','Erst wenn Sie externe Links öffnen, rufen Sie die jeweilige Website auf, etwa Google Maps oder den Sage-Shop. Die verlinkten Datenschutzhinweise beziehen sich auf die bestehende Glissando-Website.'],
 agb:['Allgemeine Geschäftsbedingungen','Die Geschäftsbedingungen von Glissando können Sie direkt beim Fachzentrum nachlesen.','Bestellungen und Bezahlung erfolgen im <a href="/shop">Glissando-Shop</a>. Bitte beachten Sie die dort angezeigten Vertragsbedingungen.'],
 widerruf:['Widerruf','Zur Widerrufsbelehrung und zum Musterformular gelangen Sie über die Website von Glissando.','Für Ihre Bestellung beachten Sie bitte die mit Ihrem Vertrag übermittelten Informationen.']
}
export const legal=Object.fromEntries(Object.entries(info).map(([id,[title,lead,detail]])=>[id,`<section class="page-intro"><div class="breadcrumb"><a href="/">Startseite</a> / Glissando</div><h1>${title}</h1></section><article class="legal-content"><p>${lead}</p><p>${detail}</p><a class="button" href="https://www.glissando.de/de/${id}.php" target="_blank" rel="noopener noreferrer">${id==='widerruf'?'Widerrufsbelehrung':id==='agb'?'AGB':title} auf glissando.de ${icon('up')}</a></article>`]))

