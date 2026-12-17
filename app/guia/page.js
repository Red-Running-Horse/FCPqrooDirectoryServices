// app/guia/page.js — "Guía del Viajero / Visitor's Guide" page for fcpqroo.mx
//
// Bilingual by design ("el español guía"): every copy block renders Spanish
// as the primary text and English as a clearly secondary, muted span
// (.guide-es / .guide-en). Identical proper nouns render once, outside the
// language spans. Place mentions deep-link into the map (/?lugar=<place-id>).

const guideData = {
  "@context": "https://schema.org",
  "@type": "TouristTrip",
  name: "Guía del Viajero — Felipe Carrillo Puerto 2026",
  description:
    "Guía del visitante para Felipe Carrillo Puerto, Quintana Roo: cómo llegar, qué hacer y esenciales prácticos. Visitor's guide to Felipe Carrillo Puerto.",
  touristType: ["es-MX", "en-US"],
};

const h2 = { marginTop: "2rem", fontSize: "1.3rem" };
const h3 = { marginTop: "1.4rem", fontSize: "1.05rem" };
const note = { background: "#faf3e7", padding: "0.8rem 1rem", borderRadius: "8px" };
const li = { marginBottom: "0.4rem" };

// Structured bilingual spans: ES primary, EN secondary. The l10n-* gate
// classes show only the active language (CSS keyed on <html lang>), so the
// guide renders one language per toggle state — prerendered ES-first, no
// flash on hard navigation.
const Es = ({ children }) => <span className="guide-es l10n-es" lang="es">{children}</span>;
const En = ({ children }) => <span className="guide-en l10n-en" lang="en">{children}</span>;

// Place deep link into the homepage map (/?lugar=<place-id> selects and
// focuses the place). Records without a place stay plain text.
const placeLink = (id, label) => <a href={`/?lugar=${id}`}>{label}</a>;

const Bilingual = ({ es, en }) => (
  <>
    <Es>{es}</Es>{" "}
    <En>{en}</En>
  </>
);

const ExternalLink = ({ href, children, className }) => (
  <a className={className} href={href} target="_blank" rel="noopener noreferrer">
    {children}
  </a>
);

const StepList = ({ items, start = 1 }) => (
  <ol className="guide-steps" start={start}>
    {items.map((item, index) => (
      <li key={`${start}-${index}`}>
        <Bilingual es={item.es} en={item.en} />
      </li>
    ))}
  </ol>
);

const TransportNote = ({ es, en, safety = false }) => (
  <p className={`guide-transport__note${safety ? " guide-transport__note--safety" : ""}`}>
    <Bilingual es={es} en={en} />
  </p>
);

const TransportSection = ({ number, titleEs, titleEn, children }) => {
  const id = `transporte-${String(number).padStart(2, "0")}`;
  return (
    <section id={id} className="guide-transport__section" aria-labelledby={`${id}-title`}>
      <header className="guide-transport__section-header">
        <span className="guide-transport__number" aria-hidden="true">
          {String(number).padStart(2, "0")}
        </span>
        <h4 id={`${id}-title`}>
          <Bilingual es={titleEs} en={titleEn} />
        </h4>
      </header>
      {children}
    </section>
  );
};

const LocationReference = ({ nameEs, nameEn, coordinates, href, walkingHref }) => (
  <div className="guide-location">
    <div className="guide-location__identity">
      <strong><Bilingual es={nameEs} en={nameEn} /></strong>
      <code>{coordinates}</code>
    </div>
    <div className="guide-location__links">
      {href && (
        <ExternalLink className="guide-map-link" href={href}>
          <Bilingual es="Abrir ubicación" en="Open location" />
        </ExternalLink>
      )}
      {walkingHref && (
        <ExternalLink className="guide-map-link" href={walkingHref}>
          <Bilingual es="Ruta peatonal en Google Maps" en="Walking route in Google Maps" />
        </ExternalLink>
      )}
    </div>
  </div>
);

function TransportGuide() {
  return (
    <section className="guide-transport" aria-labelledby="cancun-fcp-guide-title">
      <header className="guide-transport__hero">
        <p className="guide-transport__eyebrow">
          <Bilingual
            es="FCPQROO · Guía puerta a puerta · Xíik tech utsil"
            en="FCPQROO · Door-to-door transport guide · Xíik tech utsil"
          />
        </p>
        <h3 id="cancun-fcp-guide-title">
          <Bilingual
            es="Del Aeropuerto de Cancún a Felipe Carrillo Puerto"
            en="Cancún Airport to Felipe Carrillo Puerto"
          />
        </h3>
        <p className="guide-transport__lead">
          <Bilingual
            es="Cada paso físico: ADO a Playa del Carmen, traslado a pie o en taxi al colectivo directo, viaje por Tulum y llegada a FCP."
            en="Every physical step: ADO to Playa del Carmen, the walk or taxi to the direct colectivo, the ride through Tulum, and arrival in FCP."
          />
        </p>
        <p className="guide-transport__edition">
          <Bilingual
            es="Edición de referencia · diciembre de 2026. Confirme horarios, tarifas, paradas y servicios del vehículo el día del viaje."
            en="Reference edition · December 2026. Confirm schedules, fares, stands and vehicle services on the day of travel."
          />
        </p>
      </header>

      <section className="guide-route-media" aria-labelledby="route-video-title">
        <h4 id="route-video-title">
          <Bilingual es="Vea el recorrido en 68 segundos" en="Watch the route in 68 seconds" />
        </h4>
        <p>
          <Bilingual
            es="El video orienta el recorrido: ADO a Playa del Carmen, el traslado a pie o en taxi al colectivo directo y la llegada por Tulum. No se reproduce ni se descarga automáticamente."
            en="The video introduces the route: ADO to Playa del Carmen, the walk or taxi transfer to the direct colectivo, and arrival through Tulum. It does not autoplay or download automatically."
          />
        </p>
        <video
          className="guide-route-video"
          controls
          preload="none"
          playsInline
          poster="/media/cancun-fcp-terminal-poster.webp"
          aria-label="Recorrido del Aeropuerto de Cancún a Felipe Carrillo Puerto / Cancún Airport to Felipe Carrillo Puerto route"
        >
          <source src="/media/cancun-fcp-terminal-map.mp4" type="video/mp4" />
          <Es>Tu navegador no puede reproducir el video. La guía completa está escrita abajo.</Es>{" "}
          <En>Your browser cannot play the video. The complete guide is written below.</En>
        </video>
        <p className="guide-route-media__caption">
          <Bilingual
            es="Esta página contiene la guía puerta a puerta completa, con enlaces directos en lugar de códigos QR. Los PDF son copias opcionales para descargar, imprimir o consultar sin conexión; confirme los detalles variables el mismo día."
            en="This page contains the complete door-to-door guide, with direct links instead of QR codes. The PDFs are optional copies to download, print or use offline; confirm variable details on the day of travel."
          />
        </p>
        <nav className="guide-route-media__downloads" aria-label="Descargas de la guía de transporte / Transport guide downloads">
          <a className="guide-route-media__download guide-route-media__download--primary" href="/docs/cancun-fcp-transport-guide-es.pdf">
            <span lang="es">Descargar copia en español</span><span aria-hidden="true"> · PDF</span>
          </a>
          <a className="guide-route-media__download" href="/docs/cancun-fcp-transport-guide-en.pdf" lang="en">
            Download English copy · PDF
          </a>
        </nav>
      </section>

      <div className="guide-transport__layout">
        <aside className="guide-transport__toc">
          <nav aria-label="Contenido de la guía puerta a puerta / Door-to-door guide contents">
            <p className="guide-transport__toc-title">
              <Bilingual es="En esta guía" en="In this guide" />
            </p>
            <ol>
              <li><a href="#transporte-01"><Bilingual es="Comprenda todo el recorrido" en="Understand the whole journey" /></a></li>
              <li><a href="#transporte-02"><Bilingual es="Prepárese antes de aterrizar" en="Prepare before the flight lands" /></a></li>
              <li><a href="#transporte-03"><Bilingual es="De llegadas al andén de ADO" en="Airport arrivals to the ADO platform" /></a></li>
              <li><a href="#transporte-04"><Bilingual es="En el ADO y al bajar en Playa" en="On the ADO and getting off in Playa" /></a></li>
              <li><a href="#transporte-05"><Bilingual es="Elija cómo hacer el traslado en Playa" en="Choose the Playa transfer method" /></a></li>
              <li><a href="#transporte-06"><Bilingual es="Si llega a ADO Turística" en="If you arrive at ADO Turística" /></a></li>
              <li><a href="#transporte-07"><Bilingual es="Si llega a ADO Alterna" en="If you arrive at ADO Alterna" /></a></li>
              <li><a href="#transporte-08"><Bilingual es="Encuentre, verifique y aborde la van directa" en="Find, verify and board the direct van" /></a></li>
              <li><a href="#transporte-09"><Bilingual es="Durante el viaje en van y en Tulum" en="During the van ride and at Tulum" /></a></li>
              <li><a href="#transporte-10"><Bilingual es="Llegue a FCP y continúe al alojamiento" en="Arrive in FCP and reach lodging" /></a></li>
              <li><a href="#transporte-11"><Bilingual es="Fuentes y límites de verificación" en="Sources and verification limits" /></a></li>
            </ol>
          </nav>
        </aside>

        <div className="guide-transport__sections">
          <TransportSection
            number={1}
            titleEs="Comprenda todo el recorrido"
            titleEn="Understand the whole journey"
          >
            <p>
              <Bilingual
                es="Son dos vehículos y un traslado físico. Bajará del autobús ADO en Playa, recogerá su equipaje, saldrá de esa terminal, llegará a una parada de colectivos independiente y abordará la van directa a FCP. «Directo» describe el trayecto en van por Tulum; no elimina el traslado en Playa ni significa «sin paradas»."
                en="There are two vehicles and one physical transfer. You leave the ADO coach in Playa, retrieve your luggage, leave that station, reach a separate colectivo stand, and board the direct van to FCP. “Direct” describes the van ride through Tulum; it does not remove the Playa transfer or mean non-stop."
              />
            </p>
            <p className="guide-table-hint">
              <Bilingual
                es="Deslice la tabla horizontalmente para ver todas las columnas."
                en="Scroll the table horizontally to see every column."
              />
            </p>
            <div className="guide-table-wrap" role="region" tabIndex={0} aria-label="Etapas del recorrido / Journey stages">
              <table className="guide-table">
                <thead>
                  <tr>
                    <th><Bilingual es="Etapa" en="Stage" /></th>
                    <th><Bilingual es="Acción física" en="Physical task" /></th>
                    <th><Bilingual es="Referencia de planificación" en="Planning reference" /></th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row"><Bilingual es="Aeropuerto → andén ADO" en="Airport → ADO platform" /></th>
                    <td><Bilingual es="Complete las formalidades de llegada, localice el punto oficial de ADO, compre o valide el boleto correcto, prepare el equipaje y aborde." en="Complete arrival formalities, find the official ADO point, buy or validate the correct ticket, prepare luggage and board." /></td>
                    <td><Bilingual es="Reserve tiempo para migración, equipaje, aduana y caminatas; ninguno tiene una duración fija." en="Allow time for immigration, baggage, customs and walking; none is a fixed duration." /></td>
                  </tr>
                  <tr>
                    <th scope="row"><Bilingual es="ADO → Playa" en="ADO → Playa" /></th>
                    <td><Bilingual es="Lleve consigo lo esencial, identifique la terminal de destino y recoja todas sus pertenencias al llegar." en="Keep essentials with you, note the destination station, and collect everything on arrival." /></td>
                    <td><Bilingual es="Un viajero registró unos 85 minutos en este tramo en marzo de 2026.[1]" en="One March 2026 traveler recorded about 85 minutes on this leg.[1]" /></td>
                  </tr>
                  <tr>
                    <th scope="row"><Bilingual es="Terminal de Playa → colectivo" en="Playa station → colectivo" /></th>
                    <td><Bilingual es="Identifique Turística o Alterna, use los sanitarios, recoja el equipaje de la bodega y camine por la ruta correspondiente o tome un taxi." en="Identify Turística or Alterna, use facilities, retrieve hold luggage, then walk the relevant route or take a taxi." /></td>
                    <td><Bilingual es="Caminatas calculadas: unos 1.19 km desde Turística o 1.52 km desde Alterna, antes de demoras y cruces.[9]" en="Calculated walks: about 1.19 km from Turística or 1.52 km from Alterna, before delays and crossings.[9]" /></td>
                  </tr>
                  <tr>
                    <th scope="row"><Bilingual es="Colectivo → FCP" en="Colectivo → FCP" /></th>
                    <td><Bilingual es="Verifique la van, la tarifa, el espacio para equipaje y el punto de descenso; aborde; permanezca en ella por Tulum; baje y continúe al alojamiento." en="Verify the van, fare, luggage space and drop-off; board; remain on it through Tulum; disembark and continue to lodging." /></td>
                    <td><Bilingual es="Dos a tres horas es un margen prudente de planificación, no un horario publicado. Añada el tiempo de espera." en="A 2–3 hour allowance is prudent planning, not a published timetable. Add waiting time." /></td>
                  </tr>
                </tbody>
              </table>
            </div>
            <TransportNote
              es="Proteja un margen de tiempo. No reserve una conexión con un horario demasiado ajustado. Un vuelo retrasado, la espera del equipaje, un autobús ADO lleno, un colectivo que sale al llenarse, el tráfico o las paradas de pasajeros pueden aumentar la duración. Pregunte por el último colectivo directo a FCP antes de comprometerse con el traslado."
              en="Protect a time buffer. Do not buy a tightly timed onward commitment. A delayed flight, luggage wait, full ADO coach, a colectivo leaving only when full, traffic, or passenger stops can each add time. Ask about the last direct FCP departure before committing to the transfer."
            />
            <h5><Bilingual es="Las cinco cosas que debe llevar en su bolsa pequeña" en="The five items to keep in your small bag" /></h5>
            <p>
              <Bilingual
                es="Pasaporte y documentos de viaje; teléfono y mapas sin conexión; medicamentos y objetos de valor; agua y un refrigerio; billetes pequeños de pesos mexicanos y una prenda ligera. Lleve esta bolsa consigo en ambos vehículos, no en la bodega de equipaje."
                en="Passport and travel documents; phone and offline maps; medication and valuables; water and a snack; small Mexican-peso notes and a light layer. Keep this bag with you at both vehicles, not in a luggage hold."
              />
            </p>
            <TransportNote
              es="Maya yucateco durante el camino. Bix a beel? es un saludo que significa «¿Cómo está?»; Dios bo’otik significa «Gracias»; y Xíik tech utsil significa «Que tenga un buen viaje». Úselos como expresiones culturales de cortesía, no como sustituto de las preguntas de transporte en español. No dé por sentado que todos los conductores o empleados hablan maya.[10]"
              en="Yucatec Maya along the way. Bix a beel? is a greeting meaning “How are you?”; Dios bo’otik means “Thank you”; and Xíik tech utsil means “Have a good journey.” Use them as courteous cultural phrases, not as a substitute for the Spanish transport questions in this guide. Do not assume that every driver or staff member speaks Maya.[10]"
            />
          </TransportSection>

          <TransportSection
            number={2}
            titleEs="Prepárese antes de aterrizar"
            titleEn="Prepare before the flight lands"
          >
            <StepList items={[
              {
                es: "Revise el itinerario exacto de ADO. Use su fecha de viaje y terminal del aeropuerto. Anote la salida, la tarifa actual y si el destino es Playa del Carmen Turística o Playa del Carmen Alterna. No guarde únicamente «Playa del Carmen».[3]",
                en: "Check the exact ADO itinerary. Use your travel date and airport terminal. Record the departure, current fare, and whether the destination is Playa del Carmen Turística or Playa del Carmen Alterna. Do not simply save “Playa del Carmen.”[3]",
              },
              {
                es: "Guarde la ruta para usarla sin conexión. Descargue un mapa sin conexión del Aeropuerto de Cancún, Playa y FCP. Guarde las cuatro coordenadas de terminales, ambos enlaces de caminata en Playa, la dirección de su alojamiento y su teléfono.",
                en: "Save the route for offline use. Download an offline map covering Cancún Airport, Playa and FCP. Save the four supplied terminal coordinates, both Playa walking links, your lodging address and your accommodation’s phone number.",
              },
              {
                es: "Capture la información esencial. Incluya el boleto o reservación de ADO, la terminal de destino en Playa, las coordenadas del colectivo, la dirección del alojamiento y contactos de emergencia. Las capturas seguirán disponibles si no carga la aplicación o el mapa.",
                en: "Take a screenshot of essential information. Include the ADO ticket or reservation, Playa destination station, colectivo coordinates, lodging address and emergency contacts. Screenshots remain available if a booking app or map cannot load.",
              },
              {
                es: "Cargue el teléfono y lleve energía adicional. Guarde una batería portátil cargada y un cable en la bolsa pequeña. Puede necesitar mapas, boletos y comunicación después de varias horas de viaje.",
                en: "Charge your phone and carry power. Keep a charged power bank and cable in the small bag. You may need maps, tickets and communication after several hours of travel.",
              },
              {
                es: "Empaque para el traslado, no solo para el vuelo. Use equipaje que pueda trasladar durante una caminata de más de un kilómetro. Ponga documentos, dinero, medicamentos, dispositivos, agua y una prenda ligera en una bolsa pequeña que permanezca con usted.",
                en: "Pack for the transfer, not only the flight. Use luggage you can move over a walk of more than one kilometre. Put documents, money, medication, electronics, water and a light layer in a small bag that stays with you.",
              },
              {
                es: "Prepare opciones de pago. Lleve billetes pequeños de pesos mexicanos para el colectivo y el último tramo. No suponga que aceptarán tarjeta ni que tendrán cambio para un billete grande. La observación sobre pago con tarjeta del video corresponde únicamente a esa compra de ADO.",
                en: "Prepare payment options. Carry small Mexican-peso notes for the colectivo and last mile. Do not assume card acceptance or change for a large note. The airport video’s card-payment observation applies to that ADO purchase only.",
              },
              {
                es: "Si puede, planee llegar de día. Esto facilita identificar la terminal, cruzar calles, encontrar la parada y completar el último tramo en FCP. Si podría llegar tarde, confirme el último colectivo directo antes de salir del aeropuerto.",
                en: "Plan a daylight arrival where possible. This helps with station identification, road crossings, finding the stand and the FCP last mile. If arrival may be late, confirm the last direct van before leaving the airport.",
              },
              {
                es: "Elija un plan alternativo antes de necesitarlo. Decida qué hará si el colectivo directo ya terminó: esperar un servicio siguiente confirmado, reservar alojamiento legítimo en Playa o usar otra opción de transporte confirmada. No permita que la urgencia lo lleve a un vehículo no identificado.",
                en: "Choose a backup before you need it. Decide what you will do if the direct van has finished: wait for verified next service, arrange legitimate lodging in Playa, or use another confirmed transport option. Do not let urgency push you into an unidentified vehicle.",
              },
            ]} />
            <TransportNote
              es="Accesibilidad y realidad del equipaje. Las rutas peatonales son cálculos de distancia, no evaluaciones de rampas, banquetas, sombra, iluminación o acceso sin escalones. Con movilidad reducida, equipaje pesado, niños pequeños, calor extremo o llegada nocturna, use un taxi de la terminal o gestione ayuda en lugar de considerar obligatoria la caminata."
              en="Accessibility and luggage reality. The mapped walking routes are distance calculations, not audits of curb ramps, sidewalks, shade, lighting or step-free access. With reduced mobility, heavy luggage, small children, extreme heat or late arrival, use a station taxi or arrange assistance rather than treating the walk as mandatory."
            />
          </TransportSection>

          <TransportSection
            number={3}
            titleEs="De llegadas al andén de ADO"
            titleEn="Airport arrivals to the ADO platform"
          >
            <LocationReference
              nameEs="Aeropuerto Internacional de Cancún"
              nameEn="Cancún International Airport"
              coordinates="21.0447736457381, −86.87513306308603"
              href="https://maps.app.goo.gl/oa66tPpRXsnRp2tq8"
            />
            <StepList items={[
              {
                es: "Baje del avión con su bolsa pequeña. Revise el bolsillo del asiento y el compartimento superior. Lleve consigo el pasaporte, el teléfono y los documentos.",
                en: "Leave the aircraft with your small bag. Check the seat pocket and overhead bin. Keep your passport, phone and documents on your person.",
              },
              {
                es: "Siga la señalización actual de llegadas. Complete migración, recolección de equipaje documentado y aduana según corresponda a su vuelo. Revise cada talón de equipaje antes de salir.",
                en: "Follow current airport arrival signs. Complete immigration, checked-baggage collection and customs as applicable to your flight. Check every luggage tag before leaving the baggage area.",
              },
              {
                es: "Use ahora los sanitarios del aeropuerto. Compre agua y un refrigerio si lo necesita. Un autobús del video tenía sanitario, pero no está garantizado en el suyo.",
                en: "Use an airport washroom now. Buy water and a snack if needed. An onboard washroom was recorded on one coach, but it is not guaranteed on yours.",
              },
              {
                es: "Continúe al punto oficial de venta de ADO. Siga la señalización y las indicaciones del personal. Puede pasar por módulos de renta de autos y ofrecimientos de transporte; no suponga que el primer vendedor es ADO.",
                en: "Continue to the official ADO ticket point. Follow current signs and staff directions. You may pass car-rental desks and transport solicitations; do not assume the first seller offering transport is ADO.",
              },
              {
                es: "Diga el destino completo. Pida Playa del Carmen y confirme la terminal impresa en el boleto: Turística o Alterna. Confirme hora de salida, tarifa actual, forma de pago y punto de abordaje.",
                en: "State the full destination. Ask for Playa del Carmen and confirm the destination station printed on the ticket: Turística or Alterna. Confirm the departure time, current fare, payment method and airport boarding point.",
              },
              {
                es: "Revise el boleto antes de dejar el mostrador. Verifique fecha, destino, salida y asiento asignado, si lo hay. Si la terminal no coincide con su plan, pregunte antes de pagar o solicite aclaración de inmediato.",
                en: "Check the ticket before leaving the counter. Verify date, destination, departure and any assigned seat. If the displayed station differs from your plan, ask before paying or immediately request clarification.",
              },
              {
                es: "Camine al andén o sala indicados. Conserve el equipaje con usted. Escuche los anuncios, pero muestre también su boleto al despachador o conductor porque anuncios y pantallas pueden cambiar.",
                en: "Walk to the stated platform or waiting area. Keep your luggage with you. Listen for announcements, but also show your ticket to the dispatcher or driver because announcements and displays can change.",
              },
              {
                es: "Confirme junto al vehículo. Pregunte: «¿Este ADO va a Playa del Carmen [Turística / Alterna]?» Aborde solo cuando la respuesta coincida con su boleto.",
                en: "Confirm at the vehicle. Ask: “¿Este ADO va a Playa del Carmen [Turística / Alterna]?” Board only after the answer matches your ticket.",
              },
              {
                es: "Gestione el equipaje grande con atención. Siga las instrucciones para etiquetarlo o colocarlo en la bodega. Conserve cualquier talón. Observe en qué compartimento colocan su maleta y lleve la bolsa pequeña con usted.",
                en: "Handle larger luggage deliberately. Follow staff instructions for tagging or placing bags in the hold. Retain any claim tag. Watch which compartment your bag enters and keep your small bag with you.",
              },
            ]} />
            <TransportNote
              es="El video de la Terminal 3 registra a una viajera que pagó MXN 270 en marzo de 2026, recibió el asiento 9 y usó un autobús con aire acondicionado, pantallas y sanitario trasero, en un trayecto de unos 85 minutos. Son observaciones fechadas, no garantías para su vuelo, boleto o autobús.[1]"
              en="The associated Terminal 3 video records one traveler paying MXN 270 in March 2026, receiving seat 9, using a coach with air conditioning, screens and a rear washroom, and traveling approximately 85 minutes. These are dated observations, not guarantees for your flight, ticket or coach.[1]"
            />
          </TransportSection>

          <TransportSection
            number={4}
            titleEs="En el ADO y al bajar en Playa"
            titleEn="On the ADO and getting off in Playa"
          >
            <h5><Bilingual es="Después de abordar" en="Once you board" /></h5>
            <StepList items={[
              {
                es: "Localice su asiento asignado, si lo tiene. Coloque la bolsa pequeña donde pueda verla o alcanzarla sin bloquear el pasillo. Lleve pasaporte, dinero, teléfono y medicamentos consigo.",
                en: "Find your assigned seat if there is one. Place the small bag where you can see or reach it without blocking the aisle. Keep passport, money, phone and medication on your person.",
              },
              {
                es: "Adáptese al autobús que le toque. Use la prenda ligera si el aire acondicionado es fuerte. No suponga que habrá pantallas, ventilación individual o sanitario disponible o funcionando.",
                en: "Adjust for the actual coach. Use the light layer if the air conditioning is strong. Do not assume screens, vents or an onboard washroom will be available or operating.",
              },
              {
                es: "Revise el traslado mientras tiene tiempo. Abra la captura de su terminal en Playa. Tenga lista la ruta peatonal correspondiente y las coordenadas del colectivo: 20.626859745504778, −87.08425375966083.",
                en: "Check your transfer information while you have time. Open the screenshot showing your Playa station. Save or display the relevant walking route and the colectivo coordinates: 20.626859745504778, −87.08425375966083.",
              },
              {
                es: "Durante el trayecto, reconsidere la caminata. Si está agotado, lleva más equipaje del previsto, viaja con niños o llega con calor u oscuridad, planee tomar un taxi de la terminal al colectivo.",
                en: "Use the ride to reconsider the walk. If you are exhausted, carrying more than expected, traveling with children, or arriving in heat or darkness, plan to take a station taxi to the colectivo instead.",
              },
            ]} />
            <h5><Bilingual es="Cuando el autobús se acerque a Playa" en="As the coach approaches Playa" /></h5>
            <StepList start={5} items={[
              {
                es: "Escuche el nombre de la terminal, no solo la ciudad. Turística y Alterna son edificios diferentes. Si no está claro, muestre su boleto al personal y pregunte cuál es la siguiente parada.",
                en: "Listen for the station name, not only the city. Turística and Alterna are different buildings. If unclear, show your ticket to staff and ask which stop is next.",
              },
              {
                es: "Prepárese antes de que abran las puertas. Póngase la bolsa pequeña, recoja la basura, revise el bolsillo del asiento, el piso y el compartimento superior, y tenga a la mano el talón de equipaje.",
                en: "Prepare before the doors open. Put on your small bag, collect rubbish, check the seat pocket, floor and overhead storage, and keep your claim tag accessible.",
              },
              {
                es: "Confirme que esta es su parada. No baje solo porque otros pasajeros lo hagan. Pregunte: «¿Esta es Terminal Turística / Alterna?»",
                en: "Confirm that this is your stop. Do not step off merely because other passengers do. Ask: “¿Esta es Terminal Turística / Alterna?”",
              },
              {
                es: "Baje con su bolsa pequeña. Apártese de la puerta y del tránsito. No se aleje hasta que descarguen el equipaje documentado.",
                en: "Disembark with your small bag. Move clear of the door and traffic. Do not walk away until checked luggage has been unloaded.",
              },
              {
                es: "Recupere y cuente todas las maletas de bodega. Compare los talones, verifique que sean sus maletas y deténgase si falta algo para que el personal lo resuelva antes de que el autobús se vaya.",
                en: "Retrieve and count every hold bag. Match any claim tag, inspect that you have your own luggage, and pause if something is missing so staff can address it before the coach leaves.",
              },
              {
                es: "Entre a la terminal o a una zona pública segura. Reorganice el equipaje, use el sanitario si está disponible, cargue agua y revise la hora. No empiece a caminar mientras todavía acomoda maletas o sostiene boletos sueltos.",
                en: "Enter the station or a safe public waiting area. Reorganize luggage, use the washroom if available, refill water and check the time. Do not start the walk while still holding loose tickets or packing bags.",
              },
            ]} />
            <TransportNote
              es="El traslado empieza fuera de la terminal ADO. El colectivo directo a FCP no se encuentra simplemente siguiendo a la multitud. Su ubicación de trabajo está a unos 1.19 km desde Turística o 1.52 km desde Alterna mediante rutas peatonales calculadas.[9]"
              en="Your transfer begins outside the ADO station. The direct FCP colectivo is not something to find by following the crowd. Its supplied working location is approximately 1.19 km from Turística or 1.52 km from Alterna by calculated pedestrian routes.[9]"
            />
          </TransportSection>

          <TransportSection
            number={5}
            titleEs="Elija cómo hacer el traslado en Playa"
            titleEn="Choose the Playa transfer method"
          >
            <figure className="guide-figure guide-transport__figure">
              <img
                src="/img/guia/playa-ado-colectivo-walking-routes.webp"
                alt="Rutas peatonales calculadas desde ADO Turística y ADO Alterna hasta el colectivo directo a FCP / Calculated walking routes from ADO Turística and ADO Alterna to the direct FCP colectivo"
                width={1200}
                height={844}
                loading="lazy"
                decoding="async"
              />
              <figcaption>
                <Bilingual
                  es="Azul: ADO Turística al colectivo. Naranja: ADO Alterna al colectivo. Marcador óxido: parada proporcionada del colectivo directo a FCP. © Colaboradores de OpenStreetMap · Rutas peatonales OSRM · No verificadas en campo."
                  en="Blue: ADO Turística to the colectivo. Orange: ADO Alterna to the colectivo. Rust marker: supplied direct FCP stand. © OpenStreetMap contributors · OSRM pedestrian routes · not field-verified."
                />
              </figcaption>
            </figure>
            <div className="guide-transport__choices">
              <div>
                <h5><Bilingual es="Camine si las condiciones lo permiten" en="Walk if conditions suit" /></h5>
                <p>
                  <Bilingual
                    es="Desde Turística: 1,189.3 m calculados; el modelo estima unos 16 minutos. Desde Alterna: 1,523.8 m calculados; el modelo estima unos 20 minutos. Añada tiempo para equipaje, semáforos, cruces, calor, orientación y preguntas de confirmación."
                    en="From Turística: calculated 1,189.3 m; routing estimate about 16 minutes. From Alterna: calculated 1,523.8 m; routing estimate about 20 minutes. Add time for luggage, traffic signals, crossings, heat, orientation and asking for confirmation."
                  />
                </p>
              </div>
              <div>
                <h5><Bilingual es="Taxi: de la terminal a la parada" en="Taxi: curb-to-stand option" /></h5>
                <StepList items={[
                  {
                    es: "Después de recoger todas las maletas de ADO, pregunte al personal dónde está la parada oficial de taxis. No acepte un viaje ofrecido de manera insistente dentro de la terminal.",
                    en: "After collecting every ADO bag, ask station staff where the established taxi pickup is. Do not accept an unsolicited ride inside the terminal.",
                  },
                  {
                    es: "Muestre al conductor el destino escrito y la ubicación: Colectivo directo a FCP, 20.626859745504778, −87.08425375966083.",
                    en: "Show the driver the written destination and pin: Direct FCP colectivo, 20.626859745504778, −87.08425375966083.",
                  },
                  {
                    es: "Diga: «¿Me lleva a los colectivos directos a Felipe Carrillo Puerto?» Confirme que entiende la parada exacta, no simplemente Tulum o una parada genérica.",
                    en: "Say: “¿Me lleva a los colectivos directos a Felipe Carrillo Puerto?” Confirm that the driver understands the exact stand, not merely Tulum or a generic colectivo stop.",
                  },
                  {
                    es: "Confirme la tarifa total y el pago antes de cargar el equipaje; aquí no se indica una tarifa actual de taxi. Lleve la bolsa pequeña con usted y observe dónde colocan las maletas grandes.",
                    en: "Confirm the total fare and payment before loading luggage; no current taxi fare is quoted here. Keep your small bag with you and note where larger bags are placed.",
                  },
                  {
                    es: "Al llegar, compruebe la ubicación y pregunte dónde espera la van directa a FCP. Recoja y cuente todas las maletas antes de que el taxi se vaya; después complete las verificaciones de la sección 8.",
                    en: "On arrival, check the pin and ask where the direct FCP van waits. Retrieve and count every bag before the taxi leaves, then complete the checks in section 8.",
                  },
                ]} />
              </div>
            </div>
            <TransportNote
              safety
              es="La Carretera 307 es la decisión de seguridad crítica. El colectivo está al oeste del corredor principal y ambas terminales ADO al este. No corra entre carriles, cruce entre vehículos a alta velocidad ni siga una línea del mapa ciegamente. Use un cruce señalizado o una conexión peatonal segura; si parece cerrada, insegura o inaccesible, deténgase y pregunte al personal de la terminal o a una autoridad local cuál es el cruce seguro. Un taxi puede ser la opción adecuada."
              en="Highway 307 is the critical safety decision. The colectivo is on the west side of the main highway corridor while both ADO stations are on the east side. Do not dash across lanes, cross between fast vehicles, or follow a route line blindly. Use a safe designated crossing or a mapped pedestrian connection; if the suggested connection looks closed, unsafe or inaccessible, stop and ask station staff or a local official for the safe way across. A taxi may be the appropriate choice."
            />
            <TransportNote
              es="Las rutas y tiempos provienen de cálculos OSRM, no de una inspección física. No certifican continuidad de banquetas, accesibilidad, iluminación, sombra, obras ni seguridad personal. La navegación en vivo puede cambiar la ruta; mantenga visibles las coordenadas y priorice los cruces seguros sobre ahorrar unos minutos."
              en="The routes and times come from OSRM calculations, not a physical walking inspection. They do not certify sidewalk continuity, accessibility, lighting, shade, construction conditions or personal safety. Live navigation may reroute you; keep the destination coordinates visible and prioritize safe crossings over saving a few minutes."
            />
          </TransportSection>

          <TransportSection
            number={6}
            titleEs="Si llega a ADO Turística"
            titleEn="If you arrive at ADO Turística"
          >
            <p>
              <Bilingual
                es="El video del aeropuerto llega cerca de la Quinta Avenida, lo que corresponde a esta ramificación, pero confíe siempre en su boleto y en el nombre de la terminal; no suponga que todos los autobuses del aeropuerto paran aquí."
                en="The airport video arrives near Fifth Avenue, consistent with this branch, but always trust your ticket and the station name rather than assuming every airport coach stops here."
              />
            </p>
            <LocationReference
              nameEs="ADO Playa del Carmen Terminal Turística"
              nameEn="ADO Playa del Carmen Turística Terminal"
              coordinates="20.62267152878581, −87.07517192296496"
              href="https://maps.app.goo.gl/zuqAdXBmnZLmzczV9"
              walkingHref="https://www.google.com/maps/dir/?api=1&origin=20.62267152878581,-87.07517192296496&destination=20.626859745504778,-87.08425375966083&travelmode=walking"
            />
            <StepList items={[
              {
                es: "Termine primero todas las gestiones en la terminal. Recoja el equipaje de bodega, cuente las maletas, use el sanitario y guarde los objetos sueltos. Permanezca fuera del flujo de pasajeros y vehículos.",
                en: "Finish all station tasks first. Retrieve hold luggage, count bags, use the washroom and put away loose items. Stand somewhere out of passenger and vehicle flow.",
              },
              {
                es: "Confirme el nombre de la terminal. Busque la identificación Turística / Quinta Avenida o pregunte al personal. Si está en Alterna, use la sección 7.",
                en: "Confirm the station name. Look for Turística / Quinta Avenida identification or ask staff. If you are at Alterna, use section 7 instead.",
              },
              {
                es: "Decida caminar o tomar taxi. Para taxi, siga los cinco pasos de la sección 5: use la parada establecida, muestre la ubicación exacta, confirme destino y tarifa antes de cargar y cuente todo antes de que se vaya. Después pase al paso 8.",
                en: "Decide walk or taxi. For a taxi, follow the five curb-to-stand checks in section 5: use the established pickup, show the exact pin, confirm the destination and fare before loading, and count every bag before the taxi leaves. Skip to step 8 afterward.",
              },
              {
                es: "Cargue el enlace peatonal antes de perder cobertura. Compruebe que el destino sea 20.626859745504778, −87.08425375966083, no un resultado genérico de «colectivo».",
                en: "Load the walking link before leaving coverage. Check that the endpoint reads 20.626859745504778, −87.08425375966083, not a generic “colectivo” search result.",
              },
              {
                es: "Siga la ruta calculada hacia el oeste. OSRM comienza en 5 Avenida Norte, gira a Calle 1 Sur Bis y 10 Avenida Sur, sigue por Calle 1 Sur y termina con giros cortos hacia Boulevard Playa del Carmen. Los nombres y giros pueden cambiar en la navegación en vivo; siga condiciones peatonales seguras en lugar de forzar cada giro calculado.",
                en: "Follow the calculated route westward. OSRM starts on 5 Avenida Norte, turns onto Calle 1 Sur Bis and 10 Avenida Sur, then follows Calle 1 Sur before short final turns toward Boulevard Playa del Carmen. Street names and turns can change in live routing; follow safe pedestrian conditions rather than forcing each calculated turn.",
              },
              {
                es: "Controle el equipaje en cada interrupción. Deténgase por completo antes de revisar el teléfono. Mantenga las maletas cerca entre multitudes y no deje una atrás mientras mueve otra.",
                en: "Manage your luggage at every interruption. Stop fully before checking the phone. Keep bags close in crowds and do not leave one bag behind while moving another.",
              },
              {
                es: "Cruce el corredor carretero con seguridad. Use una conexión peatonal señalizada o claramente segura. Si no encuentra una, no improvise entre el tráfico; pregunte localmente o tome un taxi.",
                en: "Cross the highway corridor safely. Use a designated or clearly safe pedestrian connection. If none is apparent, do not improvise across traffic; ask locally or take a taxi.",
              },
              {
                es: "Al llegar a las coordenadas, identifique el servicio. Busque vans en operación y pregunte al personal o conductores dónde espera la van directa a Felipe Carrillo Puerto. No suponga que una van con letrero de Cancún o Tulum es la suya.",
                en: "Arrive at the coordinates, then identify the service. Look for active vans and ask staff or drivers where the direct Felipe Carrillo Puerto van waits. Do not assume a van labeled Cancún or Tulum is yours.",
              },
              {
                es: "Haga una pausa antes de abordar. Apártese de la circulación, cuente el equipaje y complete todas las verificaciones de la sección 8.",
                en: "Pause before boarding. Move out of the roadway, count your luggage and complete every check in section 8.",
              },
            ]} />
            <TransportNote
              es="Ruta calculada: 1,189.3 m y 951.7 segundos según el modelo. No es un tiempo de caminata prometido ni una ruta verificada en campo.[9]"
              en="Calculated route: 1,189.3 m and 951.7 seconds under the routing model. It is not a promised walking time or field-verified turn-by-turn direction.[9]"
            />
          </TransportSection>

          <TransportSection
            number={7}
            titleEs="Si llega a ADO Alterna"
            titleEn="If you arrive at ADO Alterna"
          >
            <p>
              <Bilingual
                es="Alterna está al norte de la parada del colectivo, cerca de Avenida 20 / Calle 12 Norte. La caminata calculada es más larga que desde Turística."
                en="Alterna is north of the colectivo stand and around 20th Avenue / Calle 12 Norte. It is a longer calculated walk than the Turística branch."
              />
            </p>
            <LocationReference
              nameEs="ADO Playa del Carmen Terminal Alterna"
              nameEn="ADO Playa del Carmen Alterna Terminal"
              coordinates="20.62937, −87.07427"
              walkingHref="https://www.google.com/maps/dir/?api=1&origin=20.62937,-87.07427&destination=20.626859745504778,-87.08425375966083&travelmode=walking"
            />
            <StepList items={[
              {
                es: "Recupere todo y prepárese dentro de la terminal. Recoja las maletas de bodega, use el sanitario, compre agua si la necesita y asegure teléfono, boletos y objetos sueltos.",
                en: "Retrieve everything and prepare inside the station. Collect hold bags, use the washroom, buy water if needed, and secure your phone, tickets and loose belongings.",
              },
              {
                es: "Confirme que está en Alterna. Pregunte al personal si es necesario. No siga las instrucciones de Turística desde esta terminal.",
                en: "Confirm that you are at Alterna. Ask staff if necessary. Do not follow the Turística instructions from this station.",
              },
              {
                es: "Decida explícitamente entre caminar y taxi. La ruta calculada es de unos 1.52 km antes de demoras. Con maletas grandes, necesidades de movilidad, niños, calor u oscuridad, use la parada establecida de taxis y siga los cinco pasos de la sección 5 en lugar de forzar la caminata.",
                en: "Make the walk-versus-taxi decision explicitly. This calculated route is about 1.52 km before delays. With large luggage, mobility needs, children, heat or darkness, choose the established station taxi pickup and follow the five curb-to-stand checks in section 5 rather than struggling through the route.",
              },
              {
                es: "Si camina, cargue el destino exacto. Confirme las coordenadas finales y mantenga el mapa disponible sin conexión. Salga por la salida peatonal pública con todas sus maletas.",
                en: "If walking, load the exact destination. Confirm the endpoint coordinates and keep the map available offline. Exit through the public pedestrian exit with all bags.",
              },
              {
                es: "Siga la ruta segura en vivo. El cálculo OSRM comienza en 20 Avenida Norte, usa Calle 6 Norte Bis, 35 Avenida Norte y Calle 6 Norte, y después conexiones sin nombre cerca de la carretera y el destino. Son referencias calculadas, no instrucciones para entrar en una calle o cruce inseguro.",
                en: "Follow the safe live route. The OSRM calculation begins on 20 Avenida Norte, uses Calle 6 Norte Bis, 35 Avenida Norte and Calle 6 Norte, then unnamed connections near the highway and destination. Treat these as calculated references, not instructions to enter an unsafe street or crossing.",
              },
              {
                es: "Deténgase para orientarse. En cada giro dudoso, apártese del tráfico, controle todas las maletas y revise el mapa. No camine concentrado en el teléfono.",
                en: "Stop to navigate. At each uncertain turn, move out of traffic, keep control of every bag and check the map. Do not walk while absorbed in the phone.",
              },
              {
                es: "Use un cruce carretero seguro. Nunca cruce informalmente varios carriles rápidos porque la línea de la ruta parezca recta. Pregunte por la conexión peatonal segura o tome taxi si las condiciones no están claras.",
                en: "Use a safe highway crossing. Never cross multiple fast lanes informally because the route line appears straight. Ask for the safe pedestrian connection or use a taxi if conditions are unclear.",
              },
              {
                es: "Identifique el servicio a FCP en la parada. Pregunte por la van directa a Felipe Carrillo Puerto y verifique verbalmente su destino. Un letrero que solo indique Tulum o Cancún no es suficiente.",
                en: "Identify the FCP service at the stand. Ask for the direct van to Felipe Carrillo Puerto and verify its destination verbally. A destination board showing only Tulum or Cancún is not sufficient.",
              },
              {
                es: "Reorganícese antes de abordar. Cuente las maletas, guarde el teléfono y complete las verificaciones de tarifa, salida, equipaje y descenso de la sección 8.",
                en: "Regroup before boarding. Count bags, put away the phone and complete the fare, departure, luggage and drop-off checks in section 8.",
              },
            ]} />
            <TransportNote
              es="Ruta calculada: 1,523.8 m y 1,219.3 segundos según el modelo. El trayecto real puede tardar mucho más y las condiciones no se han verificado en campo.[9]"
              en="Calculated route: 1,523.8 m and 1,219.3 seconds under the routing model. Real travel may take considerably longer and conditions have not been field-verified.[9]"
            />
          </TransportSection>

          <TransportSection
            number={8}
            titleEs="Encuentre, verifique y aborde la van directa"
            titleEn="Find, verify and board the direct van"
          >
            <LocationReference
              nameEs="Parada del colectivo directo a FCP"
              nameEn="Direct FCP colectivo stand"
              coordinates="20.626859745504778, −87.08425375966083"
              href="https://maps.app.goo.gl/4nnakQ9siG5vQbjo9"
            />
            <StepList items={[
              {
                es: "Confirme que la parada esté operando. Las coordenadas proporcionadas son la ubicación de trabajo de esta guía. Un video de 2021 explica que la parada ya se había mudado antes; si no ve servicio directo a FCP, pregunte localmente.",
                en: "Confirm the stand is operating. The supplied coordinates are the working location for this guide. A 2021 video explains that the stand had moved before, so ask locally if no direct FCP service is visible.",
              },
              {
                es: "Pregunte a una persona, no solo a un letrero. Diga: «¿Dónde sale el colectivo directo a Felipe Carrillo Puerto?» Después acérquese al conductor o despachador indicado.",
                en: "Ask a person, not just a sign. Say: “¿Dónde sale el colectivo directo a Felipe Carrillo Puerto?” Then approach the indicated driver or dispatcher.",
              },
              {
                es: "Verifique el destino. Pregunte: «¿Va directo a Felipe Carrillo Puerto?» Aclare que desea permanecer en el mismo vehículo al pasar por Tulum.",
                en: "Verify the destination. Ask: “¿Va directo a Felipe Carrillo Puerto?” Clarify that you want to remain on the same vehicle through Tulum.",
              },
              {
                es: "Pregunte la tarifa antes de cargar las maletas. Confirme si el importe es por persona y si el equipaje lo modifica. Lleve billetes pequeños de pesos y no use la referencia de MXN 100 de 2021 como precio actual.",
                en: "Ask the fare before loading bags. Confirm whether the amount is per person and whether luggage changes it. Carry small peso notes and do not rely on the 2021 MXN 100 reference as current.",
              },
              {
                es: "Haga ambas preguntas sobre la salida. «¿Cuándo sale el próximo?» y «¿A qué hora sale el último directo?» Un servicio que sale al llenarse puede no tener hora fija.",
                en: "Ask both departure questions. “¿Cuándo sale el próximo?” and “¿A qué hora sale el último directo?” A fill-and-go service may not have a fixed departure time.",
              },
              {
                es: "Muestre su equipaje real. Pregunte dónde irá cada maleta grande y si puede viajar de forma segura. Conserve los objetos de valor y lo esencial en la bolsa pequeña.",
                en: "Show your actual luggage. Ask where each larger bag will go and whether it can travel safely. Keep valuables and essentials in your small bag.",
              },
              {
                es: "Confirme el punto exacto de descenso en FCP. Muestre las coordenadas de la terminal y la dirección de su alojamiento. Pregunte si la van termina allí o hace otra parada antes.",
                en: "Confirm the exact FCP drop-off. Show the terminal coordinates and your lodging address. Ask whether the van terminates there or stops elsewhere first.",
              },
              {
                es: "Aproveche la espera. Permanezca con todas sus pertenencias en un lugar público, seguro y visible. Use el sanitario y compre comida o agua antes de que la van esté lista; no espere sanitario ni servicio de alimentos a bordo.",
                en: "Use the waiting time deliberately. Stay in a safe, visible public place with all belongings. Use a washroom and buy food or water before the van is ready; do not expect an onboard toilet or meal service.",
              },
              {
                es: "Vuelva a confirmar cuando llegue el vehículo. Pregunte de nuevo al conductor antes de guardar el equipaje. Observe dónde colocan las maletas grandes, aborde con su bolsa pequeña y compruebe que no quede nada en la banqueta.",
                en: "Reconfirm when the vehicle arrives. Ask the driver again before stowing luggage. Watch where larger bags go, board with your small bag, and check that nothing remains at the curb.",
              },
            ]} />
            <TransportNote
              es="Evidencia histórica únicamente. La grabación de Andreas Vega de mayo de 2021 describe una tarifa de MXN 100 a Carrillo, salidas al llenarse y un margen adicional de 15–20 minutos. Explican el funcionamiento en esa grabación; no son precio, horario ni espera máxima actuales.[2]"
              en="Historical evidence only. Andreas Vega’s May 2021 recording describes a MXN 100 Carrillo fare, fill-and-go departures and allowing an extra 15–20 minutes. These details explain the service pattern in that recording; they are not a current price, timetable or maximum wait.[2]"
            />
          </TransportSection>

          <TransportSection
            number={9}
            titleEs="Durante el viaje en van y en Tulum"
            titleEn="During the van ride and at Tulum"
          >
            <h5><Bilingual es="Después de abordar en Playa" en="After boarding in Playa" /></h5>
            <StepList items={[
              {
                es: "Acomode sus pertenencias antes de la salida. Mantenga la bolsa pequeña accesible sin bloquear a otros pasajeros. Compruebe que el equipaje grande esté asegurado donde lo colocó el conductor.",
                en: "Settle your belongings before departure. Keep your small bag accessible without blocking other passengers. Check that larger luggage is secured where the driver placed it.",
              },
              {
                es: "Espere transporte local compartido. Los asientos son compactos, la ventilación y el aire acondicionado varían, y la van puede detenerse para otros pasajeros. Tenga agua a la mano y use la prenda ligera si la necesita.",
                en: "Expect shared local transport. Seating is compact, ventilation and air conditioning vary, and the van may stop for other passengers. Keep water accessible and use your light layer if needed.",
              },
              {
                es: "Mantenga visible el destino. Guarde la terminal de FCP y el alojamiento en su teléfono. Si tiene dudas sobre una parada, pregunte al conductor en lugar de confiar únicamente en el punto móvil del mapa.",
                en: "Keep the destination visible. Save the FCP terminal and lodging on your phone. If you are unsure about a stop, ask the driver rather than relying only on a moving map dot.",
              },
            ]} />
            <LocationReference
              nameEs="Referencia de paso por la terminal de Tulum"
              nameEn="Tulum terminal pass-through reference"
              coordinates="20.210061155857158, −87.46669607561219"
              href="https://maps.app.goo.gl/7QQcZbV6J8teWY9h7"
            />
            <StepList start={4} items={[
              {
                es: "Permanezca en la misma van al pasar por Tulum. No baje solo porque el vehículo se detenga u otros pasajeros desciendan. Quédese a bordo salvo que el operador le indique expresamente lo contrario.",
                en: "Stay on the same van through Tulum. Do not get off merely because the van stops or other passengers disembark. Remain aboard unless the operator explicitly instructs you otherwise.",
              },
              {
                es: "Si el operador indica un cambio, aclárelo antes de moverse. Pregunte a dónde ir, si debe bajar el equipaje y qué vehículo continúa a FCP. Lleve la bolsa pequeña consigo y recoja todas las maletas de bodega.",
                en: "If the operator instructs a change, clarify before moving. Ask where to go, whether your luggage should be unloaded, and which vehicle continues to FCP. Keep your small bag with you and collect every hold bag.",
              },
              {
                es: "No cambie por error a un colectivo local de Tulum. La transcripción y las imágenes proporcionadas de Tulum se refieren a transporte local, no al servicio de larga distancia Playa–FCP.",
                en: "Do not switch to a local Tulum colectivo by mistake. The supplied Tulum transcript and route images concern local transport, not the long-distance Playa–FCP service.",
              },
            ]} />
            <p className="guide-transport__local-context">
              <Bilingual
                es="Solo contexto local en el PDF: Cristal / Yax–Chedraui y Kukulkan / Veleta."
                en="Local context only in the PDF: Cristal / Yax–Chedraui and Kukulkan / Veleta."
              />
            </p>
            <TransportNote
              es="La transcripción de Tulum, sin fecha, cita una tarifa local de MXN 25. No la aplique a Playa–FCP.[4] Un cartel del sindicato de taxistas indica Clínica Médica Tiburones del Caribe, 9:00 a. m.–3:00 p. m., citas al 984 134 6054; no demuestra atención de emergencia las 24 horas. Para una emergencia en México, llame al 911.[8]"
              en="The undated Tulum transcript quotes a local MXN 25 fare. Do not apply it to Playa–FCP.[4] A supplied taxi-union poster lists Clínica Médica Tiburones del Caribe, 9:00 a.m.–3:00 p.m., appointments 984 134 6054; it does not establish 24-hour emergency care. For an emergency in Mexico, call 911.[8]"
            />
          </TransportSection>

          <TransportSection
            number={10}
            titleEs="Llegue a FCP y continúe al alojamiento"
            titleEn="Arrive in FCP and reach lodging"
          >
            <LocationReference
              nameEs="Terminal de Felipe Carrillo Puerto"
              nameEn="Felipe Carrillo Puerto terminal"
              coordinates="19.581804192821913, −88.04358682917619"
              href="https://maps.app.goo.gl/78G9M9u1hCRv98ut7"
            />
            <StepList items={[
              {
                es: "Confirme la parada antes de levantarse. Pregunte si esta es la terminal o su descenso acordado. No baje en una parada anterior solo porque anuncien el nombre del pueblo.",
                en: "Confirm the stop before standing up. Ask whether this is the terminal or your agreed drop-off. Do not leave at an earlier stop just because the town name is announced.",
              },
              {
                es: "Recoja su bolsa pequeña y objetos personales. Revise el asiento, el piso y cualquier espacio de almacenamiento cercano. Póngase la bolsa antes de entrar al pasillo.",
                en: "Collect your small bag and personal items. Check the seat, floor and any storage around you. Put on your bag before stepping into the aisle.",
              },
              {
                es: "Baje con cuidado y apártese. Observe el escalón y el tráfico. Guarde el teléfono hasta estar en un lugar seguro.",
                en: "Disembark carefully and move clear. Watch the step and passing traffic. Keep your phone put away until you are in a safe place.",
              },
              {
                es: "Recupere de inmediato todo el equipaje guardado. Cuente e identifique todas las maletas antes de que la van se vaya. Si falta algo, avise al conductor de inmediato.",
                en: "Retrieve every stowed bag immediately. Count and identify all luggage before the van leaves. If anything is missing, tell the driver at once.",
              },
              {
                es: "Deténgase y oriéntese. Vaya a una zona pública segura, revise la dirección del alojamiento y elija la caminata o el traslado local planeado. Si necesita opciones actuales, pregunte a un conductor local identificado o al personal.",
                en: "Pause and orient yourself. Move to a safe public area, check the lodging address and choose the preplanned walk or local transfer. Ask an identified local driver or staff member if you need current options.",
              },
              {
                es: "Para un traslado local, confirme antes de cargar. Muestre la dirección completa del alojamiento, acuerde o confirme la tarifa y cargue las maletas. Cuénte todo nuevamente al bajar.",
                en: "For a local ride, confirm before loading. Show the full lodging address, agree or confirm the fare, then load bags. Count everything again when you get out.",
              },
              {
                es: "Si camina, considere las condiciones reales. Revise ruta, iluminación, banquetas y clima. No suponga que la terminal tiene comida, sanitarios o servicios nocturnos; consulte directorios actuales verificados.",
                en: "If walking, use live conditions. Check the route, lighting, sidewalks and weather. Do not assume the terminal has food, washrooms or late services; use verified current listings.",
              },
              {
                es: "Complete el viaje. Al llegar, contacte a su anfitrión si lo espera, confirme que tiene todas las maletas y deje las preguntas del regreso como una gestión independiente.",
                en: "Complete the journey. On arrival, contact your host if expected, confirm you have every bag and keep your return-journey questions separate from today’s arrival.",
              },
            ]} />
            <figure className="guide-figure guide-transport__figure guide-transport__figure--terminal">
              <img
                src="/img/guia/fcp-terminal-recognition.webp"
                alt="Fachada de la terminal de Felipe Carrillo Puerto con el letrero TERMINAL / Felipe Carrillo Puerto terminal facade with the TERMINAL sign"
                width={1175}
                height={695}
                loading="lazy"
                decoding="async"
              />
              <figcaption>
                <Bilingual
                  es="Captura proporcionada por el usuario con el letrero «TERMINAL» y ©2020 Google. Úsela solo para reconocimiento visual; no documenta horarios, tarifas ni instalaciones actuales."
                  en="User-supplied terminal screenshot with visible “TERMINAL” signage and ©2020 Google. Use it for visual recognition only; it does not document current hours, fares or facilities."
                />
              </figcaption>
            </figure>
            <TransportNote
              es="Viaje de regreso. Confirme localmente la parada hacia el norte, las siguientes y últimas salidas, la tarifa actual y las reglas de equipaje. No suponga el mismo funcionamiento en sentido contrario. Dios bo’otik —gracias— es un cierre respetuoso después de recibir ayuda local."
              en="Return journey. Confirm the northbound stand, next and last departures, current fare and luggage rules locally. Do not assume the same service pattern in reverse. Dios bo’otik — thank you — is a respectful closing after local help."
            />
          </TransportSection>

          <TransportSection
            number={11}
            titleEs="Fuentes y límites de verificación"
            titleEn="Sources and verification limits"
          >
            <ol className="guide-sources">
              <li id="fuente-1">
                <Bilingual
                  es="Vacay Queen Heather. (2026, 15 de marzo). Cancun Airport to Playa del Carmen — ADO Bus Step-by-Step (Easy & Cheap!) [Video]. YouTube. Transcripción proporcionada, usada para observaciones fechadas de tarifa, terminal, servicios y duración."
                  en="Vacay Queen Heather. (2026, March 15). Cancun Airport to Playa del Carmen — ADO Bus Step-by-Step (Easy & Cheap!) [Video]. YouTube. Supplied transcript used for dated fare, terminal, amenity and elapsed-time observations."
                />{" "}
                <ExternalLink href="https://www.youtube.com/watch?v=yHEigpuro9g">YouTube</ExternalLink>
              </li>
              <li id="fuente-2">
                <Bilingual
                  es="Vega, A. (2021, 5 de mayo). Transporte ECONÓMICO en Playa del Carmen (Transporte Publico!!) [Video]. YouTube. Transcripción proporcionada, usada para la tarifa histórica a Carrillo, la descripción de salidas al llenarse y el margen de espera sugerido."
                  en="Vega, A. (2021, May 5). Transporte ECONÓMICO en Playa del Carmen (Transporte Publico!!) [Video]. YouTube. Supplied transcript used for the historical Carrillo fare, fill-and-go description and waiting-time suggestion."
                />{" "}
                <ExternalLink href="https://youtu.be/L-FZpZhdydg">YouTube</ExternalLink>
              </li>
              <li id="fuente-3">
                <Bilingual
                  es="ADO. Sitio oficial y Playa del Carmen Bus Stations: Quinta Avenida & Alterna; guía de terminales. Use la información de reservación por fecha, origen y destino para horarios y tarifas actuales."
                  en="ADO. Official website and Playa del Carmen Bus Stations: Quinta Avenida & Alterna; station guide. Use date-, origin- and destination-specific booking information for current schedules and fares."
                />{" "}
                <ExternalLink href="https://www.ado.com.mx/">ADO</ExternalLink>
              </li>
              <li id="fuente-4">
                <Bilingual
                  es="Transcripción proporcionada por el usuario, Terminal de colectivos Tulum / Shuttle bus, sin fecha ni URL. Usada solo como contexto de un colectivo local de Tulum."
                  en="User-supplied transcript, Terminal de colectivos Tulum / Shuttle bus, undated and without an accompanying URL. Used only as contextual evidence about a local Tulum colectivo."
                />
              </li>
              <li id="fuente-5">
                <Bilingual
                  es="Coordenadas de terminales y enlaces cortos de Google Maps proporcionados por el usuario para Aeropuerto de Cancún, Playa del Carmen, Tulum y Felipe Carrillo Puerto, recibidos en diciembre de 2026."
                  en="User-supplied terminal coordinates and Google Maps short links for Cancún Airport, Playa del Carmen, Tulum and Felipe Carrillo Puerto, received December 2026."
                />
              </li>
              <li id="fuente-6">
                <Bilingual
                  es="Captura de la terminal de FCP proporcionada por el usuario, con atribución visible ©2020 Google. Usada solo para reconocimiento visual."
                  en="User-supplied FCP terminal screenshot, containing visible ©2020 Google attribution. Used for visual recognition only."
                />
              </li>
              <li id="fuente-7">
                <Bilingual
                  es="Colaboradores de OpenStreetMap. Mapas callejeros. Mosaicos servidos por tile.openstreetmap.de. La vista general usa el GeoJSON de carreteras regionales del proyecto FCPqroo; el corredor norte es esquemático."
                  en="OpenStreetMap contributors. Street maps. Tiles served by tile.openstreetmap.de. Route overview uses the FCPqroo project’s regional-highways GeoJSON; the northern corridor is schematic."
                />{" "}
                <ExternalLink href="https://www.openstreetmap.org/copyright">OpenStreetMap</ExternalLink>
              </li>
              <li id="fuente-8">
                <Bilingual
                  es="Cartel del Sindicato de Taxistas de Tulum proporcionado por el usuario, Clínica Médica Tiburones del Caribe, sin fecha. Horario y teléfono transcritos de la imagen."
                  en="User-supplied Sindicato de Taxistas de Tulum poster, Clínica Médica Tiburones del Caribe, undated. Hours and appointment number transcribed from the image."
                />
              </li>
              <li id="fuente-9">
                <Bilingual
                  es="Cálculos de rutas peatonales de Open Source Routing Machine (OSRM) mediante routing.openstreetmap.de, generados en diciembre de 2026, con coordenadas proporcionadas por el usuario para Turística 20.62267152878581, −87.07517192296496 y coordenadas de trabajo para Alterna 20.62937, −87.07427. Las distancias y los tiempos del modelo no son indicaciones peatonales verificadas en campo."
                  en="Open Source Routing Machine (OSRM) pedestrian route calculations via routing.openstreetmap.de, generated December 2026, using user-supplied Turística coordinates 20.62267152878581, −87.07517192296496 and working Alterna coordinates 20.62937, −87.07427. Distances and model times are not field-verified walking directions."
                />{" "}
                <ExternalLink href="https://routing.openstreetmap.de/">OSRM</ExternalLink>
              </li>
              <li id="fuente-10">
                <Bilingual
                  es="Omniglot. Useful phrases in Yucatec Maya; Yucatán Today. (2025, 19 de febrero). Say It in Maya. Usadas para las frases de cortesía y la nota cultural. La ortografía varía entre fuentes."
                  en="Omniglot. Useful phrases in Yucatec Maya; Yucatán Today. (2025, February 19). Say It in Maya. Used for the courtesy phrases and cultural-language note. Spellings vary between sources."
                />{" "}
                <ExternalLink href="https://www.omniglot.com/language/phrases/yucatec-maya.php">Omniglot</ExternalLink>{" · "}
                <ExternalLink href="https://yucatantoday.com/en/blog/say-it-in-maya">Yucatán Today</ExternalLink>
              </li>
            </ol>

            <h5 id="confirmacion-mismo-dia"><Bilingual es="Lista de confirmación para el mismo día" en="Same-day confirmation checklist" /></h5>
            <p className="guide-table-hint">
              <Bilingual
                es="Deslice la tabla horizontalmente para ver todas las columnas."
                en="Scroll the table horizontally to see every column."
              />
            </p>
            <div className="guide-table-wrap" role="region" tabIndex={0} aria-labelledby="confirmacion-mismo-dia">
              <table className="guide-table guide-table--checklist">
                <thead>
                  <tr>
                    <th><Bilingual es="Dónde" en="Where" /></th>
                    <th><Bilingual es="Confirme verbalmente o en el boleto oficial" en="Confirm verbally or on the official ticket" /></th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row"><Bilingual es="Aeropuerto de Cancún" en="Cancún Airport" /></th>
                    <td><Bilingual es="Punto oficial ADO, próxima salida, tarifa actual, nombre de la terminal en Playa, andén y procedimiento de equipaje." en="Official ADO point, next departure, current fare, Playa station name, platform and luggage procedure." /></td>
                  </tr>
                  <tr>
                    <th scope="row"><Bilingual es="ADO de Playa" en="Playa ADO" /></th>
                    <td><Bilingual es="Su terminal real, todas las maletas recuperadas, opción segura de traslado y ruta actual al colectivo." en="Your actual station, all luggage retrieved, safe transfer choice and current route to the colectivo." /></td>
                  </tr>
                  <tr>
                    <th scope="row"><Bilingual es="Parada del colectivo" en="Colectivo stand" /></th>
                    <td><Bilingual es="Destino directo a FCP, tarifa, próxima y última salida, espacio de equipaje y punto exacto de descenso en FCP." en="Direct FCP destination, fare, next and last departure, luggage space and exact FCP drop-off." /></td>
                  </tr>
                  <tr>
                    <th scope="row">FCP</th>
                    <td><Bilingual es="Parada exacta, todas las pertenencias recogidas, opción actual para el último tramo y gestiones independientes del regreso." en="Exact stop, all belongings collected, current last-mile option and separate return-journey arrangements." /></td>
                  </tr>
                </tbody>
              </table>
            </div>
            <TransportNote
              safety
              es="Preparada para el proyecto de directorio FCPqroo. Es una guía de orientación, no una publicación del operador ni una auditoría de seguridad en campo. Ninguna tarifa, horario, parada, sanitario, establecimiento de comida, servicio del vehículo, cruce vial o condición peatonal debe considerarse garantizado sin confirmación el mismo día."
              en="Prepared for the FCPqroo directory project. This is an orientation guide, not an operator publication or a field safety audit. No fare, schedule, stand, washroom, food establishment, vehicle service, road crossing or pedestrian condition should be treated as guaranteed without same-day confirmation."
            />
          </TransportSection>
        </div>
      </div>
    </section>
  );
}

export const metadata = {
  title: "Guía del Viajero 2026 — Felipe Carrillo Puerto",
  description:
    "Cómo llegar, qué hacer y esenciales prácticos para visitar Felipe Carrillo Puerto y la Zona Maya de Quintana Roo. Getting there, what to do, and practical essentials.",
};

export default function Guia() {
  return (
    <main className="guide-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(guideData).replace(/</g, "\\u003c") }}
      />

      <p>
        <a href="/">
          <span className="l10n-es">← Volver al mapa</span>
          <span className="l10n-en">← Back to the map</span>
        </a>
      </p>

      <h1 style={{ fontSize: "1.7rem", lineHeight: 1.3 }}>
        <Es>Felipe Carrillo Puerto — Guía del Viajero 2026</Es>{" "}
        <span className="guide-en l10n-en" lang="en" style={{ fontSize: "0.62em", fontWeight: 400 }}>
          Felipe Carrillo Puerto — Visitor&apos;s Guide 2026
        </span>
      </h1>

      <div style={note}>
        <p style={{ margin: 0 }}>
          <Es>📌 Guía para viajeros que ya están en México: cómo llegar, qué hacer y lo esencial
          (dinero, teléfono, seguridad, salud).</Es>{" "}
          <En>For travelers already in Mexico: getting there, what to do, and the practical
          essentials.</En>
        </p>
      </div>

      <h2 style={h2}>
        <Es>¿Por qué visitar?</Es> <En>Why visit?</En>
      </h2>
      <p>
        <Es>Felipe Carrillo Puerto (~80,000 hab.) es la capital cultural de la Zona Maya: un pueblo
        maya vivo, no un resort. Fue capital de la nación maya independiente durante la Guerra de
        Castas y sigue siendo una de las comunidades de más fuerte identidad maya de México — el
        maya yucateco se habla a diario en hogares y mercados junto al español. Ven por Sian
        Ka&apos;an sin las multitudes de Tulum, el ecoturismo comunitario, la comida regional a
        precio local y una ventana a la cultura maya viva. Es también {placeLink("estacion-tren-maya-felipe-carrillo-puerto", "estación del Tren Maya")}, un traslado fácil entre Tulum y Bacalar/Chetumal.</Es>{" "}
        <En>It is the cultural capital of the Zona Maya — a living Maya town, not a resort, and an
        easy Tren Maya stop between Tulum and Bacalar/Chetumal.</En>
      </p>
      <p>
        <em>
          <Es>Espéralo así: una ciudad provincial tranquila — sin clubes de playa, sin cadenas
          hoteleras, pocos hablantes de inglés. Ese es el punto.</Es>{" "}
          <En>Expect a modest, working provincial town — that&apos;s the point.</En>
        </em>
      </p>

      <h2 style={h2}>
        <Es>Cómo llegar</Es> <En>Getting there</En>
      </h2>

      <h3 style={h3}>
        <Es>Tren Maya (recomendado)</Es> <En>Tren Maya (recommended)</En>
      </h3>
      <ul>
        <li style={li}>
          <Es>{placeLink("estacion-tren-maya-felipe-carrillo-puerto", "Estación completa")} en el Tramo 6 (Tulum–Chetumal) con
          servicios de turismo Maya Ka&apos;an.</Es>{" "}
          <En>Full station on Segment 6 (Tulum–Chetumal) with Maya Ka&apos;an tourism services.</En>
        </li>
        <li style={li}>
          <Es>Desde Tulum: ~1 h. Desde Cancún: ~3.5 h. Hacia Bacalar ~45 min y Chetumal ~1
          h.</Es>{" "}
          <En>From Tulum: ~1 h. From Cancún: ~3.5 h. Bacalar ~45 min and Chetumal ~1 h away.</En>
        </li>
        <li style={li}>
          <Es>Boletos y horarios en la app oficial del Tren Maya; reserva con anticipación los
          fines de semana.</Es>{" "}
          <En>Tickets via the official Tren Maya app; book ahead on weekends.</En>
        </li>
      </ul>
      <h3 style={h3}>ADO y colectivos</h3>
      <ul>
        <li style={li}>
          <Es>{placeLink("terminal-ado-felipe-carrillo-puerto", "Terminal ADO")} en el centro: Tulum ~1 h, Playa del Carmen ~2 h,
          Cancún ~3.5–4 h, Chetumal/Bacalar ~1.5–2 h. Boletos en la app ADO.</Es>{" "}
          <En>Downtown ADO terminal: Tulum ~1 h, Playa del Carmen ~2 h, Cancún ~3.5–4 h,
          Chetumal/Bacalar ~1.5–2 h. Tickets in the ADO app.</En>
        </li>
        <li style={li}>
          <Es>Colectivos a Tulum (~MXN 60–80) desde las salidas junto a la terminal; pregunta por
          &quot;Carrillo&quot;.</Es>{" "}
          <En>Colectivos to Tulum from stands near the terminal; ask for &quot;Carrillo&quot;.</En>
        </li>
        <li style={li}>
          <Es>En auto: carretera 307 al sur de Tulum (~55 km); topes frecuentes. Maneja solo de
          día.</Es> <En>By car: Hwy 307 south from Tulum (~55 km); daytime driving only.</En>
        </li>
      </ul>

      <TransportGuide />

      <h2 style={h2}>
        <Es>Qué hacer</Es> <En>What to do</En>
      </h2>
      <h3 style={h3}>
        <Es>En el centro</Es> <En>In town</En>
      </h3>
      <ul>
        <li style={li}>
          <strong>{placeLink("santuario-de-la-cruz-parlante-fcp", "Santuario de la Cruz Parlante")}</strong> —{" "}
          <Es>corazón espiritual de la Guerra de Castas; sitio de peregrinación activo. Vístete con
          modestia, pide permiso para fotos, sin sombrero ni calzado al entrar.</Es>{" "}
          <En>Active pilgrimage site: dress modestly, no hats or shoes inside, ask before
          photographing.</En>
        </li>
        <li style={li}>
          <strong>{placeLink("museo-de-la-ciudad-felipe-carrillo-puerto", "Museo de la Ciudad")}</strong> y{" "}
          <strong>{placeLink("casa-de-la-cultura-felipe-carrillo-puerto", "Casa de la Cultura")}</strong> (Plaza Cívica) —{" "}
          <Es>historia local, galerías y la tienda de artesanías mayas Kábo&apos;ob Ku
          Meyajo&apos;ob.</Es>{" "}
          <En>City history, galleries and the Maya artisan shop on the plaza.</En>
        </li>
        <li style={li}>
          <strong>{placeLink("iglesia-de-san-servacio-felipe-carrillo-puerto", "Iglesia de la Santa Cruz")}</strong> y{" "}
          <strong>{placeLink("pila-de-los-azotes-felipe-carrillo-puerto", "Pila de los Azotes")}</strong> —{" "}
          <Es>circuito del centro histórico.</Es> <En>Historic-center circuit.</En>
        </li>
        <li style={li}>
          <strong>{placeLink("mercado-felipe-carrillo-puerto", "Mercado municipal")}</strong> —{" "}
          <Es>cochinita pibil, panuchos, salbutes, kibi y aguas frescas.</Es>{" "}
          <En>Yucatecan food at its best.</En>
        </li>
        <li style={li}>
          <strong>{placeLink("el-tekaxeno-mercado-fcp", "El Tekaxeño")}</strong> (interior del
          Mercado Público):{" "}
          <Es>cocina yucateca casera — queso relleno, cochinita pibil, salbutes y más; por orden o
          media orden, hasta las 4 pm.</Es>{" "}
          <En>Home-style Yucatecan kitchen inside the Public Market; full or half portions until 4
          PM.</En>
        </li>
        <li style={li}>
          <strong>{placeLink("restaurante-epico", "Restaurante Épico")}</strong> (Col. Francisco
          May): <Es>platillos para compartir, terraza y ambiente local.</Es>{" "}
          <En>Small plates, terrace and a local atmosphere.</En>
        </li>
        <li style={li}>
          <strong>{placeLink("balam-nah-felipe-carrillo-puerto", "Balam-Nah")}</strong> —{" "}
          <Es>centro cultural y museo maya con acceso a la laguna: exposiciones, talleres,
          cafetería y zona para acampar; verificado en campo en 2026.</Es>{" "}
          <En>Maya cultural center and museum with lagoon access — exhibitions, workshops, a
          cafeteria and camping areas; field-verified 2026.</En>
        </li>
        <li style={li}>
          <strong>
            <a href="/tours/tulum-noj-kaaj">Noj Kaaj — Ruta de la Resistencia</a>
          </strong>{" "}
          — <Es>recorrido comunitario a pie de cinco estaciones por el centro: historia caminada,
          comida tradicional y música, con traductor de inglés; cada aportación va directamente a
          familias locales.</Es>{" "}
          <En>A five-station community walking route through downtown — history walked, tasted
          and heard, with an English translator; every contribution goes directly to local
          families.</En>
        </li>
      </ul>
      <figure className="guide-figure">
        <img
          src="/img/guia/el-tekaxeno.webp"
          alt="La cocina de El Tekaxeño en el Mercado Público de Felipe Carrillo Puerto / El Tekaxeño's home-style kitchen in the Public Market"
          width={1200}
          height={892}
          loading="lazy"
          decoding="async"
        />
        <figcaption>
          <Es>Cocina yucateca casera en el Mercado Público.</Es>{" "}
          <En>Home-style Yucatecan cooking at the Public Market.</En>
        </figcaption>
      </figure>
      <h3 style={h3}>
        <Es>Naturaleza y comunidades</Es> <En>Nature &amp; communities</En>
      </h3>
      <ul>
        <li style={li}>
          <strong>{placeLink("zona-arqueologica-muyil-chunyaxche", "Muyil (Chunyaxché)")}</strong> (~30
          min): <Es>zona arqueológica en la selva + camino de maderas +{" "}
          {placeLink("laguna-muyil-flotador-sian-kaan", "flotador por el canal Maya en Laguna Muyil")}, operado
          por guías comunitarios (2–3 h). Ve temprano.</Es>{" "}
          <En>Jungle ruins + boardwalk + the famous Maya-canal float with community guides; go
          early.</En>
        </li>
        <li style={li}>
          <strong>{placeLink("reserva-much-kanan-kaax-siijil-noh-ha", "Reserva Much Kanan K&apos;áax / Síijil Noh Ha")}</strong> (~10 km):{" "}
          <Es>cabañas rústicas, kayak, temazcal y comida casera; reserva por WhatsApp.</Es>{" "}
          <En>Community reserve: cabins, kayaking, temazcal, home cooking.</En>
        </li>
        <li style={li}>
          <strong>{placeLink("selva-morena", "Selva Morena")}</strong> (~20 min del centro):{" "}
          <Es>cabañas con jacuzzi, temazcal, ceremonia de cacao y restaurante orgánico.</Es>{" "}
          <En>Contemporary Maya-style cabins with jacuzzi, temazcal, cacao ceremony and organic
          restaurant.</En>
        </li>
        <li style={li}>
          <strong>{placeLink("museo-de-la-guerra-de-castas-tihosuco", "Tihosuco")}</strong> (~1 h):{" "}
          <Es>Museo de la Guerra de Castas, templo colonial con mural y talleres de
          artesanía.</Es>{" "}
          <En>Caste War Museum, colonial church mural, artisan workshops.</En>
        </li>
        <li style={li}>
          <strong>{placeLink("kantemo-cueva-de-las-serpientes-colgantes", "Cueva de las Serpientes Colgantes, Kantemó")}</strong>:{" "}
          <Es>al atardecer, murciélagos y culebras en pleno vuelo; tour comunitario.</Es>{" "}
          <En>Dusk bat flight and hunting snakes; community tour on a dirt road.</En>
        </li>
        <li style={li}>
          <strong>{placeLink("casa-saastal", "Casa Sáastal")}</strong> (Col. Francisco May):{" "}
          <Es>recorridos educativos dedicados a las abejas nativas sin aguijón, con apoyo de
          CONANP — ideal para familias; cita previa por WhatsApp.</Es>{" "}
          <En>Hands-on tours dedicated to native stingless bees (CONANP-supported), great for
          families; by appointment.</En>
        </li>
        <li style={li}>
          <strong>{placeLink("tumben-chankaj", "Tumben Chankaj")}</strong> (~10 min):{" "}
          <Es>balneario y campamento junto a la laguna: poza para nadar, renta de hamacas y
          cabañas sencillas, y amplio espacio para RV; cocina los fines de semana (~$50 MXN por
          persona; verificado en 2026).</Es>{" "}
          <En>Lagoon-side swimming spot and campground minutes from downtown — swimming area,
          hammock and simple-cabin rental, and ample RV space; weekend kitchen (~MX$50 entry;
          field-verified 2026).</En>
        </li>
      </ul>

      <h2 style={h2}>
        <Es>Dónde dormir</Es> <En>Where to stay</En>
      </h2>
      <ul>
        <li style={li}>
          <strong>{placeLink("balam-nah-felipe-carrillo-puerto", "Balam-Nah")}</strong> —{" "}
          <Es>la mejor base en RV o con presupuesto mínimo: zona de camping junto a la laguna,
          a minutos del centro para víveres, agua y hielo. Estamos empezando: con aviso previo
          preparamos limpieza, insumos y comida — en llegadas de último momento no podemos
          ofrecer comida ni servicios, así que llega autosuficiente. Para comer sin depender de
          aviso, compra en el pueblo antes de llegar: {placeLink("el-tekaxeno-mercado-fcp", "El Tekaxeño")}{" "}
          en el mercado (cocina yucateca para llevar, hasta las 4 pm), {placeLink("el-pollo-caribeno", "El Pollo Caribeño")}{" "}
          (pollo para llevar, 10:00–17:00), el lechón del mercado los fines de semana, o{" "}
          {placeLink("sukai", "SUKAI")} para la cena (jueves a lunes, 17:00–22:30). Viajeros de
          RV lo registran en{" "}
          <a
            href="https://ioverlander.com/places/8d33b2aa-009a-4915-ac52-6775b96a5568"
            target="_blank"
            rel="noopener noreferrer"
          >
            iOverlander
          </a>
          ; confirma por WhatsApp la tarifa por noche y los detalles de RV (conexiones, agua,
          acceso para tu vehículo).</Es>{" "}
          <En>The best base for RV or minimal-budget travel: a camping area by the lagoon,
          minutes from town for groceries, water and ice. We're just starting out: with advance
          notice we can prepare cleaning, supplies and food — on short notice we can't offer
          food or services, so arrive self-sufficient. For meals without advance notice, buy in
          town before arriving: {placeLink("el-tekaxeno-mercado-fcp", "El Tekaxeño")} at the
          market (Yucatecan food to go, until 4 PM), {placeLink("el-pollo-caribeno", "El Pollo Caribeño")}{" "}
          (chicken to go, 10 AM–5 PM), weekend lechón at the market, or {placeLink("sukai", "SUKAI")}{" "}
          for dinner (Thursday to Monday, 5–10:30 PM). RV travelers list it on{" "}
          <a
            href="https://ioverlander.com/places/8d33b2aa-009a-4915-ac52-6775b96a5568"
            target="_blank"
            rel="noopener noreferrer"
          >
            iOverlander
          </a>
          ; confirm the nightly rate and RV specifics (hookups, water, rig access) by
          WhatsApp.</En>
        </li>
        <li style={li}>
          <strong>{placeLink("hotel-aldea-cruzoob", "Hotel Aldea Cruzo'ob — Cabañas y Restaurante")}</strong>{" "}
          (~10 min del centro):{" "}
          <Es>cabañas amplias y frescas con alberca, restaurante y wifi; acepta mascotas;
          verificado en campo en 2026 — reserva por{" "}
          <a
            href="https://www.booking.com/hotel/mx/aldea-cruzo-ob-felipe-carrillo-puerto1.html"
            target="_blank"
            rel="noopener noreferrer"
          >
            Booking.com
          </a>
          .</Es>{" "}
          <En>Large, airy cabins with pool, restaurant and WiFi; pet friendly; field-verified
          2026 — book via Booking.com.</En>
        </li>
        <li style={li}>
          <strong>{placeLink("hotel-salome", "Hotel Salome")}</strong> (centro):{" "}
          <Es>opción económica a dos cuadras de la terminal: habitaciones limpias con aire
          acondicionado y alberca.</Es>{" "}
          <En>Budget option two blocks from the bus terminal: clean air-conditioned rooms and a
          pool.</En>
        </li>
        <li style={li}>
          <strong>{placeLink("camino-al-mar-hotel", "Camino al Mar Hotel")}</strong>:{" "}
          <Es>habitaciones de ~$500 MXN con aire acondicionado y WiFi; también renta kayaks para
          la laguna.</Es>{" "}
          <En>Rooms around MX$500 with air conditioning and WiFi; also rents kayaks for the
          lagoon.</En>
        </li>
        <li style={li}>
          <strong>{placeLink("tumben-chankaj", "Tumben Chankaj")}</strong> (~10 min):{" "}
          <Es>camping y RV junto a la laguna.</Es>{" "}
          <En>Lagoon-side camping and RV.</En>
        </li>
        <li style={li}>
          <strong>{placeLink("hotel-tihosuco-colonial", "Hotel Tihosuco Colonial")}</strong>{" "}
          (Tihosuco, ~1 h):{" "}
          <Es>alberca, restaurante tradicional y habitaciones familiares — la base ideal para la
          ruta de la Guerra de Castas; reserva por{" "}
          <a
            href="https://www.booking.com/hotel/mx/tihosuco-colonial.html"
            target="_blank"
            rel="noopener noreferrer"
          >
            Booking.com
          </a>
          .</Es>{" "}
          <En>Pool, traditional restaurant and family rooms — the perfect base for the Caste War
          route; book via Booking.com.</En>
        </li>
        <li style={li}>
          <strong>{placeLink("selva-morena", "Selva Morena")}</strong> (~20 min):{" "}
          <Es>cabañas con jacuzzi, temazcal y cacao — bienestar en la selva; reserva por{" "}
          <a
            href="https://selvamorenareserva.wixsite.com/selva-morena"
            target="_blank"
            rel="noopener noreferrer"
          >
            su sitio web
          </a>{" "}
          o Booking.</Es>{" "}
          <En>Cabins with jacuzzi, temazcal and cacao — book via their website or Booking.</En>
        </li>
        <li style={li}>
          <strong>{placeLink("reserva-much-kanan-kaax-siijil-noh-ha", "Reserva Much Kanan K&apos;áax")}</strong>:{" "}
          <Es>cabañas rústicas dentro de la reserva.</Es>{" "}
          <En>Rustic cabins inside the community reserve itself.</En>
        </li>
      </ul>

      <h2 style={h2}>
        <Es>Cuándo ir</Es> <En>When to come</En>
      </h2>
      <p>
        <Es>Temporada alta de noviembre a abril — y agenda cultural todo el año. Consulta los{" "}
        <a href="/eventos">próximos eventos</a>: el Festival de la Xtáabay (octubre), las veladas
        de Día de Muertos en el museo (finales de octubre), el Festival de Cultura del Caribe con
        Belice (noviembre) y la gran feria de la Santa Cruz (23 de abril–3 de mayo). Este mes:
        el Festival Ko&apos;one&apos;ex K&apos;aay y el Festival Gastronómico SIKIL (28 de noviembre)
        y las funciones gratuitas del Festival CICLOS de cine (23–27 de noviembre).</Es>{" "}
        <En>High season is November–April, with a full cultural calendar year-round — see the
        events board for the Xtabay Festival (October), Día de Muertos evenings (late October),
        the Caribbean Culture Festival with Belize (November) and the Santa Cruz fair (April
        23–May 3).</En>
      </p>
      <figure className="guide-figure guide-figure--portrait">
        <img
          src="/img/guia/janal-pixan.webp"
          alt="Cartel del Janal Pixan, las veladas de Día de Muertos del museo / Janal Pixan poster for the museum's Day of the Dead evenings"
          width={900}
          height={1200}
          loading="lazy"
          decoding="async"
        />
        <figcaption>
          <Es>Janal Pixan: las ánimas recorren las calles a finales de octubre.</Es>{" "}
          <En>Janal Pixan: the souls walk the streets in late October.</En>
        </figcaption>
      </figure>

      <h2 style={h2}>
        <Es>Esenciales prácticos</Es> <En>Practical essentials</En>
      </h2>
      <ul>
        <li style={li}>
          <strong>
            <Es>Dinero</Es> <En>Money</En>:
          </strong>{" "}
          <Es>usa cajeros dentro de bancos; al preguntarte &quot;¿Acepta la conversión?&quot;
          siempre di que no. Efectivo para mercado, colectivos, cuotas comunitarias y cenotes —
          lleva billetes chicos (50/100/200).</Es>{" "}
          <En>Use indoor bank ATMs, decline conversion, carry small bills — cash is king.</En>
        </li>
        <li style={li}>
          <strong>
            <Es>Teléfono</Es> <En>Phone</En>:
          </strong>{" "}
          <Es>Telcel funciona bien en el pueblo, mal en la reserva. Descarga el mapa sin conexión
          de fcpqroo.mx antes de salir.</Es>{" "}
          <En>Download the site&apos;s offline map before heading into the reserve.</En>
        </li>
        <li style={li}>
          <strong>
            <Es>Idioma</Es> <En>Language</En>:
          </strong>{" "}
          <Es>el maya se habla tanto como el español; el inglés es raro. &quot;Ma&apos;aloob&quot;
          (bien) y &quot;Bix a beel?&quot; (¿cómo estás?) abren puertas.</Es>{" "}
          <En>A few Maya words open doors; English is rare.</En>
        </li>
        <li style={li}>
          <strong>
            <Es>Seguridad</Es> <En>Safety</En>:
          </strong>{" "}
          <Es>pueblo tranquilo y familiar; taxis de sitio de noche, no manejes de noche en
          caminos rurales.</Es>{" "}
          <En>Quiet town; use sitio taxis at night; no night driving on rural roads.</En>
        </li>
        <li style={li}>
          <strong>
            <Es>Salud</Es> <En>Health</En>:
          </strong>{" "}
          <Es>dengue presente en el interior — repelente mañana y tarde; agua embotellada; seguro
          con evacuación (los centros de referencia son Chetumal y Cancún).</Es>{" "}
          <En>Repellent for dengue, bottled water, evacuation insurance.</En>
        </li>
        <li style={li}>
          <strong>
            <Es>Comida</Es> <En>Food</En>:
          </strong>{" "}
          <Es>el mercado es la joya; el lechón de fin de semana es famoso en la región — sigue el
          humo y la fila local.</Es>{" "}
          <En>Weekend lechón is famous — follow the smoke and the local line.</En>
        </li>
        <li style={li}>
          <strong>
            <Es>Etiqueta</Es> <En>Etiquette</En>:
          </strong>{" "}
          <Es>saluda antes de preguntar (&quot;Buenos días&quot;), viste con modestia, pide
          permiso para fotos de personas o ceremonias, paga con gusto las cuotas
          comunitarias.</Es>{" "}
          <En>Greet first, dress modestly, ask before photos, pay community fees gladly.</En>
        </li>
      </ul>

      <h2 style={h2}>
        <Es>Itinerario sugerido de 2 días</Es> <En>Suggested 2-day itinerary</En>
      </h2>
      <p>
        <strong>
          <Es>Día 1:</Es> <En>Day 1</En>:
        </strong>{" "}
        <Es>llega en Tren Maya al mediodía; comida corrida en la plaza, Museo de la Ciudad + Casa
        de la Cultura + mercado; tarde en Síijil Noh Ha (kayak y cena con familia local, con
        reserva); lechón si es fin de semana.</Es>{" "}
        <En>Arrive by train, town cultural circuit, then Much Kanan K&apos;áax in the late
        afternoon.</En>
      </p>
      <p>
        <strong>
          <Es>Día 2:</Es> <En>Day 2</En>:
        </strong>{" "}
        <Es>Muyil temprano (7:30): ruinas + flotador del canal con guías comunitarios (de vuelta
        al mediodía); comida en FCP; cenote o Santuario por la tarde; Tren Maya de tarde hacia
        Bacalar/Chetumal o de vuelta a Tulum.</Es>{" "}
        <En>Early Muyil ruins + canal float, lunch in town, optional cenote, afternoon train
        onward.</En>
      </p>

      <h2 style={h2}>
        <Es>Referencia rápida</Es> <En>Quick reference</En>
      </h2>
      <ul>
        <li style={li}>
          <strong>
            <Es>Mapa</Es> <En>Map</En>:
          </strong>{" "}
          <Es>fcpqroo.mx — guarda el mapa sin conexión antes de entrar a la reserva.</Es>{" "}
          <En>save the offline map.</En>
        </li>
        <li style={li}>
          <strong>
            <Es>Zona horaria</Es> <En>Time zone</En>:
          </strong>{" "}
          <Es>Quintana Roo (Este, sin horario de verano).</Es> <En>Eastern, no DST.</En>
        </li>
        <li style={li}>
          <strong>
            <Es>Mejores meses</Es> <En>Best months</En>:
          </strong>{" "}
          <Es>nov–abr; 3 de mayo (Santa Cruz) para la peregrinación grande.</Es>{" "}
          <En>Nov–Apr; May 3 pilgrimage.</En>
        </li>
        <li style={li}>
          <strong>
            <Es>Efectivo sugerido</Es> <En>Suggested cash</En>:
          </strong>{" "}
          <Es>MXN 1,500–2,000 en billetes chicos para 2 días.</Es>{" "}
          <En>small-bill cash buffer for 2 days.</En>
        </li>
        <li style={li}>
          <strong>Emergencias:</strong> 911
        </li>
      </ul>

      <h2 style={h2}>
        <Es>¿Tienes un negocio o experiencia?</Es> <En>Own a business or experience?</En>
      </h2>
      <p>
        <Es>Aparece en esta guía, en el mapa y en el directorio — gratis, para siempre. Escríbenos
        por WhatsApp al 984 184 1313.</Es>{" "}
        <En>Appear in this guide, on the map and in the directory — free, forever. WhatsApp 984
        184 1313.</En>
      </p>

      <p style={{ marginTop: "3rem", fontSize: "0.85rem", opacity: 0.7 }}>
        <Es>Guía 2026 elaborada con el mapa local oficial de fcpqroo.mx y el programa de turismo
        comunitario Maya Ka&apos;an. Verifica horarios y tarifas antes de viajar.</Es>{" "}
        <En>Built from the official fcpqroo.mx local map and the Maya Ka&apos;an community tourism
        program; verify schedules and fares before traveling.</En>
      </p>
    </main>
  );
}
