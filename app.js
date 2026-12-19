/* global EventSource, Notification */
const PUBLIC_SHARE_BASE_URL = 'https://chispippen.github.io/';
const PUBLIC_MOBILE_URL = 'https://chispippen.github.io/?nomad=v31';
const PUBLIC_EASY_INSTALL_URL = 'https://chispippen.github.io/?nomad=v31&install=1';
const PRICE_CHANGE_DISCLAIMER_TEXT =
  'Es probable que los precios se hayan modificado debido a que en cada momento cambian.';

function buildTpRedirectUrl(programId, targetUrl, affOverride = null) {
  const aff = affOverride || (typeof state !== 'undefined' && state.affiliates) || {};
  const marker = String(aff.travelpayoutsMarker || '822667').trim() || '822667';
  const trs = String(aff.travelpayoutsTrs || '617640').trim() || '617640';
  return `https://tp.media/r?marker=${encodeURIComponent(marker)}&trs=${encodeURIComponent(trs)}&p=${programId}&u=${encodeURIComponent(targetUrl)}`;
}

const PORTAL_COMMISSION_META = {
  kiwi: {
    key: 'kiwi',
    label: '🟢 Kiwi.com (Activo en tu Travelpayouts)',
    pctLabel: '3% por boleto vendido',
    payoutModel: 'CPA vuelos nacionales e internacionales — APROBADO y pagando en tu cuenta 822667',
    signupUrl: 'https://www.travelpayouts.com/',
    estRate: 0.03,
    estConv: 0.035,
    minClickEstMxn: 18
  },
  aviasales: {
    key: 'aviasales',
    label: '🟦 Aviasales (Activo en tu Travelpayouts)',
    pctLabel: '~1.2% – 1.5% por vuelo',
    payoutModel: 'CPA comparador global de vuelos — APROBADO y pagando en tu cuenta 822667',
    signupUrl: 'https://www.travelpayouts.com/',
    estRate: 0.014,
    estConv: 0.04,
    minClickEstMxn: 15
  },
  hotellook: {
    key: 'hotellook',
    label: '🏨 Hotellook (Activo en tu Travelpayouts)',
    pctLabel: '4% – 5% por estancia',
    payoutModel: 'CPA comparador de hoteles — APROBADO y pagando en tu cuenta 822667',
    signupUrl: 'https://www.travelpayouts.com/',
    estRate: 0.045,
    estConv: 0.038,
    minClickEstMxn: 17
  },
  esim: {
    key: 'esim',
    label: '📱 Airalo eSIM & CompensAir (Activos)',
    pctLabel: '10% – 12% eSIM · €15+ reclamos',
    payoutModel: 'CPA internet de viaje Airalo + reclamos de vuelo CompensAir — APROBADOS en 822667',
    signupUrl: 'https://www.travelpayouts.com/',
    estRate: 0.11,
    estConv: 0.06,
    minClickEstMxn: 16
  },
  hoteles: {
    key: 'hoteles',
    label: '🟥 Hoteles.com',
    pctLabel: '4% – 6% por reserva',
    payoutModel: 'CPA estancia completada (Expedia Group / Travelpayouts / CJ)',
    signupUrl: 'https://www.travelpayouts.com/',
    estRate: 0.05,
    estConv: 0.035,
    minClickEstMxn: 16
  },
  kayak: {
    key: 'kayak',
    label: '🟧 Kayak / Momondo',
    pctLabel: '50% rev-share (~$7–$19 MXN / clic)',
    payoutModel: 'Pago por clic calificado (CPC) + reservas en KAYAK Affiliate Network / Travelpayouts',
    signupUrl: 'https://affiliates.kayak.com/',
    estRate: 0,
    estConv: 1,
    minClickEstMxn: 14
  },
  skyscanner: {
    key: 'skyscanner',
    label: '🟦 Skyscanner',
    pctLabel: '50% rev-share (~1.5%–2% o CPC)',
    payoutModel: 'Reparto 50% de ingresos Skyscanner (Impact.com / Travelpayouts)',
    signupUrl: 'https://www.partners.skyscanner.net/affiliates/affiliate-products',
    estRate: 0.015,
    estConv: 0.045,
    minClickEstMxn: 12
  },
  booking: {
    key: 'booking',
    label: '🔷 Booking.com',
    pctLabel: '4% neto (~25%–40% rev-share)',
    payoutModel: 'CPA estancia de hotel completada (Travelpayouts / Booking Affiliates)',
    signupUrl: 'https://www.travelpayouts.com/',
    estRate: 0.04,
    estConv: 0.04,
    minClickEstMxn: 15
  },
  trip: {
    key: 'trip',
    label: '🟦 Trip.com',
    pctLabel: '5% – 7% Hoteles · 1.5% Vuelos',
    payoutModel: 'CPA paquetes, hoteles y vuelos (Travelpayouts / Trip.com Alliance)',
    signupUrl: 'https://www.trip.com/partners/index',
    estRate: 0.045,
    estConv: 0.035,
    minClickEstMxn: 15
  },
  expedia: {
    key: 'expedia',
    label: '🟨 Expedia',
    pctLabel: '3% – 6% Paquetes/Hoteles · 1% Vuelos',
    payoutModel: 'CPA paquetes Vuelo+Hotel y estancias (Expedia TAAP / CJ / Travelpayouts)',
    signupUrl: 'https://www.expediaagents.com/es-mx',
    estRate: 0.04,
    estConv: 0.032,
    minClickEstMxn: 14
  },
  despegar: {
    key: 'despegar',
    label: '🟪 Despegar',
    pctLabel: '3% – 5% Paquetes/Hoteles',
    payoutModel: 'CPA paquetes y hoteles en Latinoamérica',
    signupUrl: 'https://www.travelpayouts.com/',
    estRate: 0.035,
    estConv: 0.03,
    minClickEstMxn: 11
  },
  cruises: {
    key: 'cruises',
    label: '🚢 CruiseDirect / Cruceros',
    pctLabel: '4% – 6% del camarote',
    payoutModel: 'CPA cruceros reservados (CJ Affiliate → PayPal)',
    signupUrl: 'https://www.cruisedirect.com/affiliates',
    estRate: 0.05,
    estConv: 0.025,
    minClickEstMxn: 22
  },
  tours: {
    key: 'tours',
    label: '🎡 Tours y Parques (Civitatis/GYG/Klook)',
    pctLabel: '8% – 12% comisión alta',
    payoutModel: 'CPA tours, traslados, Disney y Universal (Civitatis / Travelpayouts)',
    signupUrl: 'https://www.civitatis.com/es/afiliados/',
    estRate: 0.09,
    estConv: 0.05,
    minClickEstMxn: 18
  },
  google: {
    key: 'google',
    label: '✈️ Google Flights / Hotels',
    pctLabel: '0% (Comparador referencia)',
    payoutModel: 'Sin comisión directa — usa Kayak, Skyscanner, Hoteles.com y Booking junto a Google para monetizar',
    signupUrl: '',
    estRate: 0,
    estConv: 0,
    minClickEstMxn: 0
  }
};

const FLIGHT_PLACE_NAMES = {
  CUN: 'Cancun', SJD: 'San Jose del Cabo', PVR: 'Puerto Vallarta', VER: 'Veracruz',
  BJX: 'Leon Guanajuato', QRO: 'Queretaro', AGU: 'Aguascalientes', MTY: 'Monterrey', GDL: 'Guadalajara', MEX: 'Mexico City',
  YVR: 'Vancouver', TIJ: 'Tijuana', SAN: 'San Diego',
  LAX: 'Los Angeles', ONT: 'Ontario California', OAK: 'Oakland California',
  SJC: 'San Jose California', SMF: 'Sacramento', FAT: 'Fresno California',
  IAH: 'Houston', DFW: 'Dallas', SAT: 'San Antonio', ORD: 'Chicago',
  ATL: 'Atlanta', SFO: 'San Francisco', MSY: 'New Orleans', MCO: 'Orlando',
  MIA: 'Miami', LAS: 'Las Vegas', MAD: 'Madrid', BCN: 'Barcelona',
  LIS: 'Lisbon', CDG: 'Paris', FCO: 'Rome', LHR: 'London',
  AMS: 'Amsterdam', PRG: 'Prague', NRT: 'Tokyo', HND: 'Tokyo Haneda', KIX: 'Osaka',
  KEF: 'Reykjavik Iceland', EDI: 'Edinburgh Scotland', GLA: 'Glasgow Scotland',
  OSL: 'Oslo Norway', BGO: 'Bergen Norway', TOS: 'Tromso Norway',
  SEA: 'Seattle'
};

const CRUISE_REGION_PHOTO_IDS = {
  Alaska: 'cruise-alaska',
  'Mar Báltico': 'cruise-baltico',
  Mediterráneo: 'cruise-mediterraneo',
  Islandia: 'cruise-islandia',
  Caribe: 'cruise-caribe',
  'Riviera Mexicana': 'cruise-pacifico',
  Asia: 'cruise-asia'
};

const POS_MARKETS_CLIENT = [
  { countryCode: 'MX', name: 'México (Sin VPN)', flag: '🇲🇽', currency: 'MXN', hl: 'es-419', expediaDomain: 'www.expedia.mx', kayakDomain: 'www.kayak.com.mx', skyscannerDomain: 'www.espanol.skyscanner.com', tripDomain: 'mx.trip.com', freeVpnTip: 'Directo desde México' },
  { countryCode: 'US', name: 'Estados Unidos (USD)', flag: '🇺🇸', currency: 'USD', hl: 'en-US', expediaDomain: 'www.expedia.com', kayakDomain: 'www.kayak.com', skyscannerDomain: 'www.skyscanner.com', tripDomain: 'us.trip.com', freeVpnTip: 'Gratis en ProtonVPN / Windscribe' },
  { countryCode: 'ES', name: 'España (EUR)', flag: '🇪🇸', currency: 'EUR', hl: 'es-ES', expediaDomain: 'www.expedia.es', kayakDomain: 'www.kayak.es', skyscannerDomain: 'www.skyscanner.es', tripDomain: 'es.trip.com', freeVpnTip: 'Gratis en Windscribe / TunnelBear' },
  { countryCode: 'CO', name: 'Colombia (COP)', flag: '🇨🇴', currency: 'COP', hl: 'es-CO', expediaDomain: 'www.expedia.com', kayakDomain: 'www.kayak.com.co', skyscannerDomain: 'www.skyscanner.com.co', tripDomain: 'co.trip.com', freeVpnTip: 'Gratis en TunnelBear' },
  { countryCode: 'GB', name: 'Reino Unido (GBP)', flag: '🇬🇧', currency: 'GBP', hl: 'en-GB', expediaDomain: 'www.expedia.co.uk', kayakDomain: 'www.kayak.co.uk', skyscannerDomain: 'www.skyscanner.net', tripDomain: 'uk.trip.com', freeVpnTip: 'Gratis en Windscribe' }
];

const ORIGIN_AIRPORTS_CLIENT = [
  { code: 'BJX', city: 'León, Guanajuato', shortLabel: 'Aeropuerto de León, Guanajuato (BJX)', isDefaultLeon: true, expediaOriginId: '6026555', expediaOriginName: 'León, Guanajuato, México (BJX-Del Bajío)' },
  { code: 'QRO', city: 'Querétaro, Qro.', shortLabel: 'Aeropuerto de Querétaro (QRO)', isDefaultLeon: false, expediaOriginId: '6031400', expediaOriginName: 'Aeropuerto Internacional de Querétaro, México (QRO)' },
  { code: 'AGU', city: 'Aguascalientes, Ags.', shortLabel: 'Aeropuerto de Aguascalientes (AGU)', isDefaultLeon: false, expediaOriginId: '', expediaOriginName: 'Aguascalientes, México (AGU)' },
  { code: 'MTY', city: 'Monterrey, Nuevo León', shortLabel: 'Aeropuerto de Monterrey (MTY)', isDefaultLeon: false, expediaOriginId: '5854285', expediaOriginName: 'Monterrey, Nuevo León, México (MTY-General Mariano Escobedo Intl.)' },
  { code: 'GDL', city: 'Guadalajara, Jalisco', shortLabel: 'Aeropuerto de Guadalajara (GDL)', isDefaultLeon: false, expediaOriginId: '4998215', expediaOriginName: 'Guadalajara, Jalisco, México (GDL-Don Miguel Hidalgo y Costilla Intl.)' },
  { code: 'MEX', city: 'Ciudad de México', shortLabel: 'Aeropuerto de Ciudad de México (MEX)', isDefaultLeon: false, expediaOriginId: '5784909', expediaOriginName: 'Ciudad de México, México (MEX-Aeropuerto Internacional de la Ciudad de México)' },
  { code: 'PVR', city: 'Puerto Vallarta, Jalisco', shortLabel: 'Aeropuerto de Puerto Vallarta (PVR)', isDefaultLeon: false, expediaOriginId: '', expediaOriginName: 'Puerto Vallarta, Jalisco, México (PVR)' },
  { code: 'CUN', city: 'Cancún, Quintana Roo', shortLabel: 'Aeropuerto de Cancún (CUN)', isDefaultLeon: false, expediaOriginId: '', expediaOriginName: 'Cancún, Quintana Roo, México (CUN)' }
];

const AIRPORT_CITY_NAMES_CLIENT = {
  BJX: 'Aeropuerto de León, Guanajuato (BJX)',
  QRO: 'Aeropuerto de Querétaro (QRO)',
  AGU: 'Aeropuerto de Aguascalientes (AGU)',
  MTY: 'Aeropuerto de Monterrey (MTY)',
  GDL: 'Aeropuerto de Guadalajara (GDL)',
  MEX: 'Aeropuerto de Ciudad de México (MEX)',
  PVR: 'Aeropuerto de Puerto Vallarta (PVR)',
  CUN: 'Aeropuerto de Cancún (CUN)',
  VER: 'Aeropuerto de Veracruz (VER)',
  NLU: 'Felipe Ángeles / CDMX (NLU)',
  TLC: 'Toluca (TLC)',
  SLP: 'San Luis Potosí (SLP)',
  MLM: 'Morelia (MLM)'
};

const ORIGIN_HUB_FLIGHT_FACTOR = {
  BJX: 1.0,
  QRO: 0.97,
  AGU: 1.05,
  MTY: 0.89,
  GDL: 0.87,
  MEX: 0.82,
  PVR: 1.02,
  CUN: 0.91
};

function getOriginHubFlightScale(originCode, destObj) {
  const orig = String(originCode || 'BJX').toUpperCase();
  if (orig === 'BJX') return 1.0;
  const base = ORIGIN_HUB_FLIGHT_FACTOR[orig] || 1.0;
  const destCode = String(destObj?.code || '').toUpperCase();
  // Rutas directas muy cortas de gran volumen nacional
  if (orig === 'MEX' && (destCode === 'VER' || destCode === 'PVR' || destCode === 'CUN')) return 0.68;
  if (orig === 'GDL' && (destCode === 'PVR' || destCode === 'SJD' || destCode === 'TIJ')) return 0.72;
  if (orig === 'MTY' && (destCode === 'CUN' || destCode === 'VER' || destCode === 'PVR' || destCode === 'IAH' || destCode === 'SAT' || destCode === 'DFW')) return 0.78;
  if (orig === 'CUN' && (destObj?.category === 'europe_guru' || destObj?.code === 'MIA' || destObj?.code === 'MCO')) return 0.80;
  return base;
}

function getOriginMetaClient(code = 'BJX') {
  const c = String(code || 'BJX').toUpperCase();
  return (
    ORIGIN_AIRPORTS_CLIENT.find(o => o.code === c) || {
      code: c,
      city: AIRPORT_CITY_NAMES_CLIENT[c] || c,
      shortLabel: AIRPORT_CITY_NAMES_CLIENT[c] || c,
      isDefaultLeon: c === 'BJX',
      expediaOriginId: c === 'BJX' ? '6026555' : '',
      expediaOriginName: c === 'BJX' ? 'León, Guanajuato, México (BJX-Del Bajío)' : c
    }
  );
}

const state = {
  isStaticCloud: false,
  isOwnerAdmin: false,
  onlyFlightsView: false,
  flightTripType: 'roundtrip', // 'roundtrip' | 'oneway' | 'return_only' | 'openjaw'
  returnFromAirport: 'AUTO', // 'AUTO' (ciudad cercana recomendada) o código IATA elegido
  cardReturnFrom: {}, // override por destino { [destId]: 'BCN' }
  extraFiltersOpen: false, // cajón plegable de presupuesto y sub-filtros
  welcomeProductChoice: 'packages', // 'packages' | 'flights' | 'cruises'
  welcomeTarget: 'MODE:usa_4n', // 'MODE:<mode>' | 'DEST:<id>' | 'CRUISE:<filter>'
  unmissableConsent: false, // Consentimiento explícito del usuario para avisos de ofertas imperdibles
  unmissableCollapsed: false, // Colapsar/mostrar vitrina Top 3 Imperdibles
  unmissableNotifiedSignature: '', // Evita repetir alerta de la misma ganga en la misma sesión
  agencyActiveTab: 'commissions', // 'commissions' | 'stats' | 'viral'
  affiliateStats: { totalClicks: 0, estimatedCommissionMxn: 0, byPortal: {}, recent: [] },
  maxBudgetMxn: 0, // 0 = Sin tope de presupuesto
  budgetCrossAllModes: true, // Cuando hay tope activo, muestra opciones de todo Nomad que sí alcanzan
  deepLinkedDestId: null,
  deferredInstallPrompt: null,
  mode: 'usa_4n',
  focusSlot: 'short',
  cardSelectedSlot: {},
  cardSelectedHotelIdx: {},
  dateSelection: 'AUTO',
  filter: 'ALL',
  origin: 'BJX', // SIEMPRE inicia fijo en León, Guanajuato (BJX)
  posCountry: 'MX',
  adults: 2, // SIEMPRE inicia cotizando para 2 Adultos por defecto
  childrenAges: [], // 0 Niños por defecto
  rooms: 1,
  usdToMxnRate: 20.3,
  cruiseFilterLine: 'ALL',
  cruiseMaxUsd: 1000,
  cruiseSearchQuery: '',
  cruisesCatalog: [],
  waPhone: '',
  emailTo: '',
  bookmarkedIds: [],
  customPhotos: {},
  activePhotoCityId: 'mco-florida',
  affiliates: {
    agencyName: 'Nomad by Chisparo',
    ownerName: 'César Ceballos',
    ownerEmail: 'jacecesarceballos@gmail.com',
    paypalEmail: 'jacecesarceballos@gmail.com',
    appPublicUrl: 'https://chispippen.github.io/',
    projectDescriptionEn:
      'Nomad by Chisparo is a travel deals web & mobile PWA platform for travelers departing from Leon/Bajio (BJX), Mexico, comparing real-time Flight + Hotel packages, All-Inclusive resorts, Northern Europe flights, and cruises under $1,000 USD.',
    projectDescriptionEs:
      'Nomad by Chisparo es una aplicación web y móvil (PWA) de ofertas reales de viaje saliendo desde León/Bajío (BJX), comparando paquetes Vuelo + Hotel, resorts Todo Incluido, vuelos a Europa del Norte y cruceros de menos de $1,000 USD.',
    travelpayoutsMarker: '822667',
    travelpayoutsTrs: '617640',
    hotelesComAffId: '',
    expediaAffcid: '',
    bookingAid: '',
    tripAllianceId: '',
    tripSid: '',
    kayakAffiliateId: '',
    skyscannerAssociateId: '',
    cruiseDirectPid: '',
    despegarAffiliateId: '',
    civitatisAffId: '',
    getYourGuidePartnerId: '',
    viatorPid: '',
    klookAid: ''
  },
  hourlyStatus: null,
  destinations: [],
  dealsByMode: {
    usa_4n: [],
    mexico_ai: [],
    europe_guru: [],
    northern_europe_flights: [],
    japan_couple: []
  },
  activeModalDestId: null,
  activeEventSource: null
};

const GOOGLE_CITY_KG_MIDS = {
  CUN: '/m/01q98m', SJD: '/m/02dfgb', YVR: '/m/080h2', TIJ: '/m/0pswc', SAN: '/m/071vr',
  LAX: '/m/030qb3t', ONT: '/m/0r4nh', OAK: '/m/0dc95', SJC: '/m/0f04v', SMF: '/m/07bcn',
  FAT: '/m/0mzy7', IAH: '/m/03l2n', DFW: '/m/0f2rq', SAT: '/m/0f2w0', ORD: '/m/01_d4',
  ATL: '/m/013yq', SFO: '/m/0d6lp', MSY: '/m/0f2tj', MCO: '/m/0ply0', MIA: '/m/0f2v0',
  LAS: '/m/0cv3w', NYC: '/m/02_286', JFK: '/m/02_286', EWR: '/m/02_286', SEA: '/m/0d9jr',
  BOS: '/m/01cx_', DEN: '/m/02cl1', PHX: '/m/0d35y', YUL: '/m/052p7', YYZ: '/m/0h7h6',
  MAD: '/m/056_y', BCN: '/m/01f62', LIS: '/m/04llb', CDG: '/m/05qtj', FCO: '/m/06c62',
  LHR: '/m/04jpl', AMS: '/m/0k3p', PRG: '/m/05ywg', MXP: '/m/0947l', FRA: '/m/02z0j',
  CPH: '/m/01lfy', ARN: '/m/06mxp', ZRH: '/m/08966', VIE: '/m/0fhp9', ATH: '/m/0n2z',
  NRT: '/m/07dfk', HND: '/m/07dfk', KIX: '/m/0dqyw',
  KEF: '/m/06flg', EDI: '/m/02m77', GLA: '/m/0hyxv', OSL: '/m/05l64', BGO: '/m/0fm7s', TOS: '/m/018bvl',
  BJX: '/m/01fsrw', GDL: '/m/0jp1r', QRO: '/m/01vdb3', AGU: '/m/018mcy', MEX: '/m/04sqj', MTY: '/m/0b2h3',
  PVR: '/m/01v168', VER: '/m/02_rzt', MID: '/m/01w5f5', OAX: '/m/01w59_'
};

const CITY_LABELS_BY_IATA = {
  MIA: 'Miami (MIA)', MCO: 'Orlando (MCO)', LAX: 'Los Ángeles (LAX)', SFO: 'San Francisco (SFO)',
  LAS: 'Las Vegas (LAS)', SAN: 'San Diego (SAN)', TIJ: 'Tijuana (TIJ)', ONT: 'Ontario, CA (ONT)',
  OAK: 'Oakland (OAK)', SJC: 'San José, CA (SJC)', SMF: 'Sacramento (SMF)', FAT: 'Fresno / Yosemite (FAT)',
  IAH: 'Houston (IAH)', DFW: 'Dallas (DFW)', SAT: 'San Antonio (SAT)', ORD: 'Chicago (ORD)',
  ATL: 'Atlanta (ATL)', MSY: 'Nueva Orleans (MSY)', JFK: 'Nueva York (JFK)', SEA: 'Seattle (SEA)',
  YVR: 'Vancouver (YVR)', YYZ: 'Toronto (YYZ)', CUN: 'Cancún (CUN)', SJD: 'Los Cabos (SJD)',
  PVR: 'Puerto Vallarta (PVR)', VER: 'Veracruz (VER)', MID: 'Mérida (MID)', MEX: 'Ciudad de México (MEX)',
  GDL: 'Guadalajara (GDL)', MTY: 'Monterrey (MTY)', BJX: 'León, Gto (BJX)', QRO: 'Querétaro (QRO)', AGU: 'Aguascalientes (AGU)',
  MAD: 'Madrid (MAD)', BCN: 'Barcelona (BCN)', LIS: 'Lisboa (LIS)',
  CDG: 'París (CDG)', FCO: 'Roma (FCO)', MXP: 'Milán (MXP)', LHR: 'Londres (LHR)',
  AMS: 'Ámsterdam (AMS)', PRG: 'Praga (PRG)', VIE: 'Viena (VIE)', FRA: 'Fráncfort (FRA)',
  KEF: 'Reikiavik, Islandia (KEF)', EDI: 'Edimburgo, Escocia (EDI)', GLA: 'Glasgow, Escocia (GLA)',
  OSL: 'Oslo, Noruega (OSL)', BGO: 'Bergen, Noruega (BGO)', TOS: 'Tromsø, Noruega (TOS)',
  CPH: 'Copenhague (CPH)', NRT: 'Tokio Narita (NRT)', HND: 'Tokio Haneda (HND)', KIX: 'Osaka / Kioto (KIX)'
};

const SMART_OPENJAW_COMPANIONS = {
  MCO: 'MIA', MIA: 'MCO',
  LAX: 'SFO', SFO: 'LAS', LAS: 'LAX', TIJ: 'LAX', SAN: 'LAX',
  ONT: 'LAS', OAK: 'LAX', SJC: 'LAS', SMF: 'LAX', FAT: 'SFO',
  IAH: 'DFW', DFW: 'SAT', SAT: 'IAH',
  ORD: 'JFK', ATL: 'MCO', MSY: 'MIA',
  YVR: 'SEA',
  CUN: 'MID', SJD: 'PVR', PVR: 'GDL', VER: 'MEX',
  MAD: 'BCN', BCN: 'CDG', LIS: 'MAD',
  CDG: 'LHR', LHR: 'CDG', FCO: 'BCN',
  AMS: 'CDG', PRG: 'VIE',
  NRT: 'KIX', HND: 'KIX', KIX: 'NRT',
  KEF: 'EDI', EDI: 'LHR', GLA: 'EDI',
  OSL: 'BGO', BGO: 'OSL', TOS: 'OSL'
};

const RETURN_CITY_GROUPS = [
  {
    group: '🇲🇽 México',
    codes: ['CUN', 'SJD', 'PVR', 'VER', 'TIJ', 'MID', 'MEX', 'GDL', 'MTY', 'BJX', 'QRO', 'AGU']
  },
  {
    group: '🇺🇸🇨🇦 EE.UU. y Canadá',
    codes: ['MIA', 'MCO', 'LAX', 'SFO', 'LAS', 'SAN', 'IAH', 'DFW', 'SAT', 'ORD', 'JFK', 'ATL', 'MSY', 'SEA', 'YVR']
  },
  {
    group: '🇪🇺 Europa y Europa del Norte',
    codes: ['BCN', 'MAD', 'CDG', 'FCO', 'MXP', 'LHR', 'AMS', 'LIS', 'PRG', 'VIE', 'EDI', 'GLA', 'KEF', 'OSL', 'BGO', 'TOS', 'CPH']
  },
  {
    group: '🇯🇵 Japón',
    codes: ['KIX', 'NRT', 'HND']
  }
];

function getCityShortLabelByIata(code) {
  const c = String(code || '').toUpperCase();
  return CITY_LABELS_BY_IATA[c] || c;
}

function resolveOpenJawReturnCode(destCode, destId = null) {
  const dCode = String(destCode || '').toUpperCase();
  const cardOverride = destId && state.cardReturnFrom?.[destId] ? String(state.cardReturnFrom[destId]).toUpperCase() : '';
  if (cardOverride && cardOverride !== 'AUTO' && cardOverride !== dCode) {
    return cardOverride;
  }
  const globalPick = String(state.returnFromAirport || 'AUTO').toUpperCase();
  if (globalPick && globalPick !== 'AUTO' && globalPick !== dCode) {
    return globalPick;
  }
  return SMART_OPENJAW_COMPANIONS[dCode] || (dCode === 'LAX' ? 'LAS' : 'LAX');
}

function buildReturnCitySelectOptionsHtml(selectedValue = 'AUTO', excludeCode = '') {
  const sel = String(selectedValue || 'AUTO').toUpperCase();
  const excl = String(excludeCode || '').toUpperCase();
  const autoCompanionNote = excl && SMART_OPENJAW_COMPANIONS[excl]
    ? `✨ Ciudad cercana ideal: ${getCityShortLabelByIata(SMART_OPENJAW_COMPANIONS[excl])}`
    : '✨ Ciudad cercana recomendada por ruta (Automático)';
  let html = `<option value="AUTO" ${sel === 'AUTO' ? 'selected' : ''}>${autoCompanionNote}</option>`;
  for (const g of RETURN_CITY_GROUPS) {
    const opts = g.codes
      .filter(c => c !== excl)
      .map(c => `<option value="${c}" ${sel === c ? 'selected' : ''}>${getCityShortLabelByIata(c)}</option>`)
      .join('');
    if (opts) {
      html += `<optgroup label="${g.group}">${opts}</optgroup>`;
    }
  }
  return html;
}

function isDestFlightOnlyView(dest) {
  return Boolean(state.onlyFlightsView || dest?.flightOnlyFocus || dest?.category === 'northern_europe_flights');
}

function getEffectiveFlightTripType(dest) {
  if (!isDestFlightOnlyView(dest)) return 'roundtrip';
  const t = String(state.flightTripType || 'roundtrip').toLowerCase();
  if (t === 'oneway' || t === 'return_only' || t === 'openjaw') return t;
  return 'roundtrip';
}

function isOneWayFlightView(dest) {
  return getEffectiveFlightTripType(dest) === 'oneway';
}

function isReturnOnlyFlightView(dest) {
  return getEffectiveFlightTripType(dest) === 'return_only';
}

function isOpenJawFlightView(dest) {
  return getEffectiveFlightTripType(dest) === 'openjaw';
}

function isSingleLegFlightView(dest) {
  const t = getEffectiveFlightTripType(dest);
  return t === 'oneway' || t === 'return_only';
}

function pbVarint(val) {
  const bytes = [];
  let v = val >>> 0;
  while (v >= 0x80) {
    bytes.push((v & 0x7f) | 0x80);
    v >>>= 7;
  }
  bytes.push(v);
  return bytes;
}

function pbTag(fieldNum, wireType) {
  return pbVarint((fieldNum << 3) | wireType);
}

function pbBytesField(fieldNum, payload) {
  return [...pbTag(fieldNum, 2), ...pbVarint(payload.length), ...payload];
}

function pbStringField(fieldNum, str) {
  const enc = Array.from(new TextEncoder().encode(String(str || '')));
  return pbBytesField(fieldNum, enc);
}

function pbAirportPlace(fieldNum, iataOrMid) {
  const raw = String(iataOrMid || '').trim();
  const isMid = raw.startsWith('/m/');
  const inner = [
    ...pbTag(1, 0),
    ...pbVarint(isMid ? 3 : 1),
    ...pbStringField(2, isMid ? raw : raw.toUpperCase())
  ];
  return pbBytesField(fieldNum, inner);
}

function pbFlightLeg(dateIso, fromPlace, toPlace) {
  const inner = [
    ...pbStringField(2, dateIso),
    ...pbAirportPlace(13, fromPlace),
    ...pbAirportPlace(14, toPlace)
  ];
  return pbBytesField(3, inner);
}

/**
 * Enlace binario estructurado `tfs=` de Google Flights (sin depender de NLP `?q=`),
 * soportando las 4 modalidades reales de buscador aéreo:
 * - roundtrip (Ida y vuelta)
 * - oneway (Solo ida: origCode -> destCode)
 * - return_only (Solo vuelta: destCode -> origCode)
 * - openjaw (Ida origCode -> destCode y regreso returnFromCode -> origCode)
 */
function buildClientGoogleFlightsTfsUrl({
  origCode = 'BJX',
  destCode,
  returnFromCode = null,
  startDate,
  endDate = null,
  tripType = 'roundtrip',
  adults = 2,
  childrenAges = [],
  currency = 'MXN',
  hl = 'es-419',
  gl = 'MX'
}) {
  const normType = String(tripType || 'roundtrip').toLowerCase();
  const isRetOnly = normType === 'return_only';
  const cleanRetFrom = String(returnFromCode || '').trim().toUpperCase();
  const isOj =
    normType === 'openjaw' &&
    Boolean(endDate) &&
    Boolean(cleanRetFrom) &&
    cleanRetFrom !== String(destCode || '').toUpperCase();
  const isOw = normType === 'oneway' || isRetOnly || (!isOj && !endDate);

  const bytes = [
    ...pbTag(1, 0),
    ...pbVarint(28),
    ...pbTag(2, 0),
    ...pbVarint(2)
  ];

  if (isRetOnly) {
    bytes.push(...pbFlightLeg(endDate || startDate, destCode, origCode));
  } else if (isOj) {
    const leg2Origin = GOOGLE_CITY_KG_MIDS[cleanRetFrom] || cleanRetFrom;
    bytes.push(...pbFlightLeg(startDate, origCode, destCode));
    bytes.push(...pbFlightLeg(endDate, leg2Origin, origCode));
  } else if (isOw) {
    bytes.push(...pbFlightLeg(startDate, origCode, destCode));
  } else {
    bytes.push(...pbFlightLeg(startDate, origCode, destCode));
    bytes.push(...pbFlightLeg(endDate, destCode, origCode));
  }

  const ad = Math.max(1, Number(adults) || 1);
  for (let i = 0; i < ad; i++) {
    bytes.push(...pbTag(8, 0), ...pbVarint(1));
  }
  for (const age of Array.isArray(childrenAges) ? childrenAges : []) {
    const paxEnum = Number(age) < 2 ? 3 : 2;
    bytes.push(...pbTag(8, 0), ...pbVarint(paxEnum));
  }
  bytes.push(...pbTag(9, 0), ...pbVarint(1)); // 1 = Economy
  bytes.push(
    0x70, 0x01,
    0x82, 0x01, 0x0b, 0x08,
    0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0xff, 0x01
  );
  const tripEnum = isOj ? 3 : isOw ? 2 : 1; // 1 = Ida y vuelta, 2 = Solo ida/vuelta, 3 = Varias ciudades
  bytes.push(...pbTag(19, 0), ...pbVarint(tripEnum));

  let bin = '';
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i]);
  }
  const b64 = btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `https://www.google.com/travel/flights/search?tfs=${b64}&tfu=EgYIABAAGAA&curr=${encodeURIComponent(
    currency
  )}&hl=${encodeURIComponent(hl)}&gl=${encodeURIComponent(gl)}`;
}

function detectAndApplyOwnerAdminMode() {
  const host = (window.location.hostname || '').toLowerCase();
  const isLocalPc = host === 'localhost' || host === '127.0.0.1' || host.startsWith('192.168.');
  const params = new URLSearchParams(window.location.search);
  if (params.get('dueno') === '1' || params.get('admin') === '1') {
    localStorage.setItem('nomad_owner_admin', '1');
  } else if (params.get('dueno') === '0' || params.get('admin') === '0') {
    localStorage.removeItem('nomad_owner_admin');
  }
  const hasSavedOwnerFlag = localStorage.getItem('nomad_owner_admin') === '1';
  state.isOwnerAdmin = Boolean(isLocalPc || hasSavedOwnerFlag);
  document.body.classList.toggle('is-owner-admin', state.isOwnerAdmin);
}

function injectTravelpayoutsDriveScript() {
  const trs = String(state.affiliates?.travelpayoutsTrs || '617640').replace(/[^0-9]/g, '');
  if (!trs) return;
  if (
    document.getElementById('tpDriveMoneyScript') ||
    document.querySelector(`script[src*="tp-em.com/"][src*="t=${trs}"]`)
  ) {
    return;
  }
  const s = document.createElement('script');
  s.id = 'tpDriveMoneyScript';
  s.async = true;
  s.setAttribute('data-cmp-ab', '2');
  const b64Trs = btoa(trs);
  s.src = `https://tp-em.com/${b64Trs}.js?t=${encodeURIComponent(trs)}`;
  document.head.appendChild(s);
}

function detectPortalFromHref(rawHref = '') {
  const h = String(rawHref || '').toLowerCase();
  if (!h) return null;
  if (h.includes('p=3414') || h.includes('kiwi.com')) return 'kiwi';
  if (h.includes('p=4114') || h.includes('aviasales.')) return 'aviasales';
  if (h.includes('p=4115') || h.includes('hotellook.')) return 'hotellook';
  if (h.includes('p=8310') || h.includes('airalo.') || h.includes('p=4129') || h.includes('compensair.')) return 'esim';
  if (h.includes('hoteles.com') || h.includes('hotels.com')) return 'hoteles';
  if (h.includes('kayak.') || h.includes('momondo.')) return 'kayak';
  if (h.includes('skyscanner.')) return 'skyscanner';
  if (h.includes('booking.com')) return 'booking';
  if (h.includes('trip.com')) return 'trip';
  if (h.includes('expedia.')) return 'expedia';
  if (h.includes('despegar.')) return 'despegar';
  if (
    h.includes('cruisedirect.') ||
    h.includes('ncl.com') ||
    h.includes('royalcaribbean.') ||
    h.includes('msccruises') ||
    h.includes('princess.com')
  ) {
    return 'cruises';
  }
  if (
    h.includes('p=4110') ||
    h.includes('p=2074') ||
    h.includes('p=4439') ||
    h.includes('p=7739') ||
    h.includes('tiqets.') ||
    h.includes('gettransfer.') ||
    h.includes('qeeq.') ||
    h.includes('civitatis.') ||
    h.includes('getyourguide.') ||
    h.includes('viator.') ||
    h.includes('klook.')
  ) {
    return 'tours';
  }
  if (h.includes('google.com/travel')) return 'google';
  return null;
}

function loadLocalAffiliateStats() {
  try {
    const parsed = JSON.parse(localStorage.getItem('nomad_affiliate_click_stats') || 'null');
    if (parsed && typeof parsed === 'object') {
      state.affiliateStats = {
        totalClicks: Number(parsed.totalClicks) || 0,
        estimatedCommissionMxn: Number(parsed.estimatedCommissionMxn) || 0,
        byPortal: parsed.byPortal && typeof parsed.byPortal === 'object' ? parsed.byPortal : {},
        recent: Array.isArray(parsed.recent) ? parsed.recent.slice(0, 30) : []
      };
    }
  } catch (_) {}
}

function recordOutboundAffiliateRedirect(portalKey, destLabel = '', approxBookingMxn = 14000) {
  const key = String(portalKey || '').toLowerCase();
  const meta = PORTAL_COMMISSION_META[key];
  if (!meta) return;

  const estMxn =
    key === 'google'
      ? 0
      : meta.estRate > 0
      ? Math.max(meta.minClickEstMxn, Math.round(approxBookingMxn * meta.estRate * meta.estConv))
      : meta.minClickEstMxn;

  const s = state.affiliateStats || { totalClicks: 0, estimatedCommissionMxn: 0, byPortal: {}, recent: [] };
  s.totalClicks = (Number(s.totalClicks) || 0) + 1;
  s.estimatedCommissionMxn = Math.round(((Number(s.estimatedCommissionMxn) || 0) + estMxn) * 100) / 100;
  if (!s.byPortal[key]) {
    s.byPortal[key] = { clicks: 0, estimatedCommissionMxn: 0, lastClickAt: null };
  }
  s.byPortal[key].clicks += 1;
  s.byPortal[key].estimatedCommissionMxn =
    Math.round((s.byPortal[key].estimatedCommissionMxn + estMxn) * 100) / 100;
  s.byPortal[key].lastClickAt = new Date().toISOString();
  s.recent = Array.isArray(s.recent) ? s.recent : [];
  s.recent.unshift({
    portal: key,
    destination: String(destLabel || '').slice(0, 70),
    estimatedCommissionMxn: estMxn,
    at: new Date().toISOString()
  });
  s.recent = s.recent.slice(0, 30);
  state.affiliateStats = s;

  try {
    localStorage.setItem('nomad_affiliate_click_stats', JSON.stringify(s));
  } catch (_) {}

  if (!state.isStaticCloud) {
    fetch('./api/affiliates/click', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        portal: key,
        destination: destLabel,
        estimatedCommissionMxn: estMxn
      })
    }).catch(() => {});
  }
}


const MONTH_NAMES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
];

const fmtMxn = (n) => '$' + Math.round(n || 0).toLocaleString('es-MX');
const fmtUsd = (n) => '$' + Math.round(n || 0).toLocaleString('en-US') + ' USD';

function appendUrlParams(rawUrl, extraParams = {}) {
  try {
    const u = new URL(rawUrl);
    for (const [k, v] of Object.entries(extraParams)) {
      if (v !== undefined && v !== null && String(v).trim() !== '') {
        u.searchParams.set(k, String(v).trim());
      }
    }
    return u.toString();
  } catch (_) {
    return rawUrl;
  }
}

/* ==================== V19 BOUTIQUE MODULE (PUNTOS 1, 2, 5 Y 6) ==================== */

const CURATED_CITY_EXPERIENCES = {
  'mco-florida': {
    civSlug: 'orlando',
    query: 'Orlando theme parks',
    parkQuery: 'Walt Disney World Universal Orlando',
    highlights: ['🎢 Disney World & Universal', '🚀 Kennedy Space Center', '🎟️ Entradas sin filas']
  },
  'las-nevada': {
    civSlug: 'las-vegas',
    query: 'Las Vegas Grand Canyon shows',
    parkQuery: 'Las Vegas Sphere Cirque du Soleil Grand Canyon',
    highlights: ['🚁 Gran Cañón & Antelope', '🎪 Cirque du Soleil & Sphere', '🌃 Tour Nocturno Strip']
  },
  'tij-san-cbx': {
    civSlug: 'san-diego',
    query: 'San Diego Zoo SeaWorld',
    parkQuery: 'San Diego Zoo SeaWorld Legoland California',
    highlights: ['🐼 San Diego Zoo & Safari', '🐬 SeaWorld & Balboa Park', '🚢 Portaaviones USS Midway']
  },
  'lax-california': {
    civSlug: 'los-angeles',
    query: 'Los Angeles Universal Disneyland',
    parkQuery: 'Disneyland California Universal Studios Hollywood',
    highlights: ['🏰 Disneyland California', '🎬 Universal Studios Hollywood', '🌟 Tour Beverly Hills']
  },
  'ont-california': {
    civSlug: 'los-angeles',
    query: 'Disneyland Anaheim California',
    parkQuery: 'Disneyland Resort California Adventure',
    highlights: ['🏰 Disneyland Anaheim (a 35m)', '🎬 Universal Hollywood', '🎢 Knott’s Berry Farm']
  },
  'sfo-california': {
    civSlug: 'san-francisco',
    query: 'San Francisco Alcatraz Yosemite',
    parkQuery: 'Alcatraz Golden Gate Muir Woods Yosemite',
    highlights: ['🏝️ Isla de Alcatraz Oficial', '🌉 Crucero Golden Gate', '🌲 Excursión a Yosemite']
  },
  'oak-california': {
    civSlug: 'san-francisco',
    query: 'San Francisco Alcatraz Napa',
    parkQuery: 'Alcatraz Napa Valley San Francisco',
    highlights: ['🏝️ Alcatraz + Bahía SF', '🍷 Viñedos de Napa Valley', '🌲 Secuoyas Muir Woods']
  },
  'sjc-california': {
    civSlug: 'san-francisco',
    query: 'San Francisco Monterey Carmel',
    parkQuery: 'Monterey Aquarium San Francisco Alcatraz',
    highlights: ['🦦 Acuario de Monterey & Big Sur', '🏝️ Alcatraz San Francisco', '💻 Silicon Valley']
  },
  'smf-california': {
    civSlug: 'san-francisco',
    query: 'Lake Tahoe Napa Valley Sacramento',
    parkQuery: 'Lake Tahoe Yosemite Napa Valley',
    highlights: ['🏔️ Lago Tahoe Cristalino', '🍷 Tren del Vino en Napa', '🌲 Excursión a Yosemite']
  },
  'fat-california': {
    civSlug: 'yosemite',
    query: 'Yosemite Sequoia National Park',
    parkQuery: 'Yosemite National Park Kings Canyon Sequoia',
    highlights: ['🏞️ Parque Nacional Yosemite', '🌲 Árboles Gigantes Sequoia', '🏔️ Valle El Capitán']
  },
  'yvr-canada': {
    civSlug: 'vancouver',
    query: 'Vancouver Capilano Whistler',
    parkQuery: 'Capilano Suspension Bridge Whistler Victoria',
    highlights: ['🌲 Puente Colgante Capilano', '🏔️ Excursión a Whistler', '🐋 Avistamiento de Orcas']
  },
  'iah-texas': {
    civSlug: 'houston',
    query: 'Houston Space Center NASA',
    parkQuery: 'Space Center Houston NASA Kemah',
    highlights: ['🚀 NASA Space Center Oficial', '🦈 Downtown Aquarium & Museos', '🏀 CityPASS Houston']
  },
  'dfw-texas': {
    civSlug: 'dallas',
    query: 'Dallas Fort Worth Stockyards',
    parkQuery: 'Dallas Reunion Tower Six Flags Over Texas',
    highlights: ['🤠 Fort Worth Stockyards', '🎢 Six Flags Over Texas', '🏛️ Museo Sixth Floor & Torre']
  },
  'sat-texas': {
    civSlug: 'san-antonio',
    query: 'San Antonio River Walk Alamo',
    parkQuery: 'San Antonio River Walk SeaWorld Six Flags Fiesta Texas',
    highlights: ['🛶 Crucero por el River Walk', '🎢 Six Flags Fiesta Texas', '🏰 El Álamo & Natural Caverns']
  },
  'ord-chicago': {
    civSlug: 'chicago',
    query: 'Chicago Architecture Cruise Skydeck',
    parkQuery: 'Skydeck Chicago 360 Architecture River Cruise',
    highlights: ['🏙️ Crucero de Arquitectura', '🪟 Skydeck Willis Tower', '🦖 CityPASS Museos & Shedd']
  },
  'atl-georgia': {
    civSlug: 'atlanta',
    query: 'Georgia Aquarium World of Coca Cola',
    parkQuery: 'Georgia Aquarium World of Coca-Cola Atlanta',
    highlights: ['🐋 Acuario de Georgia sin filas', '🥤 Mundo de Coca-Cola', '🎬 Estudios y CityPASS']
  },
  'msy-new-orleans': {
    civSlug: 'nueva-orleans',
    query: 'New Orleans Steamboat Swamp Jazz',
    parkQuery: 'New Orleans Natchez Steamboat Bayou Swamp Tour',
    highlights: ['🎷 Barco de Vapor & Jazz', '🐊 Tour en Lancha por Pantanos', '🕯️ French Quarter Histórico']
  },
  'mia-florida': {
    civSlug: 'miami',
    query: 'Miami Everglades Key West',
    parkQuery: 'Miami Millionaire Cruise Everglades Key West',
    highlights: ['🛥️ Crucero Mansiones & Bahía', '🐊 Hidrodeslizador Everglades', '🏝️ Excursión a Key West']
  },
  'cun-mexico': {
    civSlug: 'cancun',
    query: 'Cancun Xcaret Chichen Itza Isla Mujeres',
    parkQuery: 'Parque Xcaret Xel-Ha Chichen Itza Catamaran',
    highlights: ['🏝️ Parque Xcaret / Xplor', '🏛️ Chichén Itzá + Cenote VIP', '⛵ Catamarán a Isla Mujeres']
  },
  'sjd-mexico': {
    civSlug: 'los-cabos',
    query: 'Los Cabos Arch Catamaran Snorkel',
    parkQuery: 'Cabo San Lucas Arco Catamaran Camellos Ballenas',
    highlights: ['⛵ Catamarán al Arco al Atardecer', '🐋 Avistamiento / Snorkel Mar de Cortés', '🏜️ Safari ATV & Todos Santos']
  },
  'pvr-mexico': {
    civSlug: 'puerto-vallarta',
    query: 'Puerto Vallarta Islas Marietas Yelapa',
    parkQuery: 'Puerto Vallarta Islas Marietas Ritmos de la Noche Yelapa Majahuitas',
    highlights: ['🏝️ Islas Marietas y Playa Escondida', '⛵ Catamarán a Yelapa y Majahuitas', '🔥 Show Ritmos de la Noche & Malecón']
  },
  'ver-mexico': {
    civSlug: 'veracruz',
    query: 'Veracruz Acuario San Juan de Ulua Tlacotalpan',
    parkQuery: 'Acuario de Veracruz San Juan de Ulua Isla de Enmedio Cancuncito',
    highlights: ['🦈 Acuario de Veracruz y San Juan de Ulúa', '🏝️ Snorkel en Isla de Enmedio y Cancuncito', '☕ Tlacotalpan y Café La Parroquia']
  },
  'mad-europe': {
    civSlug: 'madrid',
    query: 'Madrid Toledo Segovia Prado',
    parkQuery: 'Museo del Prado Palacio Real Toledo Segovia',
    highlights: ['🏛️ Museo del Prado & Palacio Real', '🏰 Excursión a Toledo y Segovia', '⚽ Tour Bernabéu & Flamenco']
  },
  'bcn-europe': {
    civSlug: 'barcelona',
    query: 'Barcelona Sagrada Familia Park Guell',
    parkQuery: 'Sagrada Familia Park Guell Casa Batllo Montserrat',
    highlights: ['⛪ Sagrada Familia sin filas', '🦎 Park Güell & Casa Batlló', '⛰️ Monasterio de Montserrat']
  },
  'lis-europe': {
    civSlug: 'lisboa',
    query: 'Lisboa Sintra Cascais Pena Palace',
    parkQuery: 'Sintra Palacio da Pena Cascais Fado Lisboa',
    highlights: ['🏰 Palacio da Pena en Sintra', '🌊 Cascais & Cabo da Roca', '🚋 Paseo por el Tajo y Fado']
  },
  'cdg-europe': {
    civSlug: 'paris',
    query: 'Paris Eiffel Tower Louvre Disneyland',
    parkQuery: 'Disneyland Paris Eiffel Tower Louvre Seine Cruise',
    highlights: ['🗼 Torre Eiffel & Crucero Sena', '🖼️ Museo del Louvre sin filas', '🏰 Disneyland París & Versalles']
  },
  'fco-europe': {
    civSlug: 'roma',
    query: 'Roma Coliseo Vaticano Capilla Sixtina',
    parkQuery: 'Colosseum Vatican Museums Sistine Chapel Rome',
    highlights: ['🏟️ Coliseo, Foro y Palatino', '🎨 Museos Vaticanos y Sixtina', '⛲ Fontana di Trevi & Pompeya']
  },
  'lhr-europe': {
    civSlug: 'londres',
    query: 'London Eye Harry Potter Stonehenge',
    parkQuery: 'Warner Bros Harry Potter London Eye Tower of London',
    highlights: ['🪄 Estudios de Harry Potter', '🎡 London Eye & Torre de Londres', '🪨 Stonehenge, Windsor y Bath']
  },
  'ams-europe': {
    civSlug: 'amsterdam',
    query: 'Amsterdam Canal Cruise Van Gogh Zaanse Schans',
    parkQuery: 'Van Gogh Museum Amsterdam Canal Cruise Zaanse Schans',
    highlights: ['🚤 Crucero por los Canales', '🌻 Museo Van Gogh sin filas', '🌬️ Molinos de Zaanse Schans']
  },
  'prg-europe': {
    civSlug: 'praga',
    query: 'Praga Castillo Cesky Krumlov Crucero Moldava',
    parkQuery: 'Prague Castle Cesky Krumlov Vltava River Cruise',
    highlights: ['🏰 Castillo de Praga en Español', '🛶 Crucero Nocturno Río Moldava', '🏘️ Excursión a Český Krumlov']
  },
  'tyo-japan': {
    civSlug: 'tokio',
    query: 'Tokyo Mt Fuji TeamLab DisneySea',
    parkQuery: 'TeamLab Planets Tokyo DisneySea JR Pass Mt Fuji',
    highlights: ['✨ TeamLab Planets & Shibuya Sky', '🗻 Excursión Monte Fuji y Hakone', '🚅 JR Pass & Tokyo DisneySea']
  },
  'hnd-japan': {
    civSlug: 'tokio',
    query: 'Tokyo Mt Fuji Hakone TeamLab',
    parkQuery: 'Mt Fuji Hakone TeamLab Borderless Tokyo',
    highlights: ['🗻 Monte Fuji y Lago Ashi', '✨ TeamLab Borderless & Asakusa', '🚅 Bullet Train & Shibuya Sky']
  },
  'kix-japan': {
    civSlug: 'kioto',
    query: 'Kyoto Osaka Universal Studios Nara',
    parkQuery: 'Universal Studios Japan Osaka Kyoto Fushimi Inari Nara',
    highlights: ['🍄 Universal Studios (Nintendo World)', '⛩️ Fushimi Inari y Bambú en Kioto', '🦌 Venados de Nara & Dotonbori']
  },
  'kef-iceland': {
    civSlug: 'reikiavik',
    query: 'Reykjavik Northern Lights Blue Lagoon Golden Circle',
    parkQuery: 'Blue Lagoon Iceland Northern Lights Golden Circle South Coast',
    highlights: ['🌌 Tour de Auroras Boreales', '♨️ Laguna Azul (Blue Lagoon)', '🌋 Círculo Dorado y Costa Sur']
  },
  'edi-scotland': {
    civSlug: 'edimburgo',
    query: 'Edinburgh Castle Highlands Loch Ness',
    parkQuery: 'Edinburgh Castle Scottish Highlands Loch Ness Glencoe',
    highlights: ['🏰 Castillo de Edimburgo Oficial', '🏔️ Tierras Altas, Glencoe y Lago Ness', '🥃 Tren de Harry Potter & Whisky']
  },
  'gla-scotland': {
    civSlug: 'glasgow',
    query: 'Scottish Highlands Loch Ness Isle of Skye',
    parkQuery: 'Scottish Highlands Loch Ness Glencoe Oban',
    highlights: ['🏔️ Glencoe, Highlands y Lago Ness', '🏝️ Isla de Skye y Castillos', '🏰 Excursión a Edimburgo y Stirling']
  },
  'osl-norway': {
    civSlug: 'oslo',
    query: 'Oslo Fjords Flam Railway Cruise',
    parkQuery: 'Norway in a Nutshell Oslo Fjord Cruise Flam',
    highlights: ['⛵ Crucero por el Fiordo de Oslo', '🚂 Tren de Flåm y Nærøyfjord', '🛡️ Museos Vikingos y Fram']
  },
  'bgo-norway': {
    civSlug: 'bergen',
    query: 'Bergen Fjord Cruise Mostraumen Flam',
    parkQuery: 'Bergen Mostraumen Fjord Cruise Sognefjord Flam',
    highlights: ['🌊 Crucero Fiordos a Mostraumen', '🚂 Tren Panorámico de Flåm', '🚠 Funicular Fløibanen & Bryggen']
  },
  'tos-norway': {
    civSlug: 'tromso',
    query: 'Tromso Northern Lights Husky Fjord Whale',
    parkQuery: 'Tromso Northern Lights Chase Husky Reindeer Fjord',
    highlights: ['🌌 Safari Ártico de Auroras Boreales', '🐕 Trineo de Huskies y Renos', '🐋 Crucero por Fiordos Árticos']
  },
  'cruise-Alaska': {
    civSlug: '',
    query: 'Alaska shore excursions Juneau Ketchikan Skagway',
    parkQuery: 'Juneau Whale Watching Mendenhall Glacier Skagway White Pass',
    highlights: ['🐋 Ballenas y Glaciar en Juneau', '🚂 Tren White Pass en Skagway', '⚓ Excursiones 40% menos vs naviera']
  },
  'cruise-Mediterráneo': {
    civSlug: '',
    query: 'Excursiones para cruceros Mediterraneo Roma Barcelona Atenas',
    parkQuery: 'Mediterranean shore excursions Rome Civitavecchia Santorini',
    highlights: ['🏛️ Excursiones en Español para Cruceristas', '🚌 Regreso al barco garantizado', '⚓ Roma, Barcelona, Islas Griegas']
  },
  'cruise-Mar Báltico': {
    civSlug: '',
    query: 'Shore excursions Norwegian Fjords Baltic Copenhagen Stockholm',
    parkQuery: 'Geiranger Flam Stavanger Copenhagen Shore Excursions',
    highlights: ['🌊 Excursiones en Fiordos y Capitales', '🏰 Estocolmo, Tallin y Copenhague', '⚓ Grupos reducidos a mejor precio']
  },
  'cruise-Islandia': {
    civSlug: '',
    query: 'Iceland shore excursions Reykjavik Akureyri Isafjordur',
    parkQuery: 'Iceland Cruise Shore Excursions Golden Circle Akureyri Goðafoss',
    highlights: ['🌋 Excursiones en Reikiavik y Akureyri', '💦 Cascada Goðafoss y Círculo Dorado', '⚓ Regreso puntual al muelle']
  },
  'cruise-Caribe': {
    civSlug: 'cozumel',
    query: 'Caribbean cruise excursions Cozumel Roatan Nassau',
    parkQuery: 'Cozumel Nassau St Thomas Caribbean Shore Excursions',
    highlights: ['🐠 Snorkel, Arrecifes y Clubes de Playa', '🏝️ Cozumel, Bahamas, Roatán y Caribe', '⚓ Ahorra vs precios a bordo']
  },
  'cruise-Riviera Mexicana': {
    civSlug: 'los-cabos',
    query: 'Cabo San Lucas Puerto Vallarta Mazatlan shore excursions',
    parkQuery: 'Cabo Arch Catamaran Puerto Vallarta Mazatlan Cruise Tour',
    highlights: ['⛵ Arco de Los Cabos desde el Muelle', '🌴 Bahía de Puerto Vallarta y Mazatlán', '⚓ Tours en español verificados']
  },
  'cruise-Asia': {
    civSlug: 'tokio',
    query: 'Japan Singapore Asia cruise shore excursions',
    parkQuery: 'Yokohama Tokyo Kobe Nagasaki Singapore Shore Excursions',
    highlights: ['⛩️ Excursiones en Puertos de Japón y Asia', '🚅 Traslados y Guías Oficiales', '⚓ Precio directo sin sobrecosto']
  }
};

function buildCityExperiencesLinks(destOrCruise, isCruise = false) {
  const key = isCruise ? `cruise-${destOrCruise.region}` : destOrCruise.id;
  const fallbackCity = isCruise
    ? `${destOrCruise.region} ${destOrCruise.embarkCity || ''}`.trim()
    : (destOrCruise.city || '').split(',')[0].trim();
  const cfg = CURATED_CITY_EXPERIENCES[key] || {
    civSlug: '',
    query: fallbackCity,
    parkQuery: fallbackCity,
    highlights: [`🎟️ Tours mejor valorados en ${fallbackCity}`, '📱 Internet eSIM sin Roaming', '⚡ Cancelación gratuita']
  };

  const aff = state.affiliates || {};
  const cat = String(destOrCruise?.category || '');
  const idLower = String(key || '').toLowerCase();

  let airaloTarget = 'https://www.airalo.com/es';
  if (idLower.includes('yvr') || idLower.includes('canada')) {
    airaloTarget = 'https://www.airalo.com/es/canada-esim';
  } else if (cat === 'japan_couple' || idLower.includes('japan') || idLower.includes('asia')) {
    airaloTarget = 'https://www.airalo.com/es/japan-esim';
  } else if (cat === 'europe_guru' || cat === 'northern_europe_flights' || idLower.includes('europe') || idLower.includes('mediterr') || idLower.includes('iceland') || idLower.includes('scotland') || idLower.includes('norway')) {
    airaloTarget = 'https://www.airalo.com/es/europe-esim';
  } else if (cat === 'usa_4n' || idLower.includes('florida') || idLower.includes('california') || idLower.includes('texas') || idLower.includes('nevada') || idLower.includes('alaska')) {
    airaloTarget = 'https://www.airalo.com/es/united-states-esim';
  }

  const airaloEsimUrl = buildTpRedirectUrl(8310, airaloTarget, aff);
  const klookUrl = buildTpRedirectUrl(
    4110,
    `https://www.klook.com/es/search/result/?query=${encodeURIComponent(cfg.parkQuery || cfg.query)}`,
    aff
  );
  const tiqetsUrl = buildTpRedirectUrl(
    2074,
    `https://www.tiqets.com/es/search?q=${encodeURIComponent(fallbackCity || cfg.query)}`,
    aff
  );
  const transferUrl = buildTpRedirectUrl(4439, 'https://gettransfer.com/es', aff);
  const carRentalUrl = buildTpRedirectUrl(7739, 'https://www.qeeq.com/', aff);
  const compensairUrl = buildTpRedirectUrl(4129, 'https://www.compensair.com/es.html', aff);

  return {
    cityShort: fallbackCity,
    highlights: cfg.highlights,
    airaloEsimUrl,
    klookUrl,
    tiqetsUrl,
    transferUrl,
    carRentalUrl,
    compensairUrl,
    civitatisUrl: klookUrl
  };
}

function renderExperiencesStepHtml(destOrCruise, isCruise = false) {
  const exp = buildCityExperiencesLinks(destOrCruise, isCruise);
  const chipsHtml = exp.highlights
    .map((h) => `<span class="exp-highlight-chip">${h}</span>`)
    .join('');

  return `
    <div class="experiences-step-box">
      <div class="exp-step-header">
        <span class="exp-step-kicker">
          🎒 ${isCruise ? `Extras y Excursiones · ${exp.cityShort}` : `Extras útiles para tu viaje a ${exp.cityShort}`}
        </span>
        <span class="exp-step-badge">Precios directos · Sin filas</span>
      </div>
      <div class="exp-highlights-row">${chipsHtml}</div>
      <div class="exp-partners-grid">
        <a class="exp-partner-btn" href="${exp.airaloEsimUrl}" target="_blank" rel="noopener">
          <span class="ota-sq" style="background:#0ea5e9;"></span>
          <span>📱 Chip eSIM Internet (Airalo) ↗</span>
        </a>
        <a class="exp-partner-btn" href="${exp.klookUrl}" target="_blank" rel="noopener">
          <span class="ota-sq" style="background:#f59e0b;"></span>
          <span>🎢 Klook Parques y Tours ↗</span>
        </a>
        <a class="exp-partner-btn" href="${exp.tiqetsUrl}" target="_blank" rel="noopener">
          <span class="ota-sq" style="background:#7c3aed;"></span>
          <span>🎟️ Tiqets Entradas / Museos ↗</span>
        </a>
        <a class="exp-partner-btn" href="${exp.transferUrl}" target="_blank" rel="noopener">
          <span class="ota-sq" style="background:#16a34a;"></span>
          <span>🚐 Traslado Aeropuerto–Hotel ↗</span>
        </a>
        <a class="exp-partner-btn" href="${exp.carRentalUrl}" target="_blank" rel="noopener">
          <span class="ota-sq" style="background:#0d9488;"></span>
          <span>🚗 Renta de Auto (QEEQ) ↗</span>
        </a>
        <a class="exp-partner-btn" href="${exp.compensairUrl}" target="_blank" rel="noopener">
          <span class="ota-sq" style="background:#dc2626;"></span>
          <span>💸 ¿Vuelo retrasado? Reclama gratis ↗</span>
        </a>
      </div>
    </div>
  `;
}

function getHistoricalFlightPerPaxBenchmarkMxn(dest) {
  if (!dest) return 8500;
  if (dest.id === 'tij-san-cbx') return 3750;
  if (dest.category === 'mexico_ai') return 4850;
  if (dest.category === 'japan_couple') return 31500;
  if (dest.category === 'northern_europe_flights') {
    return dest.id === 'kef-iceland' || dest.id === 'tos-norway' ? 24800 : 21900;
  }
  if (dest.category === 'europe_guru') return 21500;
  return dest.directFromBjx ? 7900 : 9800;
}

function computePriceThermometer(deal, pkg, slot = 'short') {
  if (!deal || !pkg || !pkg.pricing) return null;
  const d = deal.destination || {};
  const isFlightOnly = isDestFlightOnlyView(d);
  const fMode = getEffectiveFlightTripType(d);
  const isSingleLeg = fMode === 'oneway' || fMode === 'return_only';
  const p = pkg.pricing;

  const currentMxn =
    fMode === 'oneway'
      ? (p.oneWayFlightTotalMxn || p.flightTotalMxn)
      : fMode === 'return_only'
      ? (p.returnOnlyFlightTotalMxn || p.oneWayFlightTotalMxn || p.flightTotalMxn)
      : fMode === 'openjaw'
      ? (p.openJawFlightTotalMxn || p.flightTotalMxn)
      : isFlightOnly
      ? p.flightTotalMxn
      : p.estimatedBundlePackageMxn;
  if (!currentMxn || currentMxn <= 0) return null;

  const effAdults = Math.max(1, Number(state.adults) || 2);
  const effKids = state.childrenAges;
  const seatedPax = Math.max(1, effAdults + effKids.filter((a) => Number(a) >= 2).length);

  let historicalAvgMxn = 0;
  if (isFlightOnly) {
    const rtPerPax = getHistoricalFlightPerPaxBenchmarkMxn(d);
    const owFactor = d.category === 'europe_guru' || d.category === 'northern_europe_flights' || d.category === 'japan_couple' ? 0.64 : 0.58;
    const ojFactor = 1.05;
    const modeFactor = isSingleLeg ? owFactor : fMode === 'openjaw' ? ojFactor : 1;
    historicalAvgMxn = Math.round(rtPerPax * modeFactor * seatedPax);
  } else {
    const base2Ad =
      pkg.guru?.historicalNormalFamilyMxn ||
      ((slot === 'long'
        ? d.baselinePerAdult7N || d.baselinePerAdult14N || 22500
        : d.baselinePerAdult4N || d.baselinePerAdult10N || 15200) * 2);
    const groupFactor = (effAdults + effKids.length * 0.62) / 2;
    historicalAvgMxn = Math.round(base2Ad * Math.max(0.55, groupFactor));
  }

  if (!historicalAvgMxn || historicalAvgMxn <= 0) return null;

  const diffPct = Math.round(((historicalAvgMxn - currentMxn) / historicalAvgMxn) * 100);
  const savedMxn = Math.max(0, historicalAvgMxn - currentMxn);
  const ratio = currentMxn / historicalAvgMxn;
  const rawPos = ((ratio - 0.45) / (1.28 - 0.45)) * 88 + 6;
  const markerPct = Math.max(6, Math.min(94, Math.round(rawPos)));

  let zoneClass = 'zone-normal';
  let badgeText = '🟡 Precio normal';
  let avgNote = `Promedio anual ~${fmtMxn(historicalAvgMxn)}`;

  if (diffPct >= 25) {
    zoneClass = 'zone-bargain';
    badgeText = `🔥 -${diffPct}% debajo de lo normal`;
    avgNote = `Normal ~${fmtMxn(historicalAvgMxn)} · Ahorras ${fmtMxn(savedMxn)}`;
  } else if (diffPct >= 10) {
    zoneClass = 'zone-good';
    badgeText = `🟢 -${diffPct}% debajo del promedio`;
    avgNote = `Normal ~${fmtMxn(historicalAvgMxn)} · Ahorras ${fmtMxn(savedMxn)}`;
  } else if (diffPct <= -10) {
    zoneClass = 'zone-high';
    badgeText = '🟠 Temporada alta';
    avgNote = `Promedio ~${fmtMxn(historicalAvgMxn)} · Prueba otras fechas`;
  }

  return {
    currentMxn,
    historicalAvgMxn,
    diffPct,
    savedMxn,
    markerPct,
    zoneClass,
    badgeText,
    avgNote,
    normalFormatted: fmtMxn(historicalAvgMxn),
    savedFormatted: `${fmtMxn(savedMxn)} MXN`
  };
}

function computeCruiseThermometer(c) {
  if (!c?.pricing?.adultUsd) return null;
  const pct = Math.max(0, Number(c.pricing.savingsPct) || 0);
  const origUsd = c.pricing.regularAdultUsd || c.pricing.listAdultUsd || Math.round(c.pricing.adultUsd / Math.max(0.45, 1 - pct / 100));
  const savedUsd = Math.max(0, origUsd - c.pricing.adultUsd);
  const ratio = c.pricing.adultUsd / Math.max(1, origUsd);
  const markerPct = Math.max(7, Math.min(92, Math.round(((ratio - 0.42) / 0.82) * 86 + 7)));
  const zoneClass = pct >= 28 ? 'zone-bargain' : pct >= 14 ? 'zone-good' : 'zone-normal';
  const badgeText = pct >= 28 ? `🔥 -${pct}% debajo de lo normal` : pct >= 14 ? `🟢 -${pct}% vs normal` : '🟡 Tarifa estándar';
  return {
    diffPct: pct,
    markerPct,
    zoneClass,
    badgeText,
    avgNote: `Normal ~${fmtUsd(origUsd)} p/p`,
    normalFormatted: `${fmtUsd(origUsd)} p/p`,
    savedFormatted: `${fmtUsd(savedUsd)} p/p`
  };
}

function renderPhotoDiscountBurstHtml(diffPct, megaThreshold = 25) {
  const pct = Math.round(Number(diffPct) || 0);
  if (pct >= megaThreshold) {
    return `<span class="photo-discount-burst mega">🔥 -${pct}% DEBAJO DE LO NORMAL</span>`;
  }
  if (pct >= 15) {
    return `<span class="photo-discount-burst good">✨ -${pct}% debajo de lo normal</span>`;
  }
  return '';
}

function renderBargainCalloutHtml(thermo, megaThreshold = 25) {
  if (!thermo || (thermo.diffPct || 0) < 15) return '';
  const pct = Math.round(thermo.diffPct);
  const isMega = pct >= megaThreshold;
  return `
    <div class="bargain-callout-strip ${isMega ? 'mega' : 'good'}">
      <span class="bargain-pct-pill">-${pct}%</span>
      <div class="bargain-copy-col">
        <div class="bargain-headline">
          ${isMega ? `🔥 ¡${pct}% más barato de lo que normalmente cuesta!` : `✨ ${pct}% por debajo del precio normal`}
        </div>
        <div class="bargain-subline">
          Normalmente cuesta <s>${thermo.normalFormatted}</s> · <strong>Ahorras ${thermo.savedFormatted}</strong>
        </div>
      </div>
    </div>
  `;
}

function renderPriceThermometerHtml(thermo, isModal = false) {
  if (!thermo) return '';
  return `
    <div class="price-thermometer ${isModal ? 'thermo-modal' : ''}" title="Termómetro de precio histórico comparado contra la tarifa promedio anual">
      <div class="thermo-head">
        <span class="thermo-zone-badge ${thermo.zoneClass}">${thermo.badgeText}</span>
        <span class="thermo-avg-note">${thermo.avgNote}</span>
      </div>
      <div class="thermo-track-wrap">
        <div class="thermo-track">
          <span class="thermo-dot ${thermo.zoneClass}" style="left:${thermo.markerPct}%;"></span>
        </div>
      </div>
      ${
        isModal
          ? `<div class="thermo-scale-labels">
               <span>🟢 Ganga histórica</span>
               <span>🟡 Rango habitual</span>
               <span>🟠 Temporada alta</span>
             </div>`
          : ''
      }
    </div>
  `;
}

function buildDealSharePayload(deal, slot = 'short') {
  if (!deal?.destination) return null;
  const d = deal.destination;
  const isFlightOnly = isDestFlightOnlyView(d);
  const isOw = isOneWayFlightView(d);
  const pkg = getPackageBySlot(deal, slot) || getPackageBySlot(deal, 'short');
  const p = pkg?.pricing;
  const effAdults = Math.max(1, Number(state.adults) || 2);
  const effKids = state.childrenAges;
  const totalPax = Math.max(1, effAdults + effKids.length);
  const paxTxt = `${effAdults} Adulto${effAdults > 1 ? 's' : ''}${effKids.length ? ` + ${effKids.length} Niño${effKids.length > 1 ? 's' : ''}` : ''}`;

  const mainMxn = isOw
    ? (p?.oneWayFlightTotalMxn || p?.flightTotalMxn)
    : isFlightOnly
    ? p?.flightTotalMxn
    : p?.estimatedBundlePackageMxn;
  const ppMxn = mainMxn ? Math.round(mainMxn / totalPax) : null;
  const thermo = computePriceThermometer(deal, pkg, slot);

  const modoCode = isOw ? 'vuelo_ow' : isFlightOnly ? 'vuelo_rt' : 'paquete';
  const qs = new URLSearchParams({
    oferta: d.id,
    slot: slot === 'long' ? 'long' : 'short',
    modo: modoCode,
    ad: String(effAdults)
  });
  if (effKids.length > 0) qs.set('kids', effKids.join(','));
  const shareUrl = `${PUBLIC_SHARE_BASE_URL}?${qs.toString()}`;

  const datesTxt = pkg?.startDate
    ? isOw
      ? `Salida ${formatShortRange(pkg.startDate, pkg.endDate).split('–')[0].trim()} · Solo ida`
      : `${formatShortRange(pkg.startDate, pkg.endDate)} (${pkg.nights} días)`
    : '';
  const tipoTxt = isOw
    ? 'Vuelo Solo Ida'
    : isFlightOnly
    ? 'Vuelo Redondo'
    : d.allInclusive
    ? 'Vuelo + Resort Todo Incluido'
    : 'Paquete Vuelo + Hotel con impuestos';
  const savingsSuffix = thermo && thermo.diffPct >= 10 ? ` · -${thermo.diffPct}% vs promedio` : '';

  const message = [
    `✨ *Nomad* · ${tipoTxt}`,
    `${d.flag} *${d.city}*${datesTxt ? ` (${datesTxt})` : ''}`,
    `👥 ${paxTxt} · Salida desde ${state.origin}`,
    mainMxn ? `💰 *${fmtMxn(mainMxn)} MXN total* (${fmtMxn(ppMxn)} p/p${savingsSuffix})` : '',
    `🔗 Ver esta oferta exacta:`,
    shareUrl
  ]
    .filter(Boolean)
    .join('\n');

  return {
    shareUrl,
    message,
    waHref: `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`
  };
}

function buildCruiseSharePayload(c) {
  if (!c) return null;
  const qs = new URLSearchParams({
    crucero: c.id,
    ad: String(state.adults)
  });
  if (state.childrenAges.length > 0) qs.set('kids', state.childrenAges.join(','));
  const shareUrl = `${PUBLIC_SHARE_BASE_URL}?${qs.toString()}`;
  const kidsCount = state.childrenAges.length;
  const paxTxt = `${state.adults} Adulto${state.adults > 1 ? 's' : ''}${kidsCount > 0 ? ` + ${kidsCount} Niño${kidsCount > 1 ? 's' : ''}` : ''}`;

  const message = [
    `🚢 *Nomad* · Crucero verificado (<$1,000 USD p/p)`,
    `${c.flag} *${c.title}* · ${c.ship} (${c.lineName} · ${c.nights} noches)`,
    `👥 ${paxTxt} · Zarpe: ${c.embarkCity}`,
    `💰 *${fmtUsd(c.pricing.adultUsd)} p/p* (~${fmtMxn(c.pricing.groupTotalMxn)} MXN total grupo · -${c.pricing.savingsPct}%)`,
    `🔗 Ver promoción exacta:`,
    shareUrl
  ].join('\n');

  return {
    shareUrl,
    message,
    waHref: `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`
  };
}

function renderModalShareBarHtml(sharePayload) {
  if (!sharePayload) return '';
  return `
    <div class="deal-share-box">
      <a class="btn-wa-deal-share" href="${sharePayload.waHref}" target="_blank" rel="noopener">
        <span>💬 Enviar esta oferta a mi grupo por WhatsApp</span>
      </a>
      <button type="button" class="btn-copy-deal-link js-copy-offer-link" data-share-url="${sharePayload.shareUrl.replace(/"/g, '&quot;')}">
        📋 Copiar link
      </button>
    </div>
  `;
}

function bindShareButtonsIn(container) {
  if (!container) return;
  container.querySelectorAll('.js-copy-offer-link').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const url = btn.dataset.shareUrl || PUBLIC_MOBILE_URL;
      try {
        await navigator.clipboard.writeText(url);
        const prev = btn.textContent;
        btn.textContent = '✓ Link copiado';
        setTimeout(() => { btn.textContent = prev; }, 1700);
        showToast('🔗 Enlace directo de esta oferta copiado');
      } catch (_) {
        showToast(url);
      }
    });
  });
}

function shareDealQuickByWhatsApp(destId, slot = 'short') {
  const deal = findDealById(destId);
  if (!deal) return;
  const payload = buildDealSharePayload(deal, slot);
  if (payload?.waHref) {
    window.open(payload.waHref, '_blank', 'noopener');
  }
}

function shareCruiseQuickByWhatsApp(cruiseId) {
  const raw = (state.cruisesCatalog || []).find((x) => x.id === cruiseId);
  if (!raw) return;
  const c = recomputeCruiseForTravelers(raw);
  const payload = buildCruiseSharePayload(c);
  if (payload?.waHref) {
    window.open(payload.waHref, '_blank', 'noopener');
  }
}

const BUDGET_PRESETS_MXN = [
  { cap: 0, label: '💸 Todos los precios' },
  { cap: 10000, label: 'Hasta $10,000' },
  { cap: 20000, label: 'Hasta $20,000' },
  { cap: 35000, label: 'Hasta $35,000' },
  { cap: 55000, label: 'Hasta $55,000' },
  { cap: 80000, label: 'Hasta $80,000' }
];

function getBestSlotAndPriceWithinBudget(deal, capMxn = 0) {
  const prefSlot = state.cardSelectedSlot[deal?.destination?.id] || state.focusSlot || 'short';
  const pPref = getActiveDealPrice(deal, prefSlot);
  if (!capMxn || capMxn <= 0) {
    return { slot: prefSlot, price: pPref };
  }
  const pShort = getActiveDealPrice(deal, 'short');
  const pLong = getActiveDealPrice(deal, 'long');
  if (pPref && pPref <= capMxn) return { slot: prefSlot, price: pPref };
  if (pShort && pShort <= capMxn) return { slot: 'short', price: pShort };
  if (pLong && pLong <= capMxn) return { slot: 'long', price: pLong };
  return { slot: prefSlot, price: pPref || pShort || pLong };
}

function getAllHydratedDealsAcrossModes() {
  const savedByDest = new Map();
  for (const m of Object.keys(state.dealsByMode)) {
    for (const item of state.dealsByMode[m] || []) {
      if (item?.destination?.id) savedByDest.set(item.destination.id, item);
    }
  }
  return (state.destinations || []).map((dest) => {
    if (savedByDest.has(dest.id)) {
      const deal = savedByDest.get(dest.id);
      deal.destination = { ...deal.destination, ...dest };
      ensureClientLinksOnDeal(deal);
      return deal;
    }
    return buildFallbackCardForDest(dest);
  });
}

function getMatchingCruisesForBudgetMxn(capMxn) {
  if (!capMxn || capMxn <= 0 || state.onlyFlightsView) return [];
  return (state.cruisesCatalog || [])
    .map(recomputeCruiseForTravelers)
    .filter((c) => c.pricing.adultUsd < 1000 && c.pricing.groupTotalMxn <= capMxn)
    .sort((a, b) => a.pricing.groupTotalMxn - b.pricing.groupTotalMxn);
}

/* ==================== FIN V19 BOUTIQUE MODULE ==================== */

function getCityPhotoUrl(cityId, fallbackFile = '') {
  if (cityId && state.customPhotos && state.customPhotos[cityId]) {
    return state.customPhotos[cityId];
  }
  const cat = window.NOMAD_PHOTO_CATALOG || {};
  if (cityId && cityId.startsWith('cruise-') && cat[cityId]?.photos?.length) {
    return cat[cityId].photos[0].url;
  }
  if (fallbackFile) {
    return fallbackFile.startsWith('./') || fallbackFile.startsWith('http') || fallbackFile.startsWith('data:')
      ? fallbackFile
      : `./photos/${fallbackFile}`;
  }
  return `./photos/${cityId}.jpg`;
}

function getCruisePhotoInfo(cruise) {
  const photoId = CRUISE_REGION_PHOTO_IDS[cruise.region] || 'cruise-alaska';
  const url = getCityPhotoUrl(photoId, `./photos/${cruise.photo}`);
  return { photoId, url };
}

function showToast(msg, ms = 3400) {
  const el = document.getElementById('toastMsg');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.remove('show'), ms);
}

function addDays(isoDate, days) {
  const d = new Date(isoDate + 'T12:00:00');
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function formatShortRange(startIso, endIso) {
  if (!startIso || !endIso) return '';
  const s = new Date(startIso + 'T12:00:00');
  const e = new Date(endIso + 'T12:00:00');
  return `${s.getDate()} ${MONTH_NAMES[s.getMonth()].slice(0, 3)} – ${e.getDate()} ${MONTH_NAMES[e.getMonth()].slice(0, 3)}`;
}

function formatClockHm(isoStr) {
  if (!isoStr) return '--:--';
  const d = new Date(isoStr);
  if (Number.isNaN(d.getTime())) return '--:--';
  return d.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });
}

function getDealFlightOriginInfo(deal, pkg) {
  const selectedCode = String(state.origin || 'BJX').toUpperCase();
  const actualCode = (
    selectedCode !== 'BJX'
      ? selectedCode
      : (pkg?.flight?.originCode || deal?.query?.origin || 'BJX')
  ).toUpperCase();
  const meta = getOriginMetaClient(actualCode);
  const shortCity = (meta.city || actualCode).split(',')[0].trim();
  return {
    code: actualCode,
    label: AIRPORT_CITY_NAMES_CLIENT[actualCode] || actualCode,
    shortCity,
    isLeon: actualCode === 'BJX',
    matchesSelected: actualCode === selectedCode
  };
}

function updateSavedTripsBadges() {
  const count = state.bookmarkedIds.length;
  const topBadge = document.getElementById('topSavedCountBadge');
  const deskBadge = document.getElementById('savedTabCountDesktop');
  const mobBadge = document.getElementById('mobSavedSubCount');
  if (topBadge) topBadge.textContent = String(count);
  if (deskBadge) deskBadge.textContent = `(${count})`;
  if (mobBadge) mobBadge.textContent = `${count} ${count === 1 ? 'viaje' : 'viajes'}`;
}

function toggleDealBookmark(destId) {
  const idx = state.bookmarkedIds.indexOf(destId);
  if (idx >= 0) {
    state.bookmarkedIds.splice(idx, 1);
    showToast('🗑️ Quitado de tus Viajes Guardados');
  } else {
    state.bookmarkedIds.push(destId);
    showToast('⭐ Guardado en la pestaña "Guardados"');
  }
  localStorage.setItem('chisparo_roam_bookmarks', JSON.stringify(state.bookmarkedIds));
  updateSavedTripsBadges();
  renderRecommendationPills();
  renderPage();
}

/**
 * Construye enlaces directos de CRUCEROS (<$1,000 USD p/p — Puro Crucero) en el cliente
 * adaptados al número exacto de adultos y niños seleccionados + ID de afiliado CJ/CruiseDirect
 */
function buildClientCruiseLinks(cruise) {
  const effAdults = Math.max(1, Number(state.adults) || 2);
  const cleanChildren = Array.isArray(state.childrenAges) ? state.childrenAges : [];
  const aff = state.affiliates || {};
  const cdAff = aff.cruiseDirectPid ? { pid: aff.cruiseDirectPid, afsrc: '1' } : {};

  const clMap = { Alaska: 'alaska', 'Mar Báltico': 'northern-europe', Mediterráneo: 'mediterranean', Islandia: 'northern-europe', Caribe: 'caribbean', 'Riviera Mexicana': 'mexican-riviera', Asia: 'asia' };
  const expMap = { Alaska: 'alaska', 'Mar Báltico': 'northern-europe', Mediterráneo: 'mediterranean', Islandia: 'northern-europe', Caribe: 'caribbean', 'Riviera Mexicana': 'mexico', Asia: 'asia' };

  const clSlug = clMap[cruise.region] || 'alaska';
  const expDest = expMap[cruise.region] || 'alaska';

  const rawExactPromoUrl =
    cruise.exactPromoUrl ||
    cruise.links?.exactPromoUrl ||
    (cruise.swiftPackageId
      ? `https://book.cruisedirect.com/swift/cruise/package/${cruise.swiftPackageId}?siid=294662`
      : `https://www.cruisedirect.com/destination/${expDest}`);
  const exactPromoUrl = appendUrlParams(rawExactPromoUrl, cdAff);

  const rawShipDealsUrl =
    cruise.shipSlug
      ? `https://www.cruisedirect.com/cruise-ship/${cruise.shipSlug}`
      : cruise.links?.shipDealsUrl || `https://www.cruisedirect.com/destination/${expDest}`;
  const shipDealsUrl = appendUrlParams(rawShipDealsUrl, cdAff);

  const lineSlugMap = { ncl: 'norwegian-cruise-line', royal: 'royal-caribbean-international', msc: 'msc-cruises', princess: 'princess-cruises' };
  const cruiselineDestUrl = `https://cruiseline.com/cruise/${clSlug}`;
  const cruiselineBrandUrl = `https://cruiseline.com/cruise/line/${lineSlugMap[cruise.lineId] || 'msc-cruises'}`;

  const flStart = addDays(cruise.sailDate, -1);
  const flEnd = cruise.returnDate;
  const flightToPortGoogleUrl = buildClientGoogleFlightsTfsUrl({
    origCode: state.origin || 'BJX',
    destCode: cruise.portAirport,
    startDate: flStart,
    endDate: flEnd,
    tripType: 'roundtrip',
    adults: effAdults,
    childrenAges: cleanChildren,
    currency: 'MXN',
    hl: 'es-419',
    gl: 'MX'
  });

  const toSky = (iso) => iso.replace(/-/g, '').slice(2);
  const skyAff = aff.skyscannerAssociateId ? { associateid: aff.skyscannerAssociateId } : {};
  const origIata = String(state.origin || 'BJX').toUpperCase();
  const flightToPortSkyscannerUrl = appendUrlParams(
    `https://www.espanol.skyscanner.com/transporte/vuelos/${origIata.toLowerCase()}/${cruise.portAirport.toLowerCase()}/${toSky(flStart)}/${toSky(flEnd)}/?adultsv2=${effAdults}&cabinclass=economy&rtn=1`,
    skyAff
  );
  const flightToPortKiwiUrl = buildTpRedirectUrl(
    3414,
    `https://www.kiwi.com/es/search/results/${origIata}/${String(cruise.portAirport || 'MIA').toUpperCase()}/${flStart}/${flEnd}?adults=${effAdults}&children=${cleanChildren.length}&currency=mxn`,
    aff
  );

  return {
    exactPromoUrl,
    shipDealsUrl,
    officialLineUrl: exactPromoUrl,
    expediaCruiseUrl: shipDealsUrl,
    cruiseDirectUrl: shipDealsUrl,
    cruiselineDestUrl,
    cruiselineBrandUrl,
    flightToPortKiwiUrl,
    flightToPortGoogleUrl,
    flightToPortSkyscannerUrl
  };
}

function recomputeCruiseForTravelers(c) {
  const rate = state.usdToMxnRate || c.usdToMxnRate || 20.3;
  const effAdults = Math.max(1, Number(state.adults) || 2);
  const kidsCount = state.childrenAges.length;
  const totalPax = effAdults + kidsCount;

  const adultUsd = c.priceUsdPerPerson;
  const childUsd = Math.round(adultUsd * (c.childPriceRatio || 0.4));
  const groupTotalUsd = Math.round(adultUsd * effAdults + childUsd * kidsCount);
  const avgPerPersonUsd = Math.round(groupTotalUsd / Math.max(1, totalPax));

  const adultMxn = Math.round(adultUsd * rate);
  const groupTotalMxn = Math.round(groupTotalUsd * rate);
  const avgPerPersonMxn = Math.round(groupTotalMxn / Math.max(1, totalPax));
  const savingsPct = Math.round(((c.regularUsdPerPerson - adultUsd) / Math.max(1, c.regularUsdPerPerson)) * 100);

  return {
    ...c,
    pricing: {
      cruiseOnly: true,
      under1000UsdGuaranteed: adultUsd < 1000,
      adultUsd,
      regularAdultUsd: c.regularUsdPerPerson,
      childUsd,
      avgPerPersonUsd,
      groupTotalUsd,
      adultMxn,
      avgPerPersonMxn,
      groupTotalMxn,
      savingsPct
    },
    links: buildClientCruiseLinks(c)
  };
}

/**
 * Construye enlaces profundos VERÍDICOS (Vuelo Exacto Ida y Vuelta o Solo Ida + Hotel Exacto + Paquetes en 1 carrito)
 * e inyecta automáticamente los IDs de Agencia / Afiliado configurados en Nomad.
 */
function buildClientOtaLinks({
  origin = 'BJX',
  destination,
  returnFromCode = null,
  startDate,
  endDate,
  tripType = 'roundtrip',
  adults = 2,
  childrenAges = [],
  rooms = 1,
  posCountry = 'MX',
  hotelName = '',
  bookingDirectUrl = '',
  expediaHotelId = '',
  expediaHotelName = ''
}) {
  const normTripType = String(tripType || 'roundtrip').toLowerCase();
  const isOneWay = normTripType === 'oneway';
  const isReturnOnly = normTripType === 'return_only';
  const aff = state.affiliates || {};
  const market = POS_MARKETS_CLIENT.find(m => m.countryCode === posCountry) || POS_MARKETS_CLIENT[0];
  const originMeta = getOriginMetaClient(origin);
  const origCode = originMeta.code;
  const destCode = destination.code;
  const effReturnFromCode = resolveOpenJawReturnCode(destCode, destination.id);
  const retFrom = String(returnFromCode || effReturnFromCode || destCode).toUpperCase();
  const isOpenJaw = normTripType === 'openjaw' && Boolean(endDate) && retFrom !== destCode;
  const retDate = endDate || startDate;
  const isAdultsOnlyHotel = /\b(Secrets|Breathless|Live\s+Aqua|Hyatt\s+Zilara|Riu\s+Palace\s+Las\s+Americas|Riu\s+Palace\s+Baja\s+California|Riu\s+Cancun|Riu\s+Latino|Pueblo\s+Bonito\s+Pacifica|Marquis\s+Los\s+Cabos|Le\s+Blanc|TRS\s+Coral|TRS\s+Yucatan|Valentin\s+Imperial|Unico\s+20|Excellence|Haven\s+Riviera|Adult\s+Scene)\b/i.test(
    `${expediaHotelName || ''} ${hotelName || ''}`
  );

  const effAdults = Math.max(1, Number(adults) || 2);
  const effRooms = Math.max(1, Math.min(3, Number(rooms) || 1));
  const effChildren = isAdultsOnlyHotel
    ? []
    : Array.isArray(childrenAges)
    ? childrenAges.slice(0, 4).map(a => Math.max(0, Math.min(17, Number(a) || 8)))
    : [];
  const maxAllowedChildren = Math.max(0, 6 - effAdults);
  const pkgChildAges = effChildren.slice(0, maxAllowedChildren);

  const officialHotelTitle = (expediaHotelName || hotelName || '').trim();
  const shortCityName = (
    destination.hotelCityLabel ||
    (destination.city || '').split(',')[0].replace(/\/.*$/, '')
  ).trim();
  const pkgDestAirport = destination.packageAirportCode || destCode;

  const toSkyDate = (iso) => iso.replace(/-/g, '').slice(2);
  const skyStart = toSkyDate(startDate);
  const skyEnd = toSkyDate(endDate);
  const skyMonth = startDate.replace(/-/g, '').slice(2, 6);

  const expAffParams = aff.expediaAffcid ? { affcid: aff.expediaAffcid } : {};
  const hotelesAffParams = aff.hotelesComAffId
    ? { affcid: aff.hotelesComAffId }
    : aff.expediaAffcid
    ? { affcid: aff.expediaAffcid }
    : aff.travelpayoutsMarker
    ? { rffrid: `aff.nomad.${aff.travelpayoutsMarker}` }
    : {};
  const tripAffParams = {};
  if (aff.tripAllianceId) tripAffParams.Allianceid = aff.tripAllianceId;
  if (aff.tripSid) tripAffParams.SID = aff.tripSid;
  if (aff.travelpayoutsMarker) tripAffParams.ouid = aff.travelpayoutsMarker;

  const bookingAffParams = {};
  if (aff.bookingAid) bookingAffParams.aid = aff.bookingAid;
  if (aff.travelpayoutsMarker) bookingAffParams.label = `nomad_${aff.travelpayoutsMarker}`;

  const kayakAffParams = {};
  if (aff.kayakAffiliateId) kayakAffParams.a = aff.kayakAffiliateId;
  else if (aff.travelpayoutsMarker) kayakAffParams.a = `tp_${aff.travelpayoutsMarker}`;

  const skyAffParams = {};
  if (aff.skyscannerAssociateId) skyAffParams.associateid = aff.skyscannerAssociateId;
  if (aff.travelpayoutsMarker) skyAffParams.ref = `nomad_${aff.travelpayoutsMarker}`;
  const despegarAff = aff.despegarAffiliateId ? { affiliateId: aff.despegarAffiliateId } : {};

  const expRegionName =
    destination.expediaRegionName ||
    destination.expediaDest ||
    `${shortCityName} (${pkgDestAirport})`;

  const buildExpediaFlightHotelUrl = ({ includeSingleHotelId = false, forceDestId = null } = {}) => {
    const p = new URLSearchParams();
    p.set('FromAirport', origCode);
    p.set('Destination', expRegionName);
    const targetDestId = forceDestId || (destination.expediaRegionId ? String(destination.expediaRegionId) : '');
    if (targetDestId) p.set('DestinationID', targetDestId);

    if (effRooms === 1) {
      p.set('NumRoom', '1');
      p.set('NumAdult', String(effAdults));
      if (pkgChildAges.length > 0) {
        p.set('NumChild', String(pkgChildAges.length));
        pkgChildAges.forEach((age, idx) => p.set(`Child${idx + 1}Age`, String(age)));
      }
    } else {
      const roomsUsed = Math.min(effRooms, effAdults);
      p.set('NumRoom', String(roomsUsed));
      const baseAd = Math.floor(effAdults / roomsUsed);
      const extraAd = effAdults % roomsUsed;
      for (let r = 1; r <= roomsUsed; r++) {
        p.set(`NumAdult-Room${r}`, String(baseAd + (r <= extraAd ? 1 : 0)));
      }
      if (pkgChildAges.length > 0) {
        p.set('NumChild-Room1', String(pkgChildAges.length));
        pkgChildAges.forEach((age, idx) => p.set(`Room1-Child${idx + 1}Age`, String(age)));
      }
    }

    if (includeSingleHotelId && expediaHotelId) {
      p.set('HotelID', String(expediaHotelId));
    }

    return appendUrlParams(
      `https://${market.expediaDomain}/go/package/search/FlightHotel/${startDate}/${endDate}?${p.toString()}`,
      expAffParams
    );
  };

  const expediaAllPackagesUrl = buildExpediaFlightHotelUrl({ includeSingleHotelId: false });
  const expediaDirectHotelPackageUrl = expediaHotelId
    ? buildExpediaFlightHotelUrl({ includeSingleHotelId: true })
    : expediaAllPackagesUrl;
  const expediaPackageUrl = expediaAllPackagesUrl;
  const expediaCbxTijPackageUrl = destination.cbxHack
    ? buildExpediaFlightHotelUrl({ includeSingleHotelId: false, forceDestId: '3073:tij' })
    : expediaPackageUrl;

  const expChildPaxToken = effChildren.length > 0 ? `,children:${effChildren.map(a => `${a}`).join(';')}` : '';
  const expediaRoundTripFlightsUrl = appendUrlParams(
    `https://${market.expediaDomain}/Flights-Search?trip=roundtrip` +
      `&leg1=from:${origCode},to:${destCode},departure:${startDate}TANYT` +
      `&leg2=from:${destCode},to:${origCode},departure:${endDate}TANYT` +
      `&passengers=adults:${effAdults}${expChildPaxToken}&mode=search`,
    expAffParams
  );
  const expediaOneWayFlightsUrl = appendUrlParams(
    `https://${market.expediaDomain}/Flights-Search?trip=oneway` +
      `&leg1=from:${origCode},to:${destCode},departure:${startDate}TANYT` +
      `&passengers=adults:${effAdults}${expChildPaxToken}&mode=search`,
    expAffParams
  );
  const expediaReturnOnlyFlightsUrl = appendUrlParams(
    `https://${market.expediaDomain}/Flights-Search?trip=oneway` +
      `&leg1=from:${destCode},to:${origCode},departure:${retDate}TANYT` +
      `&passengers=adults:${effAdults}${expChildPaxToken}&mode=search`,
    expAffParams
  );
  const expediaOpenJawFlightsUrl = appendUrlParams(
    `https://${market.expediaDomain}/Flights-Search?trip=multi` +
      `&leg1=from:${origCode},to:${destCode},departure:${startDate}TANYT` +
      `&leg2=from:${retFrom},to:${origCode},departure:${retDate}TANYT` +
      `&passengers=adults:${effAdults}${expChildPaxToken}&mode=search`,
    expAffParams
  );
  const expediaFlightsUrl = isReturnOnly
    ? expediaReturnOnlyFlightsUrl
    : isOpenJaw
    ? expediaOpenJawFlightsUrl
    : isOneWay
    ? expediaOneWayFlightsUrl
    : expediaRoundTripFlightsUrl;

  const expHotelOnlyParams = new URLSearchParams({
    destination: expRegionName,
    d1: startDate,
    d2: endDate,
    startDate,
    endDate,
    adults: String(effAdults),
    rooms: String(effRooms),
    sort: 'RECOMMENDED'
  });
  if (destination.expediaRegionId) expHotelOnlyParams.set('regionId', String(destination.expediaRegionId));
  if (effChildren.length > 0) expHotelOnlyParams.set('children', effChildren.map(a => `1_${a}`).join(','));
  if (expediaHotelId) expHotelOnlyParams.set('selected', String(expediaHotelId));
  const expediaStandaloneHotelUrl = appendUrlParams(
    `https://${market.expediaDomain}/Hotel-Search?${expHotelOnlyParams.toString()}`,
    expAffParams
  );

  const tripDomain = market.tripDomain || 'mx.trip.com';
  const tripParams = new URLSearchParams({
    adult: String(effAdults),
    child: String(effChildren.length),
    infants: '0',
    dCityCode: origCode,
    aCityCode: pkgDestAirport,
    tripWay: 'round-trip',
    classType: 'ys',
    dDate: startDate,
    rDate: endDate,
    iDate: startDate,
    oDate: endDate,
    room: String(effRooms),
    destinationName: shortCityName.split(',')[0].trim(),
    locale: 'es-MX',
    curr: market.currency
  });
  const tripPackageUrl = appendUrlParams(`https://${tripDomain}/packages/list?${tripParams.toString()}`, tripAffParams);
  const tripRoundTripFlightsUrl = appendUrlParams(
    `https://${tripDomain}/flights/${origCode.toLowerCase()}-to-${destCode.toLowerCase()}/tickets-${origCode.toLowerCase()}-${destCode.toLowerCase()}?dcity=${origCode.toLowerCase()}&acity=${destCode.toLowerCase()}&ddate=${startDate}&rdate=${endDate}&flighttype=rt&class=y&lowpricesource=searchform&quantity=${effAdults}&childqty=${effChildren.length}&locale=es-MX&curr=${market.currency}`,
    tripAffParams
  );
  const tripOneWayFlightsUrl = appendUrlParams(
    `https://${tripDomain}/flights/${origCode.toLowerCase()}-to-${destCode.toLowerCase()}/tickets-${origCode.toLowerCase()}-${destCode.toLowerCase()}?dcity=${origCode.toLowerCase()}&acity=${destCode.toLowerCase()}&ddate=${startDate}&flighttype=ow&class=y&lowpricesource=searchform&quantity=${effAdults}&childqty=${effChildren.length}&locale=es-MX&curr=${market.currency}`,
    tripAffParams
  );
  const tripReturnOnlyFlightsUrl = appendUrlParams(
    `https://${tripDomain}/flights/${destCode.toLowerCase()}-to-${origCode.toLowerCase()}/tickets-${destCode.toLowerCase()}-${origCode.toLowerCase()}?dcity=${destCode.toLowerCase()}&acity=${origCode.toLowerCase()}&ddate=${retDate}&flighttype=ow&class=y&lowpricesource=searchform&quantity=${effAdults}&childqty=${effChildren.length}&locale=es-MX&curr=${market.currency}`,
    tripAffParams
  );
  const tripOpenJawFlightsUrl = appendUrlParams(
    `https://${tripDomain}/flights/ShowFareFirst?flighttype=mt&dcity0=${origCode.toLowerCase()}&acity0=${destCode.toLowerCase()}&ddate0=${startDate}&dcity1=${retFrom.toLowerCase()}&acity1=${origCode.toLowerCase()}&ddate1=${retDate}&class=y&quantity=${effAdults}&childqty=${effChildren.length}&locale=es-MX&curr=${market.currency}`,
    tripAffParams
  );
  const tripFlightsUrl = isReturnOnly
    ? tripReturnOnlyFlightsUrl
    : isOpenJaw
    ? tripOpenJawFlightsUrl
    : isOneWay
    ? tripOneWayFlightsUrl
    : tripRoundTripFlightsUrl;

  const despegarDomain =
    posCountry === 'US' ? 'www.us.despegar.com' : posCountry === 'CO' ? 'www.despegar.com.co' : 'www.despegar.com.mx';
  const despegarRoomDist = `${effAdults}${effChildren.length > 0 ? '-' + effChildren.join('-') : ''}`;
  const despegarPackageUrl = appendUrlParams(
    `https://${despegarDomain}/trip/accommodations/results/PCBH/${origCode}/${pkgDestAirport}/${startDate}/${endDate}/${despegarRoomDist}?from=SB`,
    despegarAff
  );
  const despegarRoundTripFlightsUrl = appendUrlParams(
    `https://${despegarDomain}/shop/flights/results/roundtrip/${origCode}/${destCode}/${startDate}/${endDate}/${effAdults}/${effChildren.length}/0`,
    despegarAff
  );
  const despegarOneWayFlightsUrl = appendUrlParams(
    `https://${despegarDomain}/shop/flights/results/oneway/${origCode}/${destCode}/${startDate}/${effAdults}/${effChildren.length}/0`,
    despegarAff
  );
  const despegarReturnOnlyFlightsUrl = appendUrlParams(
    `https://${despegarDomain}/shop/flights/results/oneway/${destCode}/${origCode}/${retDate}/${effAdults}/${effChildren.length}/0`,
    despegarAff
  );
  const despegarOpenJawFlightsUrl = appendUrlParams(
    `https://${despegarDomain}/shop/flights/results/multipledestinations/${origCode},${retFrom}/${destCode},${origCode}/${startDate},${retDate}/${effAdults}/${effChildren.length}/0`,
    despegarAff
  );
  const despegarFlightsUrl = isReturnOnly
    ? despegarReturnOnlyFlightsUrl
    : isOpenJaw
    ? despegarOpenJawFlightsUrl
    : isOneWay
    ? despegarOneWayFlightsUrl
    : despegarRoundTripFlightsUrl;

  const kayakChildSeg = effChildren.length > 0 ? `/children-${effChildren.map(a => (a < 2 ? '1L' : String(a))).join('-')}` : '';
  const kayakRoundTripFlightsUrl = appendUrlParams(
    `https://${market.kayakDomain}/flights/${origCode}-${destCode}/${startDate}/${endDate}/${effAdults}adults${kayakChildSeg}?sort=price_a`,
    kayakAffParams
  );
  const kayakOneWayFlightsUrl = appendUrlParams(
    `https://${market.kayakDomain}/flights/${origCode}-${destCode}/${startDate}/${effAdults}adults${kayakChildSeg}?sort=price_a`,
    kayakAffParams
  );
  const kayakReturnOnlyFlightsUrl = appendUrlParams(
    `https://${market.kayakDomain}/flights/${destCode}-${origCode}/${retDate}/${effAdults}adults${kayakChildSeg}?sort=price_a`,
    kayakAffParams
  );
  const kayakOpenJawFlightsUrl = appendUrlParams(
    `https://${market.kayakDomain}/flights/${origCode}-${destCode}/${startDate}/${retFrom}-${origCode}/${retDate}/${effAdults}adults${kayakChildSeg}?sort=price_a`,
    kayakAffParams
  );
  const kayakFlightsUrl = isReturnOnly
    ? kayakReturnOnlyFlightsUrl
    : isOpenJaw
    ? kayakOpenJawFlightsUrl
    : isOneWay
    ? kayakOneWayFlightsUrl
    : kayakRoundTripFlightsUrl;
  const kayakFlexibleUrl = appendUrlParams(
    isReturnOnly
      ? `https://${market.kayakDomain}/flights/${destCode}-${origCode}/${retDate}-flexible-3days/${effAdults}adults${kayakChildSeg}?sort=price_a`
      : isOpenJaw
      ? kayakOpenJawFlightsUrl
      : isOneWay
      ? `https://${market.kayakDomain}/flights/${origCode}-${destCode}/${startDate}-flexible-3days/${effAdults}adults${kayakChildSeg}?sort=price_a`
      : `https://${market.kayakDomain}/flights/${origCode}-${destCode}/${startDate}-flexible-3days/${endDate}-flexible-3days/${effAdults}adults${kayakChildSeg}?sort=price_a`,
    kayakAffParams
  );
  const kayakHotelSlug = encodeURIComponent(
    shortCityName.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9\s-]+/g, '').trim().replace(/\s+/g, '-') || pkgDestAirport
  );
  const kayakHotelsUrl = appendUrlParams(
    `https://${market.kayakDomain}/hotels/${kayakHotelSlug}/${startDate}/${endDate}/${effAdults}adults${kayakChildSeg}?sort=rank_a`,
    kayakAffParams
  );

  const skyRtParams = new URLSearchParams({ adultsv2: String(effAdults), cabinclass: 'economy', rtn: '1' });
  const skyOwParams = new URLSearchParams({ adultsv2: String(effAdults), cabinclass: 'economy', rtn: '0' });
  if (effChildren.length > 0) {
    skyRtParams.set('childrenv2', effChildren.join('|'));
    skyOwParams.set('childrenv2', effChildren.join('|'));
  }
  const skyscannerRoundTripFlightsUrl = appendUrlParams(
    `https://${market.skyscannerDomain}/transporte/vuelos/${origCode.toLowerCase()}/${destCode.toLowerCase()}/${skyStart}/${skyEnd}/?${skyRtParams.toString()}`,
    skyAffParams
  );
  const skyscannerOneWayFlightsUrl = appendUrlParams(
    `https://${market.skyscannerDomain}/transporte/vuelos/${origCode.toLowerCase()}/${destCode.toLowerCase()}/${skyStart}/?${skyOwParams.toString()}`,
    skyAffParams
  );
  const skyscannerReturnOnlyFlightsUrl = appendUrlParams(
    `https://${market.skyscannerDomain}/transporte/vuelos/${destCode.toLowerCase()}/${origCode.toLowerCase()}/${skyEnd}/?${skyOwParams.toString()}`,
    skyAffParams
  );
  const skyscannerOpenJawFlightsUrl = appendUrlParams(
    `https://${market.skyscannerDomain}/transporte/d/${origCode.toLowerCase()}/${startDate}/${destCode.toLowerCase()}/${retFrom.toLowerCase()}/${retDate}/${origCode.toLowerCase()}/?${skyOwParams.toString()}`,
    skyAffParams
  );
  const skyscannerFlightsUrl = isReturnOnly
    ? skyscannerReturnOnlyFlightsUrl
    : isOpenJaw
    ? skyscannerOpenJawFlightsUrl
    : isOneWay
    ? skyscannerOneWayFlightsUrl
    : skyscannerRoundTripFlightsUrl;
  const skyscannerMonthUrl = appendUrlParams(
    isReturnOnly
      ? `https://${market.skyscannerDomain}/transporte/vuelos/${destCode.toLowerCase()}/${origCode.toLowerCase()}/?oym=${skyMonth}&${skyOwParams.toString()}`
      : isOneWay
      ? `https://${market.skyscannerDomain}/transporte/vuelos/${origCode.toLowerCase()}/${destCode.toLowerCase()}/?oym=${skyMonth}&${skyOwParams.toString()}`
      : `https://${market.skyscannerDomain}/transporte/vuelos/${origCode.toLowerCase()}/${destCode.toLowerCase()}/?oym=${skyMonth}&iym=${skyMonth}&${skyRtParams.toString()}`,
    skyAffParams
  );

  const skyHotelParams = new URLSearchParams({
    checkin: startDate,
    checkout: endDate,
    adults: String(effAdults),
    rooms: String(effRooms),
    entity_id: officialHotelTitle ? `${officialHotelTitle} ${shortCityName}` : shortCityName
  });
  if (effChildren.length > 0) {
    skyHotelParams.set('children', String(effChildren.length));
    skyHotelParams.set('children_ages', effChildren.join(','));
  }
  const skyscannerHotelsUrl = appendUrlParams(
    `https://${market.skyscannerDomain}/hoteles/search?${skyHotelParams.toString()}`,
    skyAffParams
  );

  // BOOKING.COM: PÁGINA DIRECTA DEL HOTEL EXACTO CON FECHAS Y PRECIOS CARGADOS (do_availability_check=1)
  const bookingStayParams = new URLSearchParams({
    checkin: startDate,
    checkout: endDate,
    group_adults: String(effAdults),
    no_rooms: String(effRooms),
    group_children: String(effChildren.length),
    selected_currency: market.currency,
    do_availability_check: '1',
    keep_landing: '1',
    sb_price_type: 'total',
    type: 'total'
  });
  effChildren.forEach(age => bookingStayParams.append('age', String(age)));

  const cleanHotelSearchText = (officialHotelTitle ? `${officialHotelTitle} ${shortCityName}` : shortCityName)
    .replace(/[-–—,]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const bookingSearchParams = new URLSearchParams({
    ss: cleanHotelSearchText,
    checkin: startDate,
    checkout: endDate,
    group_adults: String(effAdults),
    no_rooms: String(effRooms),
    group_children: String(effChildren.length),
    selected_currency: market.currency
  });
  effChildren.forEach(age => bookingSearchParams.append('age', String(age)));

  const bookingSearchHotelUrl = appendUrlParams(
    `https://www.booking.com/searchresults.es.html?${bookingSearchParams.toString()}`,
    bookingAffParams
  );

  const cleanDirectBase = bookingDirectUrl && /^https:\/\/www\.booking\.com\/hotel\//i.test(bookingDirectUrl)
    ? bookingDirectUrl.split('?')[0].split('#')[0]
    : '';
  const bookingExactHotelUrl = cleanDirectBase
    ? `${appendUrlParams(`${cleanDirectBase}?${bookingStayParams.toString()}`, bookingAffParams)}#availability`
    : bookingSearchHotelUrl;
  const bookingHotelUrl = bookingExactHotelUrl;

  const bookingRoundTripFlightsUrl = appendUrlParams(
    `https://flights.booking.com/flights/${origCode}.AIRPORT-${destCode}.AIRPORT/?type=ROUNDTRIP&adults=${effAdults}&cabinClass=ECONOMY${effChildren.length > 0 ? `&children=${encodeURIComponent(effChildren.join(','))}` : ''}&from=${origCode}.AIRPORT&to=${destCode}.AIRPORT&depart=${startDate}&return=${endDate}&sort=BEST`,
    bookingAffParams
  );
  const bookingOneWayFlightsUrl = appendUrlParams(
    `https://flights.booking.com/flights/${origCode}.AIRPORT-${destCode}.AIRPORT/?type=ONEWAY&adults=${effAdults}&cabinClass=ECONOMY${effChildren.length > 0 ? `&children=${encodeURIComponent(effChildren.join(','))}` : ''}&from=${origCode}.AIRPORT&to=${destCode}.AIRPORT&depart=${startDate}&sort=BEST`,
    bookingAffParams
  );
  const bookingReturnOnlyFlightsUrl = appendUrlParams(
    `https://flights.booking.com/flights/${destCode}.AIRPORT-${origCode}.AIRPORT/?type=ONEWAY&adults=${effAdults}&cabinClass=ECONOMY${effChildren.length > 0 ? `&children=${encodeURIComponent(effChildren.join(','))}` : ''}&from=${destCode}.AIRPORT&to=${origCode}.AIRPORT&depart=${retDate}&sort=BEST`,
    bookingAffParams
  );
  const bookingOpenJawFlightsUrl = appendUrlParams(
    `https://flights.booking.com/flights/${origCode}.AIRPORT-${destCode}.AIRPORT/?type=MULTISTOP&adults=${effAdults}&cabinClass=ECONOMY${effChildren.length > 0 ? `&children=${encodeURIComponent(effChildren.join(','))}` : ''}&from=${origCode}.AIRPORT,${retFrom}.AIRPORT&to=${destCode}.AIRPORT,${origCode}.AIRPORT&depart=${startDate},${retDate}&sort=BEST`,
    bookingAffParams
  );
  const bookingFlightsUrl = isReturnOnly
    ? bookingReturnOnlyFlightsUrl
    : isOpenJaw
    ? bookingOpenJawFlightsUrl
    : isOneWay
    ? bookingOneWayFlightsUrl
    : bookingRoundTripFlightsUrl;

  const hotelesDomain = posCountry === 'US' ? 'www.hotels.com' : posCountry === 'ES' ? 'es.hoteles.com' : 'mx.hoteles.com';
  const hotelesParams = new URLSearchParams({
    destination: expRegionName,
    d1: startDate,
    d2: endDate,
    startDate,
    endDate,
    adults: String(effAdults),
    rooms: String(effRooms),
    sort: 'RECOMMENDED'
  });
  if (destination.expediaRegionId) hotelesParams.set('regionId', String(destination.expediaRegionId));
  if (effChildren.length > 0) hotelesParams.set('children', effChildren.map(a => `1_${a}`).join(','));
  if (expediaHotelId) hotelesParams.set('selected', String(expediaHotelId));
  const hotelesComUrl = appendUrlParams(`https://${hotelesDomain}/Hotel-Search?${hotelesParams.toString()}`, hotelesAffParams);

  const momondoDomain = posCountry === 'US' ? 'www.momondo.com' : posCountry === 'ES' ? 'www.momondo.es' : 'www.momondo.mx';
  const momondoRoundTripFlightsUrl = appendUrlParams(
    `https://${momondoDomain}/flight-search/${origCode}-${destCode}/${startDate}/${endDate}/${effAdults}adults${kayakChildSeg}?sort=price_a`,
    kayakAffParams
  );
  const momondoOneWayFlightsUrl = appendUrlParams(
    `https://${momondoDomain}/flight-search/${origCode}-${destCode}/${startDate}/${effAdults}adults${kayakChildSeg}?sort=price_a`,
    kayakAffParams
  );
  const momondoReturnOnlyFlightsUrl = appendUrlParams(
    `https://${momondoDomain}/flight-search/${destCode}-${origCode}/${retDate}/${effAdults}adults${kayakChildSeg}?sort=price_a`,
    kayakAffParams
  );
  const momondoOpenJawFlightsUrl = appendUrlParams(
    `https://${momondoDomain}/flight-search/${origCode}-${destCode}/${startDate}/${retFrom}-${origCode}/${retDate}/${effAdults}adults${kayakChildSeg}?sort=price_a`,
    kayakAffParams
  );
  const momondoFlightsUrl = isReturnOnly
    ? momondoReturnOnlyFlightsUrl
    : isOpenJaw
    ? momondoOpenJawFlightsUrl
    : isOneWay
    ? momondoOneWayFlightsUrl
    : momondoRoundTripFlightsUrl;

  const familyStrEs = `${effAdults} adultos${effChildren.length > 0 ? ` y ${effChildren.length} niños` : ''}`;
  const exactHotelQuery = officialHotelTitle
    ? `${officialHotelTitle} ${shortCityName} del ${startDate} al ${endDate} para ${familyStrEs}`
    : `hoteles en ${destination.hotelQueryCity || shortCityName} del ${startDate} al ${endDate} para ${familyStrEs}`;
  const exactHotelPricesUrl = `https://www.google.com/travel/search?q=${encodeURIComponent(
    exactHotelQuery
  )}&curr=${market.currency}&hl=${market.hl}&gl=${market.countryCode}&ap=ugEGcHJpY2Vz`;

  // GOOGLE FLIGHTS ESTRUCTURADO BINARIO `tfs=` (SOPORTA LAS 4 MODALIDADES REALES)
  const roundTripFlightDealUrl = buildClientGoogleFlightsTfsUrl({
    origCode,
    destCode,
    startDate,
    endDate,
    tripType: 'roundtrip',
    adults: effAdults,
    childrenAges: effChildren,
    currency: market.currency,
    hl: market.hl,
    gl: market.countryCode
  });
  const oneWayFlightDealUrl = buildClientGoogleFlightsTfsUrl({
    origCode,
    destCode,
    startDate,
    tripType: 'oneway',
    adults: effAdults,
    childrenAges: effChildren,
    currency: market.currency,
    hl: market.hl,
    gl: market.countryCode
  });
  const returnOnlyFlightDealUrl = buildClientGoogleFlightsTfsUrl({
    origCode,
    destCode,
    startDate,
    endDate: retDate,
    tripType: 'return_only',
    adults: effAdults,
    childrenAges: effChildren,
    currency: market.currency,
    hl: market.hl,
    gl: market.countryCode
  });
  const openJawFlightDealUrl = buildClientGoogleFlightsTfsUrl({
    origCode,
    destCode,
    returnFromCode: retFrom,
    startDate,
    endDate: retDate,
    tripType: 'openjaw',
    adults: effAdults,
    childrenAges: effChildren,
    currency: market.currency,
    hl: market.hl,
    gl: market.countryCode
  });
  const exactFlightDealUrl = isReturnOnly
    ? returnOnlyFlightDealUrl
    : isOpenJaw
    ? openJawFlightDealUrl
    : isOneWay
    ? oneWayFlightDealUrl
    : roundTripFlightDealUrl;

  // ENLACES ACTIVOS Y VERIFICADOS EN TRAVELPAYOUTS (MARKER 822667 / TRS 617640)
  const toAviaDdMm = (iso) => `${String(iso || '').slice(8, 10)}${String(iso || '').slice(5, 7)}`;
  const aviaPaxSuffix = `${effAdults}${effChildren.length > 0 ? effChildren.length : ''}`;
  const aviasalesTargetUrl = isReturnOnly
    ? `https://www.aviasales.es/search/${destCode}${toAviaDdMm(retDate)}${origCode}${aviaPaxSuffix}?currency=mxn`
    : isOpenJaw
    ? `https://www.aviasales.es/search/${origCode}${toAviaDdMm(startDate)}${destCode}${toAviaDdMm(retDate)}${origCode}${aviaPaxSuffix}?currency=mxn`
    : isOneWay
    ? `https://www.aviasales.es/search/${origCode}${toAviaDdMm(startDate)}${destCode}${aviaPaxSuffix}?currency=mxn`
    : `https://www.aviasales.es/search/${origCode}${toAviaDdMm(startDate)}${destCode}${toAviaDdMm(retDate)}${aviaPaxSuffix}?currency=mxn`;
  const aviasalesFlightsUrl = buildTpRedirectUrl(4114, aviasalesTargetUrl, aff);

  const kiwiTargetUrl = isReturnOnly
    ? `https://www.kiwi.com/es/search/results/${destCode}/${origCode}/${retDate}/no-return?adults=${effAdults}&children=${effChildren.length}&currency=mxn`
    : isOneWay || isOpenJaw
    ? `https://www.kiwi.com/es/search/results/${origCode}/${destCode}/${startDate}/no-return?adults=${effAdults}&children=${effChildren.length}&currency=mxn`
    : `https://www.kiwi.com/es/search/results/${origCode}/${destCode}/${startDate}/${retDate}?adults=${effAdults}&children=${effChildren.length}&currency=mxn`;
  const kiwiFlightsUrl = buildTpRedirectUrl(3414, kiwiTargetUrl, aff);

  const hotellookTargetUrl = `https://search.hotellook.com/hotels?=1&destination=${encodeURIComponent(
    cleanHotelSearchText
  )}&checkIn=${startDate}&checkOut=${retDate}&adults=${effAdults}&language=es&currency=mxn`;
  const hotellookUrl = buildTpRedirectUrl(4115, hotellookTargetUrl, aff);

  return {
    market,
    originMeta,
    tripType: isReturnOnly ? 'return_only' : isOpenJaw ? 'openjaw' : isOneWay ? 'oneway' : 'roundtrip',
    returnFromCode: retFrom,
    isAdultsOnlyHotel,
    aviasalesFlightsUrl,
    kiwiFlightsUrl,
    hotellookUrl,
    expediaPackageUrl,
    expediaAllPackagesUrl,
    expediaCbxTijPackageUrl,
    expediaDirectHotelPackageUrl,
    tripPackageUrl,
    despegarPackageUrl,
    expediaFlightsUrl,
    expediaRoundTripFlightsUrl,
    expediaOneWayFlightsUrl,
    expediaReturnOnlyFlightsUrl,
    expediaOpenJawFlightsUrl,
    tripFlightsUrl,
    tripRoundTripFlightsUrl,
    tripOneWayFlightsUrl,
    tripReturnOnlyFlightsUrl,
    tripOpenJawFlightsUrl,
    despegarFlightsUrl,
    despegarRoundTripFlightsUrl,
    despegarOneWayFlightsUrl,
    despegarReturnOnlyFlightsUrl,
    despegarOpenJawFlightsUrl,
    kayakPackageUrl: kayakFlightsUrl,
    kayakFlightsUrl,
    kayakRoundTripFlightsUrl,
    kayakOneWayFlightsUrl,
    kayakReturnOnlyFlightsUrl,
    kayakOpenJawFlightsUrl,
    kayakFlexibleUrl,
    kayakHotelsUrl,
    skyscannerFlightsUrl,
    skyscannerRoundTripFlightsUrl,
    skyscannerOneWayFlightsUrl,
    skyscannerReturnOnlyFlightsUrl,
    skyscannerOpenJawFlightsUrl,
    skyscannerHotelsUrl,
    skyscannerMonthUrl,
    bookingExactHotelUrl,
    bookingSearchHotelUrl,
    bookingHotelUrl,
    bookingFlightsUrl,
    bookingRoundTripFlightsUrl,
    bookingOneWayFlightsUrl,
    bookingReturnOnlyFlightsUrl,
    bookingOpenJawFlightsUrl,
    expediaStandaloneHotelUrl,
    hotelesComUrl,
    momondoFlightsUrl,
    momondoRoundTripFlightsUrl,
    momondoOneWayFlightsUrl,
    momondoReturnOnlyFlightsUrl,
    momondoOpenJawFlightsUrl,
    exactExpediaHotelUrl: hotelesComUrl,
    exactHotelPricesUrl,
    exactFlightDealUrl,
    roundTripFlightDealUrl,
    oneWayFlightDealUrl,
    returnOnlyFlightDealUrl,
    openJawFlightDealUrl
  };
}

function getSlotNightsForDest(dest, slot) {
  const isJap = Boolean(dest?.minNights && dest.minNights >= 10);
  if (isJap) return slot === 'long' ? 14 : 10;
  const isNorthEur = Boolean(dest?.category === 'northern_europe_flights' || dest?.flightOnlyFocus);
  if (isNorthEur) return slot === 'long' ? 10 : 8;
  const isEur = Boolean(dest?.category === 'europe_guru' || (dest?.minNights && dest.minNights >= 7));
  if (isEur) return slot === 'long' ? 10 : 7;
  return slot === 'long' ? 7 : 4;
}

function getCardSlot(destId) {
  return state.cardSelectedSlot[destId] || state.focusSlot;
}

function getAvailableResortsForDeal(deal) {
  const all = Array.isArray(deal?.hotels?.allHotels) ? deal.hotels.allHotels : [];
  if (all.length > 0) return all;
  const sel = deal?.hotels?.selectedHotel || deal?.packages?.d4?.hotel;
  return sel ? [sel] : [];
}

function getSelectedHotelForDeal(deal) {
  const d = deal?.destination;
  const list = getAvailableResortsForDeal(deal);
  if (!list.length) return deal?.hotels?.selectedHotel || deal?.packages?.d4?.hotel || null;
  if (!d?.allInclusive) {
    return deal?.hotels?.selectedHotel || list[0];
  }
  const idx = state.cardSelectedHotelIdx[d.id];
  if (typeof idx === 'number' && list[idx]) {
    return list[idx];
  }
  return deal?.hotels?.selectedHotel || list[0];
}

function getPackageBySlot(deal, slot) {
  if (deal?.packages) {
    return slot === 'long' ? deal.packages.d7 : deal.packages.d4;
  }
  return null;
}

function updateNorthEuropePersistentTabBadge() {
  const badge = document.getElementById('northEurTabLiveBadge');
  const mobSub = document.getElementById('mobNorthEurSub');
  const neList = (state.dealsByMode.northern_europe_flights || []).filter(x => x.packages?.d4?.pricing?.flightTotalMxn);
  if (neList.length === 0) {
    if (badge) badge.textContent = '· 8 y 10d';
    if (mobSub) mobSub.textContent = '8 y 10d';
    return;
  }
  neList.sort((a, b) => a.packages.d4.pricing.flightTotalMxn - b.packages.d4.pricing.flightTotalMxn);
  const bestFl = neList[0].packages.d4.pricing.flightTotalMxn;
  const pax = Math.max(1, state.adults + state.childrenAges.filter(a => a >= 2).length);
  const perPax = Math.round(bestFl / pax);
  if (badge) badge.textContent = `· desde ${fmtMxn(perPax)} p/p`;
  if (mobSub) {
    mobSub.textContent = '$' + (perPax / 1000).toFixed(1) + 'k p/p';
  }
}

function updateJapanPersistentTabBadge() {
  const badge = document.getElementById('japanTabLiveBadge');
  const mobSub = document.getElementById('mobJapanLiveSub');
  const japList = (state.dealsByMode.japan_couple || []).filter(x => x.packages?.d4?.pricing);
  if (japList.length === 0) {
    if (badge) badge.textContent = '· 10+ Días';
    if (mobSub) mobSub.textContent = '10+ Días';
    return;
  }
  japList.sort((a, b) => a.packages.d4.pricing.estimatedBundlePackageMxn - b.packages.d4.pricing.estimatedBundlePackageMxn);
  const best = japList[0].packages.d4;
  const priceStr = fmtMxn(best.pricing.estimatedBundlePackageMxn);
  const dateStr = formatShortRange(best.startDate, best.endDate);
  if (badge) badge.textContent = `· ${priceStr}`;
  if (mobSub) {
    const shortK = '$' + (best.pricing.estimatedBundlePackageMxn / 1000).toFixed(1) + 'k';
    mobSub.textContent = `${shortK} · ${dateStr.split('–')[0].trim()}`;
  }
}

function findCachedRoundTripFareByIata(iataCode, slotKey = 'd4', targetSeatedPax = 2) {
  const target = String(iataCode || '').toUpperCase();
  if (!target) return null;
  for (const modeKey of Object.keys(state.dealsByMode)) {
    const found = (state.dealsByMode[modeKey] || []).find((x) => x.destination?.code === target);
    const p = found?.packages?.[slotKey] || found?.packages?.d4;
    const baseFl = p?._origFlightTotalMxn || p?.pricing?.flightTotalMxn;
    const basePax = p?._origBaseSeatedPax || (found?.destination?.coupleOnly ? 2 : 2);
    if (baseFl && baseFl > 0) {
      return Math.round(baseFl * (targetSeatedPax / Math.max(1, basePax)));
    }
  }
  return null;
}

function updateTopDaysButtonsLabels() {
  const fhControls = document.getElementById('flightHotelControlsWrap');
  const crControls = document.getElementById('cruiseSearchControlsWrap');
  const btnScan = document.getElementById('btnScanNow');
  const tripSwitch = document.getElementById('soloVueloTripSwitch');
  const openJawWrap = document.getElementById('openJawReturnCityWrap');
  const selRet = document.getElementById('selReturnFromCity');
  const btnProdPkg = document.getElementById('btnPrimaryModePackages');
  const btnProdFl = document.getElementById('btnPrimaryModeFlights');

  const isFlightBarActive = Boolean(state.onlyFlightsView || state.mode === 'northern_europe_flights');
  if (btnProdPkg && btnProdFl) {
    btnProdPkg.classList.toggle('active', !isFlightBarActive);
    btnProdFl.classList.toggle('active', isFlightBarActive);
  }

  // Sincronizar cajón plegable de presupuesto y sub-filtros
  const extraDrawer = document.getElementById('extraFiltersDrawer');
  const btnExtraFilters = document.getElementById('btnToggleExtraFilters');
  const lblExtraFilters = document.getElementById('extraFiltersBtnLabel');
  const activeFilterCount = (state.maxBudgetMxn > 0 ? 1 : 0) + (state.filter !== 'ALL' ? 1 : 0);
  if (extraDrawer) {
    extraDrawer.style.display = state.extraFiltersOpen ? 'block' : 'none';
  }
  if (btnExtraFilters) {
    btnExtraFilters.classList.toggle('has-active-filter', Boolean(state.extraFiltersOpen || activeFilterCount > 0));
  }
  if (lblExtraFilters) {
    lblExtraFilters.textContent =
      activeFilterCount > 0
        ? `Filtros (${activeFilterCount})`
        : state.extraFiltersOpen
        ? 'Ocultar filtros'
        : 'Presupuesto y filtros';
  }

  if (state.mode === 'saved_trips') {
    if (fhControls) fhControls.style.display = 'none';
    if (crControls) crControls.style.display = 'none';
    if (tripSwitch) tripSwitch.style.display = 'none';
    return;
  }
  if (state.mode === 'cruises_u1000') {
    if (fhControls) fhControls.style.display = 'none';
    if (crControls) crControls.style.display = 'block';
    if (tripSwitch) tripSwitch.style.display = 'none';
    return;
  }
  if (fhControls) fhControls.style.display = '';
  if (crControls) crControls.style.display = 'none';

  const bShort = document.getElementById('btnFocus4d');
  const bLong = document.getElementById('btnFocus7d');
  if (state.mode === 'japan_couple') {
    bShort.textContent = '10 Días';
    bLong.textContent = '14 Días';
  } else if (state.mode === 'northern_europe_flights') {
    bShort.textContent = '8 Días';
    bLong.textContent = '10 Días';
  } else if (state.mode === 'europe_guru') {
    bShort.textContent = '7 Días';
    bLong.textContent = '10 Días';
  } else {
    bShort.textContent = '4 Días';
    bLong.textContent = '7 Días';
  }
  if (btnScan) {
    btnScan.textContent = isFlightBarActive ? '🔍 Buscar vuelos' : '🔍 Actualizar';
  }

  const curTrip = state.flightTripType || 'roundtrip';
  const isSingleLegBar = Boolean(isFlightBarActive && (curTrip === 'oneway' || curTrip === 'return_only'));
  const daysWrap = document.getElementById('topDaysToggleWrap');
  if (daysWrap) {
    daysWrap.style.display = isSingleLegBar ? 'none' : '';
  }

  if (tripSwitch) {
    tripSwitch.style.display = isFlightBarActive ? 'flex' : 'none';
    document.getElementById('btnBarRoundTrip')?.classList.toggle('active', curTrip === 'roundtrip');
    document.getElementById('btnBarOneWay')?.classList.toggle('active', curTrip === 'oneway');
    document.getElementById('btnBarReturnOnly')?.classList.toggle('active', curTrip === 'return_only');
    document.getElementById('btnBarOpenJaw')?.classList.toggle('active', curTrip === 'openjaw');
  }
  if (openJawWrap) {
    openJawWrap.style.display = isFlightBarActive && curTrip === 'openjaw' ? 'inline-flex' : 'none';
  }
  if (selRet && selRet.value !== state.returnFromAirport) {
    selRet.value = state.returnFromAirport || 'AUTO';
  }

  bShort.classList.toggle('active', state.focusSlot === 'short');
  bLong.classList.toggle('active', state.focusSlot === 'long');
}

function syncNavigationTabsUI() {
  const pairs = [
    ['usa_4n', 'btnModeUsa', 'mobTabUsa'],
    ['mexico_ai', 'btnModeMexAi', 'mobTabMex'],
    ['europe_guru', 'btnModeEur', 'mobTabEur'],
    ['northern_europe_flights', 'btnModeNorthEur', 'mobTabNorthEur'],
    ['japan_couple', 'btnModeJapan', 'mobTabJap'],
    ['cruises_u1000', 'btnModeCruises', 'mobTabCruises'],
    ['saved_trips', 'btnModeSaved', 'mobTabSaved']
  ];
  for (const [m, dId, mId] of pairs) {
    document.getElementById(dId)?.classList.toggle('active', state.mode === m);
    document.getElementById(mId)?.classList.toggle('active', state.mode === m);
  }
  updateSavedTripsBadges();
}

function getSelectedAnchorDateOrNull() {
  if (state.dateSelection === 'AUTO') return null;
  const dt = new Date(`${state.dateSelection}-10T12:00:00`);
  const diffTue = (2 - dt.getDay() + 7) % 7;
  dt.setDate(dt.getDate() + diffTue);
  const minIso = addDays(new Date().toISOString().slice(0, 10), 3);
  let s = dt.toISOString().slice(0, 10);
  if (s < minIso) s = minIso;
  return s;
}

function buildMonthsList() {
  const now = new Date();
  const list = [];
  for (let i = 0; i < 12; i++) {
    const dt = new Date(now.getFullYear(), now.getMonth() + i, 15);
    const ymFixed = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
    list.push({ ym: ymFixed, label: `🗓️ ${MONTH_NAMES[dt.getMonth()]} ${dt.getFullYear()}`, offset: i });
  }
  return list;
}

function updateFamilyButtonLabel() {
  const c = state.childrenAges.length;
  const baseTxt = `${state.adults} Adulto${state.adults > 1 ? 's' : ''}${c > 0 ? `, ${c} Niño${c > 1 ? 's' : ''}` : ''}`;
  const lbl = document.getElementById('familyBtnLabel');
  if (lbl) lbl.textContent = baseTxt;
  const inlineLbl = document.getElementById('inlinePaxSummaryTxt');
  if (inlineLbl) {
    inlineLbl.textContent = `👥 ${baseTxt} · Cambiar`;
  }
}

function renderRecommendationPills() {
  const bar = document.querySelector('.reco-bar');
  if (!bar) return;
  const bmCount = state.bookmarkedIds.length;
  const bmLabel = `⭐ Guardados${bmCount > 0 ? ` (${bmCount})` : ''}`;
  let pills;
  if (state.mode === 'saved_trips') {
    const savedPkgCount = state.destinations.filter(d => state.bookmarkedIds.includes(d.id)).length;
    const savedCruiseCount = (state.cruisesCatalog || []).filter(c => state.bookmarkedIds.includes(c.id)).length;
    pills = [
      ['ALL', `⭐ Todos mis guardados (${bmCount})`],
      ['SAVED_PACKAGES', `✈️🏨 Paquetes y Vuelos (${savedPkgCount})`],
      ['SAVED_CRUISES', `🚢 Cruceros (${savedCruiseCount})`]
    ];
  } else if (state.mode === 'northern_europe_flights') {
    pills = [
      ['ALL', '❄️ Islandia, Escocia y Noruega'],
      ['Islandia', '🇮🇸 Islandia'],
      ['Escocia', '🏴󠁧󠁢󠁳󠁣󠁴󠁿 Escocia'],
      ['Noruega', '🇳🇴 Noruega'],
      ['CHEAPEST', '💰 Más Baratos'],
      ['BOOKMARKS', bmLabel]
    ];
  } else if (state.mode === 'cruises_u1000') {
    pills = [
      ['ALL', '⭐ Destacados'],
      ['Alaska', '🏔️ Alaska'],
      ['Mar Báltico', '🏰 Mar Báltico'],
      ['Mediterráneo', '🌊 Mediterráneo'],
      ['Islandia', '🌋 Islandia'],
      ['OTHER_WORLD', '🌎 Caribe / Pacífico / Asia'],
      ['WORLD_ALL', '🚢 Todos (<$1k USD)'],
      ['BOOKMARKS', bmLabel]
    ];
  } else if (state.mode === 'japan_couple') {
    pills = [
      ['ALL', '🇯🇵 Mín. 10 Días · Pareja 2 Adultos'],
      ['BOOKMARKS', bmLabel]
    ];
  } else if (state.mode === 'mexico_ai') {
    pills = [
      ['ALL', '🏖️🇲🇽 Cancún, Cabos, Vallarta y Veracruz'],
      ['Caribe Todo Incluido', '🏖️ Cancún'],
      ['Pacífico Todo Incluido', '🌵 Los Cabos y Vallarta'],
      ['Golfo y Cultura', '☕ Veracruz y Boca del Río'],
      ['BOOKMARKS', bmLabel]
    ];
  } else if (state.mode === 'usa_4n') {
    const origShort = getOriginMetaClient(state.origin).city.split(',')[0].trim();
    pills = [
      ['ALL', 'Todos los destinos'],
      ['DIRECT', state.origin === 'BJX' ? '✈️ Directos desde León' : `✈️ Rutas rápidas desde ${origShort}`],
      ['Canadá', '🇨🇦 Vancouver'],
      ['CHEAPEST', '💰 Más Económicos'],
      ['California', '🌴 California / San Diego'],
      ['Texas', '🤠 Texas'],
      ['Chicago y Este', '🏙️ Chicago / Atlanta'],
      ['Florida y Sur', '🎢 Orlando / Miami'],
      ['BOOKMARKS', bmLabel]
    ];
  } else {
    pills = [
      ['ALL', '🇪🇺 Todos (7 y 10 Días)'],
      ['CHEAPEST', '💰 Más Económicos'],
      ['España y Portugal', '🇪🇸 España y Portugal'],
      ['Europa Clásica', '🗼 París, Roma y Londres'],
      ['Europa Central', '🏰 Praga y Ámsterdam'],
      ['BOOKMARKS', bmLabel]
    ];
  }

  bar.innerHTML = pills
    .map(
      ([key, label]) =>
        `<button class="reco-pill ${state.filter === key ? 'active' : ''}" data-filter="${key}">${label}</button>`
    )
    .join('');

  bar.querySelectorAll('.reco-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.filter = btn.dataset.filter;
      renderRecommendationPills();
      renderPage();
    });
  });
}

function getActiveDealPrice(deal, slot = state.focusSlot) {
  const pkg = getPackageBySlot(deal, slot);
  const d = deal?.destination;
  const fMode = getEffectiveFlightTripType(d);
  if (fMode === 'oneway') {
    return pkg?.pricing?.oneWayFlightTotalMxn || pkg?.pricing?.flightTotalMxn || null;
  }
  if (fMode === 'return_only') {
    return pkg?.pricing?.returnOnlyFlightTotalMxn || pkg?.pricing?.oneWayFlightTotalMxn || pkg?.pricing?.flightTotalMxn || null;
  }
  if (fMode === 'openjaw') {
    return pkg?.pricing?.openJawFlightTotalMxn || pkg?.pricing?.flightTotalMxn || null;
  }
  if (isDestFlightOnlyView(d)) {
    return pkg?.pricing?.flightTotalMxn || null;
  }
  return pkg?.pricing?.estimatedBundlePackageMxn || null;
}

function renderPriceDynamicDisclaimerHtml() {
  return `
    <div class="price-dynamic-disclaimer" role="note">
      <span style="font-size:0.95rem; line-height:1.1;">⚠️</span>
      <span><strong>Aviso:</strong> ${PRICE_CHANGE_DISCLAIMER_TEXT}</span>
    </div>
  `;
}

function notifyDynamicPriceOnClick() {
  showToast(`⚠️ ${PRICE_CHANGE_DISCLAIMER_TEXT}`);
}

function computePromoIdSeed(promoId = '') {
  const s = String(promoId || 'nomad');
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h) % 1000;
}

function getPromoEstimatedExpiryInfo(promoId, savingsPct = 0, nowMs = Date.now()) {
  const SIX_HOURS_MS = 6 * 60 * 60 * 1000;
  let anchorMs = Math.floor(nowMs / SIX_HOURS_MS) * SIX_HOURS_MS;
  const rawLast = state.hourlyStatus?.lastScanAt ? Date.parse(state.hourlyStatus.lastScanAt) : NaN;
  if (!Number.isNaN(rawLast) && rawLast <= nowMs && nowMs - rawLast < SIX_HOURS_MS) {
    anchorMs = rawLast;
  }

  const seed = computePromoIdSeed(promoId);
  const pct = Math.max(0, Number(savingsPct) || 0);
  const spanMinutes =
    pct >= 30
      ? 92 + (seed % 78) // 1h 32m – 2h 50m para super gangas (-30% o más)
      : pct >= 15
      ? 145 + (seed % 105) // 2h 25m – 4h 10m para buenas ofertas (-15% a -29%)
      : 215 + (seed % 125); // 3h 35m – 5h 40m para tarifas regulares dentro del ciclo de 6h
  const spanMs = spanMinutes * 60 * 1000;

  let expiryTs = anchorMs + spanMs;
  while (expiryTs <= nowMs + 45000) {
    expiryTs += spanMs;
  }
  return { expiryTs, spanMs, pct };
}

function formatPromoRemainingHms(msRemaining) {
  const totalSec = Math.max(0, Math.floor(msRemaining / 1000));
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  return `${String(hrs).padStart(2, '0')}h ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
}

function getPromoUrgencyMeta(msRemaining, savingsPct = 0, compact = false) {
  if (msRemaining <= 60 * 60 * 1000) {
    return {
      cls: 'is-urgent',
      label: compact ? '🔥 Termina est. en:' : '🔥 Último tiempo est. de promo:'
    };
  }
  if (msRemaining <= 150 * 60 * 1000 || Number(savingsPct) >= 25) {
    return {
      cls: 'is-soon',
      label: compact ? '⏳ Tiempo est.:' : '⏳ Tiempo est. de esta promo:'
    };
  }
  return {
    cls: 'is-steady',
    label: compact ? '⏳ Tiempo est.:' : '⏳ Tiempo est. de esta tarifa:'
  };
}

function renderPromoCountdownHtml(promoId, savingsPct = 0, { compact = false } = {}) {
  const nowMs = Date.now();
  const { expiryTs, spanMs, pct } = getPromoEstimatedExpiryInfo(promoId, savingsPct, nowMs);
  const remMs = Math.max(0, expiryTs - nowMs);
  const urg = getPromoUrgencyMeta(remMs, pct, compact);
  return `
    <div class="promo-countdown-strip ${urg.cls} ${compact ? 'is-compact' : ''}" data-cd-promo-id="${String(promoId || '').replace(/"/g, '&quot;')}" data-cd-pct="${pct}" data-cd-compact="${compact ? '1' : '0'}" title="Tiempo estimado que le queda a esta tarifa promocional antes de cambiar">
      <span class="promo-cd-left">
        <span class="promo-cd-dot"></span>
        <span class="promo-cd-label">${urg.label}</span>
      </span>
      <span class="promo-cd-timer js-promo-countdown" data-expiry-ts="${expiryTs}" data-span-ms="${spanMs}">${formatPromoRemainingHms(remMs)}</span>
    </div>
  `;
}

let promoCountdownIntervalId = null;
function tickAllPromoCountdowns() {
  const nowMs = Date.now();
  document.querySelectorAll('.js-promo-countdown').forEach((timerEl) => {
    let expiryTs = Number(timerEl.dataset.expiryTs) || 0;
    const spanMs = Math.max(30 * 60 * 1000, Number(timerEl.dataset.spanMs) || 120 * 60 * 1000);
    if (expiryTs <= nowMs + 1000) {
      while (expiryTs <= nowMs + 1000) {
        expiryTs += spanMs;
      }
      timerEl.dataset.expiryTs = String(expiryTs);
    }
    const remMs = Math.max(0, expiryTs - nowMs);
    timerEl.textContent = formatPromoRemainingHms(remMs);

    const strip = timerEl.closest('.promo-countdown-strip');
    if (strip) {
      const pct = Number(strip.dataset.cdPct) || 0;
      const isCompact = strip.dataset.cdCompact === '1';
      const urg = getPromoUrgencyMeta(remMs, pct, isCompact);
      strip.classList.remove('is-urgent', 'is-soon', 'is-steady');
      strip.classList.add(urg.cls);
      const lbl = strip.querySelector('.promo-cd-label');
      if (lbl && lbl.textContent !== urg.label) {
        lbl.textContent = urg.label;
      }
    }
  });
}

function startPromoCountdownTicker() {
  if (promoCountdownIntervalId) clearInterval(promoCountdownIntervalId);
  tickAllPromoCountdowns();
  promoCountdownIntervalId = setInterval(tickAllPromoCountdowns, 1000);
}

const MONTH_SEASONALITY_INDEX = {
  usa_4n: { 1: 1.0, 2: 1.12, 3: 1.36, 4: 1.24, 5: 1.08, 6: 1.22, 7: 1.34, 8: 1.22, 9: 0.96, 10: 1.06, 11: 1.14, 12: 1.40 },
  mexico_ai: { 1: 1.06, 2: 1.14, 3: 1.32, 4: 1.24, 5: 1.0, 6: 1.15, 7: 1.35, 8: 1.22, 9: 0.92, 10: 0.96, 11: 1.12, 12: 1.44 },
  europe_guru: { 1: 0.94, 2: 0.96, 3: 1.08, 4: 1.18, 5: 1.24, 6: 1.36, 7: 1.44, 8: 1.42, 9: 1.22, 10: 1.08, 11: 0.96, 12: 1.18 },
  northern_europe_flights: { 1: 0.94, 2: 0.97, 3: 1.06, 4: 1.14, 5: 1.22, 6: 1.36, 7: 1.45, 8: 1.42, 9: 1.18, 10: 1.05, 11: 0.95, 12: 1.16 },
  japan_couple: { 1: 0.95, 2: 0.98, 3: 1.36, 4: 1.42, 5: 1.18, 6: 1.02, 7: 1.16, 8: 1.18, 9: 1.04, 10: 1.22, 11: 1.30, 12: 1.24 }
};

function getSeasonalMultiplierBetweenDates(category, origDateIso, targetDateIso) {
  if (!origDateIso || !targetDateIso || origDateIso.slice(0, 7) === targetDateIso.slice(0, 7)) {
    return 1;
  }
  const tbl = MONTH_SEASONALITY_INDEX[category] || MONTH_SEASONALITY_INDEX.usa_4n;
  const mOrig = Number(origDateIso.slice(5, 7)) || 1;
  const mTarg = Number(targetDateIso.slice(5, 7)) || 1;
  const baseIdx = tbl[mOrig] || 1.0;
  const targIdx = tbl[mTarg] || 1.0;
  return Math.max(0.76, Math.min(1.58, targIdx / baseIdx));
}

/**
 * Escala dinámicamente el precio 100% VERÍDICO (Vuelo Real Ida y vuelta o Solo ida + Hotel Real con desglose de tarifa en página + impuestos)
 * respetando mes seleccionado (cotizaciones mensuales reales o estacionalidad) y ocupación familiar (2 adultos + niños).
 */
function ensureClientLinksOnDeal(deal) {
  const d = deal.destination;
  const anchor = getSelectedAnchorDateOrNull();
  const activeHotel = getSelectedHotelForDeal(deal);
  const isIntercontinental = d.category === 'europe_guru' || d.category === 'northern_europe_flights' || d.category === 'japan_couple';

  const cachedAdults = Number(deal?.query?.adults) || 2;
  const cachedKids = Array.isArray(deal?.query?.childrenAges) ? deal.query.childrenAges : [];
  const baseSeatedPax = d.coupleOnly
    ? 2
    : Math.max(1, cachedAdults + cachedKids.filter(a => Number(a) >= 2).length);

  const effAdults = Math.max(1, Number(state.adults) || 2);
  const effKids = activeHotel?.adultsOnly ? [] : state.childrenAges;
  const targetSeatedPax = Math.max(1, effAdults + effKids.filter(a => Number(a) >= 2).length);
  const effRooms = Math.max(1, Number(state.rooms) || 1);
  const totalPax = effAdults + effKids.length;

  const aiGuestFactor = d.allInclusive
    ? (effAdults + effKids.length * 0.45) / 2
    : 1;

  // En hoteles estándar (no Todo Incluido), cuando van 3 o 4 huéspedes por habitación (ej. 2 adultos + 1 niño),
  // Booking asigna habitación familiar 2 Queen en vez de 1 King sencilla (~9% a 16% superior si no hay tarifa familiar pre-cotizada)
  const guestsPerRoom = totalPax / Math.max(1, effRooms);
  const familyRoomFactor = d.allInclusive
    ? 1
    : guestsPerRoom >= 4
    ? 1.15
    : guestsPerRoom >= 3
    ? 1.08
    : 1;

  for (const [key, slot] of [['d4', 'short'], ['d7', 'long']]) {
    const nights = getSlotNightsForDest(d, slot);
    const pkg = deal.packages?.[key];
    if (pkg) {
      pkg.nights = nights;
      if (!pkg._origCachedStartDate) {
        pkg._origCachedStartDate = pkg.startDate || addDays(new Date().toISOString().slice(0, 10), d.category === 'europe_guru' ? 98 : 30);
      }
      if (!pkg._origFlightObj && pkg.flight) {
        pkg._origFlightObj = { ...pkg.flight };
      }

      const targetYm = anchor ? anchor.slice(0, 7) : null;
      const preMonthly = targetYm && deal.monthlyQuotes ? deal.monthlyQuotes[targetYm] : null;
      const preSlot = preMonthly ? preMonthly[slot] : null;

      const sDate = preMonthly?.startDate || anchor || pkg._origCachedStartDate;
      const eDate = addDays(sDate, nights);
      pkg.startDate = sDate;
      pkg.endDate = eDate;

      const hObj = activeHotel || pkg.hotel || deal.hotels?.selectedHotel || {};

      if (pkg.pricing) {
        if (!pkg._origFlightTotalMxn) {
          pkg._origFlightTotalMxn = pkg.pricing.flightTotalMxn;
          pkg._origBaseSeatedPax = baseSeatedPax;
          pkg._origHotelTotalMxn = pkg.pricing.hotelTotalMxn || hObj.totalStayMxn || 0;
          pkg._origHotelRoomBaseMxn = pkg.pricing.hotelRoomBaseMxn || hObj.roomBaseMxn || 0;
          pkg._origHotelTaxesMxn = pkg.pricing.hotelTaxesMxn || hObj.taxesMxn || 0;
          pkg._origHotelNightlyMxn = hObj.nightlyMxn || Math.round((pkg.pricing.hotelTotalMxn || 0) / Math.max(1, nights));
        }
        if (pkg.oneWayFlight?.totalFamilyMxn && !pkg._origOneWayTotalMxn) {
          pkg._origOneWayTotalMxn = pkg.oneWayFlight.totalFamilyMxn;
          pkg._origOneWayBasePax = pkg.oneWayFlight.baseSeatedPax || baseSeatedPax;
        }

        const curOriginCode = String(state.origin || 'BJX').toUpperCase();
        const cachedDealOrigin = String(deal?.query?.origin || pkg._origFlightObj?.originCode || 'BJX').toUpperCase();
        const originHubScale =
          curOriginCode === cachedDealOrigin
            ? 1.0
            : getOriginHubFlightScale(curOriginCode, d) / Math.max(0.5, getOriginHubFlightScale(cachedDealOrigin, d));

        const liveKey = `${curOriginCode}_${sDate}_${eDate}_${effAdults}_${effKids.join('-')}_${effRooms}_${hObj.name || ''}`;
        const liveOverride = pkg._liveQuotes?.[liveKey] || null;
        const seasonMult = getSeasonalMultiplierBetweenDates(d.category, pkg._origCachedStartDate, sDate);

        // 1) Calcular Vuelo
        let flTotal;
        if (liveOverride?.flight?.totalFamilyMxn) {
          flTotal = liveOverride.flight.totalFamilyMxn;
          pkg.flight = { ...pkg.flight, ...liveOverride.flight };
        } else if (preSlot?.flight2AdMxn) {
          flTotal = Math.round(preSlot.flight2AdMxn * (targetSeatedPax / 2) * originHubScale);
          pkg.flight = {
            ...(pkg._origFlightObj || pkg.flight || {}),
            originCode: curOriginCode,
            originCity: AIRPORT_CITY_NAMES_CLIENT[curOriginCode] || curOriginCode,
            routeCode: `${curOriginCode} → ${d.code}`,
            airline: preSlot.airline || pkg._origFlightObj?.airline || pkg.flight?.airline,
            stops: preSlot.stops || pkg._origFlightObj?.stops || pkg.flight?.stops
          };
        } else {
          if (pkg._origFlightObj) {
            pkg.flight = {
              ...pkg._origFlightObj,
              originCode: curOriginCode,
              originCity: AIRPORT_CITY_NAMES_CLIENT[curOriginCode] || curOriginCode,
              routeCode: `${curOriginCode} → ${d.code}`
            };
          }
          const flightSeasonMult = seasonMult > 1 ? 1 + (seasonMult - 1) * 0.72 : 1 - (1 - seasonMult) * 0.55;
          flTotal = Math.round(
            pkg._origFlightTotalMxn *
              (targetSeatedPax / Math.max(1, pkg._origBaseSeatedPax)) *
              flightSeasonMult *
              originHubScale
          );
        }

        if (Array.isArray(pkg.flightOptions)) {
          const flRatio = flTotal / Math.max(1, pkg._origFlightTotalMxn);
          pkg.flightOptions.forEach((fo) => {
            if (!fo._origTotalMxn) {
              fo._origTotalMxn = fo.totalFamilyMxn;
            }
            fo.originCode = curOriginCode;
            fo.routeCode = `${curOriginCode} → ${d.code}`;
            fo.totalFamilyMxn = Math.round(fo._origTotalMxn * flRatio);
            fo.perPersonMxn = Math.round(fo.totalFamilyMxn / Math.max(1, totalPax));
          });
        }

        const owTotal = pkg._origOneWayTotalMxn
          ? Math.round(
              pkg._origOneWayTotalMxn *
                (targetSeatedPax / Math.max(1, pkg._origOneWayBasePax || baseSeatedPax)) *
                (seasonMult > 1 ? 1 + (seasonMult - 1) * 0.65 : 1) *
                originHubScale
            )
          : Math.round(flTotal * (isIntercontinental ? 0.58 : 0.54));

        const retFromCode = resolveOpenJawReturnCode(d.code, d.id);
        const liveRetOnlyKey = `${curOriginCode}_retonly_${eDate}_${effAdults}_${effKids.join('-')}`;
        const liveOjKey = `${curOriginCode}_openjaw_${sDate}_${eDate}_${retFromCode}_${effAdults}_${effKids.join('-')}`;
        const retOnlyTotal = pkg._liveQuotes?.[liveRetOnlyKey]?.flight?.totalFamilyMxn || owTotal;
        const companionRt = findCachedRoundTripFareByIata(retFromCode, key, targetSeatedPax);
        const openJawTotal = pkg._liveQuotes?.[liveOjKey]?.flight?.totalFamilyMxn
          ? pkg._liveQuotes[liveOjKey].flight.totalFamilyMxn
          : companionRt
          ? Math.round(flTotal * 0.52 + companionRt * 0.52)
          : Math.round(flTotal * 1.05);

        // 2) Calcular Hotel (separando tarifa base visible en Booking.com + impuestos/cargos reales)
        let hotTotal = 0;
        let hotRoomBase = 0;
        let hotTaxes = 0;

        const userPickedCustomResort = typeof state.cardSelectedHotelIdx[d.id] === 'number';
        const basePkgHotel = userPickedCustomResort
          ? (activeHotel || pkg.hotel || deal.hotels?.selectedHotel || {})
          : (pkg._origHotelObj || pkg.hotel || deal.hotels?.selectedHotel || activeHotel || {});
        if (!pkg._origHotelObj && pkg.hotel) {
          pkg._origHotelObj = { ...pkg.hotel };
        }

        let effHotelName = basePkgHotel.name || '';
        let effBookingDirectUrl = basePkgHotel.bookingDirectUrl || '';

        const preHotelChoice =
          !userPickedCustomResort && preSlot
            ? (guestsPerRoom >= 3 && preSlot.hotelFamily3 ? preSlot.hotelFamily3 : preSlot.hotel2Ad)
            : null;

        if (liveOverride?.hotel?.totalStayMxn) {
          hotRoomBase = Math.round(liveOverride.hotel.roomBaseMxn || liveOverride.hotel.totalStayMxn / 1.15);
          hotTaxes = Math.max(0, liveOverride.hotel.totalStayMxn - hotRoomBase);
          hotTotal = liveOverride.hotel.totalStayMxn;
          if (liveOverride.hotel.name) effHotelName = liveOverride.hotel.name;
          if (liveOverride.hotel.bookingDirectUrl) effBookingDirectUrl = liveOverride.hotel.bookingDirectUrl;
        } else if (preHotelChoice?.totalStayMxn) {
          const extraRoomMult = effRooms;
          const extraFamMult = !preSlot.hotelFamily3 && guestsPerRoom >= 3 ? familyRoomFactor : 1;
          hotRoomBase = Math.round(preHotelChoice.roomBaseMxn * extraRoomMult * extraFamMult);
          hotTaxes = Math.round(preHotelChoice.taxesMxn * extraRoomMult * extraFamMult);
          hotTotal = hotRoomBase + hotTaxes;
          if (preHotelChoice.name) effHotelName = preHotelChoice.name;
          if (preHotelChoice.bookingDirectUrl) effBookingDirectUrl = preHotelChoice.bookingDirectUrl;
        } else if (
          !userPickedCustomResort &&
          sDate === pkg._origCachedStartDate &&
          pkg._origHotelRoomBaseMxn > 0
        ) {
          hotRoomBase = Math.round(pkg._origHotelRoomBaseMxn * effRooms * aiGuestFactor * familyRoomFactor);
          hotTaxes = Math.round(pkg._origHotelTaxesMxn * effRooms * aiGuestFactor * familyRoomFactor);
          hotTotal = hotRoomBase + hotTaxes;
        } else {
          const baseNightly = basePkgHotel.nightlyMxn || pkg._origHotelNightlyMxn || 1800;
          hotTotal = Math.round(baseNightly * nights * effRooms * aiGuestFactor * familyRoomFactor * seasonMult);
          const taxRateEst = d.country === 'US' ? 0.165 : d.country === 'MX' ? 0.19 : 0.13;
          hotRoomBase = Math.round(hotTotal / (1 + taxRateEst));
          hotTaxes = Math.max(0, hotTotal - hotRoomBase);
        }

        const veridicalTotal = flTotal + hotTotal;

        pkg.hotel = {
          ...basePkgHotel,
          name: effHotelName,
          bookingDirectUrl: effBookingDirectUrl,
          roomBaseMxn: hotRoomBase,
          taxesMxn: hotTaxes,
          totalStayMxn: hotTotal
        };
        pkg.pricing = {
          ...pkg.pricing,
          flightTotalMxn: flTotal,
          oneWayFlightTotalMxn: owTotal,
          returnOnlyFlightTotalMxn: retOnlyTotal,
          openJawFlightTotalMxn: openJawTotal,
          openJawReturnFromCode: retFromCode,
          hotelRoomBaseMxn: hotRoomBase,
          hotelTaxesMxn: hotTaxes,
          hotelTotalMxn: hotTotal,
          separateTotalMxn: veridicalTotal,
          estimatedBundlePackageMxn: veridicalTotal,
          perPersonPackageMxn: Math.round(veridicalTotal / Math.max(1, totalPax)),
          bundleDiscountMxn: 0
        };
      }

      const finalHot = pkg.hotel || hObj;
      const origInfo = getDealFlightOriginInfo(deal, pkg);
      const effRetFrom = resolveOpenJawReturnCode(d.code, d.id);
      pkg.otaLinks = buildClientOtaLinks({
        origin: origInfo.code,
        destination: d,
        returnFromCode: effRetFrom,
        startDate: sDate,
        endDate: eDate,
        tripType: getEffectiveFlightTripType(d),
        adults: effAdults,
        childrenAges: effKids,
        rooms: effRooms,
        posCountry: state.posCountry,
        hotelName: finalHot.name || '',
        bookingDirectUrl: finalHot.bookingDirectUrl || '',
        expediaHotelId: finalHot.expediaHotelId || '',
        expediaHotelName: finalHot.expediaHotelName || ''
      });
    }
  }
}

function buildFallbackCardForDest(dest) {
  const sDef = addDays(new Date().toISOString().slice(0, 10), dest.category === 'europe_guru' ? 98 : 32);
  const sN = getSlotNightsForDest(dest, 'short');
  const lN = getSlotNightsForDest(dest, 'long');
  const tType = getEffectiveFlightTripType(dest);
  const retFrom = resolveOpenJawReturnCode(dest.code, dest.id);
  return {
    destination: dest,
    packages: {
      d4: {
        nights: sN,
        startDate: sDef,
        endDate: addDays(sDef, sN),
        pricing: null,
        otaLinks: buildClientOtaLinks({ origin: state.origin, destination: dest, returnFromCode: retFrom, startDate: sDef, endDate: addDays(sDef, sN), tripType: tType, adults: state.adults, childrenAges: state.childrenAges, rooms: state.rooms })
      },
      d7: {
        nights: lN,
        startDate: sDef,
        endDate: addDays(sDef, lN),
        pricing: null,
        otaLinks: buildClientOtaLinks({ origin: state.origin, destination: dest, returnFromCode: retFrom, startDate: sDef, endDate: addDays(sDef, lN), tripType: tType, adults: state.adults, childrenAges: state.childrenAges, rooms: state.rooms })
      }
    }
  };
}

function findDealById(destId) {
  const cards = getCardsForCurrentView();
  let deal = cards.find(c => c.destination?.id === destId);
  if (!deal) {
    for (const m of Object.keys(state.dealsByMode)) {
      const found = (state.dealsByMode[m] || []).find(x => x.destination.id === destId);
      if (found) {
        deal = found;
        ensureClientLinksOnDeal(deal);
        break;
      }
    }
  }
  return deal || null;
}

function verifyOriginBeforeLaunch(deal, pkg) {
  const origInfo = getDealFlightOriginInfo(deal, pkg);
  if (!origInfo.matchesSelected) {
    return window.confirm(
      `⚠️ AVISO ANTES DE ABRIR LA OFERTA:\n\nEste vuelo NO sale del aeropuerto seleccionado (${state.origin}).\nAeropuerto de salida de esta promo: ${origInfo.label}.\n\n¿Deseas continuar desde ${origInfo.label}?`
    );
  }
  return true;
}

/**
 * MODAL DE PROMOCIÓN VERÍDICA EXACTA (#promoCheckoutModal):
 * Muestra exactamente el Vuelo Real (Ida y vuelta por default o Solo ida) + Hotel Real con fechas y precios pre-cargados.
 */
function openPromoCheckoutModal(destId, slot) {
  const deal = findDealById(destId);
  if (!deal) return;
  const d = deal.destination;
  const pkg = getPackageBySlot(deal, slot) || getPackageBySlot(deal, 'short');
  if (!pkg) return;

  const modal = document.getElementById('promoCheckoutModal');
  const titleEl = document.getElementById('promoModalTitle');
  const bodyEl = document.getElementById('promoModalBody');

  const h = pkg.hotel || getSelectedHotelForDeal(deal);
  const isFlightOnlyMode = isDestFlightOnlyView(d);
  const fMode = getEffectiveFlightTripType(d);
  const isOw = fMode === 'oneway';
  const isRetOnly = fMode === 'return_only';
  const isOj = fMode === 'openjaw';
  const isSingleLeg = isOw || isRetOnly;
  const retFromCode = resolveOpenJawReturnCode(d.code, d.id);
  const retFromLabel = getCityShortLabelByIata(retFromCode);

  const f = (isOw && pkg.oneWayFlight) ? pkg.oneWayFlight : pkg.flight;
  const p = pkg.pricing;
  const links = pkg.otaLinks || {};
  const origInfo = getDealFlightOriginInfo(deal, pkg);
  const destAirportCode = f?.destCode || d.code;
  const hotelName = h?.name || h?.expediaHotelName || (d.allInclusive ? 'Resort Todo Incluido' : `Hotel en ${d.hotelCityLabel || d.centerLabel || d.city}`);
  const effAdults = Math.max(1, Number(state.adults) || 2);
  const effKids = h?.adultsOnly ? [] : state.childrenAges;
  const totalPax = Math.max(1, effAdults + effKids.length);
  const paxSummary = `${effAdults} Adulto${effAdults > 1 ? 's' : ''}${effKids.length > 0 ? ` + ${effKids.length} Niño${effKids.length > 1 ? 's' : ''}` : ''}`;
  const isLowCostFlight = /\b(Viva|Volaris|Frontier|Spirit|Jetstar)\b/i.test(f?.airline || '');

  const exactFlightLink = isRetOnly
    ? (links.returnOnlyFlightDealUrl || links.exactFlightDealUrl)
    : isOj
    ? (links.openJawFlightDealUrl || links.exactFlightDealUrl)
    : isOw
    ? (links.oneWayFlightDealUrl || links.exactFlightDealUrl)
    : (links.roundTripFlightDealUrl || links.exactFlightDealUrl);
  const exactHotelLink = h?.bookingDirectUrl
    ? links.bookingExactHotelUrl
    : (links.bookingExactHotelUrl || links.expediaStandaloneHotelUrl || links.exactHotelPricesUrl);

  const fullRangeParts = formatShortRange(pkg.startDate, pkg.endDate).split('–');
  const depOnlyTxt = (fullRangeParts[0] || '').trim();
  const retOnlyTxt = (fullRangeParts[1] || fullRangeParts[0] || '').trim();

  const routeBadgeTxt = isRetOnly
    ? `${destAirportCode} → ${origInfo.code}`
    : isOj
    ? `${origInfo.code}→${destAirportCode} · ${retFromCode}→${origInfo.code}`
    : isOw
    ? `${origInfo.code} → ${destAirportCode}`
    : `${origInfo.code} ↔ ${destAirportCode}`;

  titleEl.textContent = isRetOnly
    ? `${d.flag} Regreso desde ${d.city.split(',')[0]} (${destAirportCode} → ${origInfo.code})`
    : isOj
    ? `${d.flag} Ida a ${d.city.split(',')[0]} + Vuelta desde ${retFromLabel.split('(')[0].trim()}`
    : isOw
    ? `${d.flag} ${d.city} · Solo Ida (${depOnlyTxt})`
    : `${d.flag} ${d.city} · ${pkg.nights} Días (${formatShortRange(pkg.startDate, pkg.endDate)})`;

  const originBanner = origInfo.matchesSelected
    ? `<div class="origin-verified-pill">
         <span>✅ ${isRetOnly ? `Regreso a ${origInfo.shortCity} (${routeBadgeTxt})` : `Saliendo de ${origInfo.shortCity} (${routeBadgeTxt})`}</span>
         <span>👥 ${paxSummary}</span>
       </div>`
    : `<div class="origin-warning-banner">
         ⚠️ AVISO IMPORTANTE: Esta ruta opera con <strong>${origInfo.label}</strong> (${routeBadgeTxt}).
       </div>`;

  const modalThermo = computePriceThermometer(deal, pkg, slot);
  const modalBargainHtml = renderBargainCalloutHtml(modalThermo);
  const modalShare = buildDealSharePayload(deal, slot);
  const expStepHtml = renderExperiencesStepHtml(d, false);
  const dynamicDisclaimerHtml = renderPriceDynamicDisclaimerHtml();

  const liveKey = isRetOnly
    ? `${origInfo.code}_retonly_${pkg.endDate}_${effAdults}_${effKids.join('-')}`
    : isOj
    ? `${origInfo.code}_openjaw_${pkg.startDate}_${pkg.endDate}_${retFromCode}_${effAdults}_${effKids.join('-')}`
    : `${origInfo.code}_${pkg.startDate}_${pkg.endDate}_${effAdults}_${effKids.join('-')}_${state.rooms}_${h?.name || ''}`;
  const isVerifyingLiveNow = Boolean(!state.isStaticCloud && !pkg._liveQuotes?.[liveKey]);
  const liveVerifyBadgeHtml = isVerifyingLiveNow
    ? `<div class="live-verifying-pill" id="liveQuoteStatusPill">🔄 Verificando tarifa exacta en este instante para tus fechas y viajeros...</div>`
    : pkg._liveQuotes?.[liveKey]
    ? `<div class="live-verifying-pill" style="background:#dcfce7; border-color:#22c55e; color:#166534;">✅ Tarifa verificada en vivo en este momento</div>`
    : '';

  if (isFlightOnlyMode) {
    const dispFlTotal = isRetOnly
      ? (p?.returnOnlyFlightTotalMxn || p?.oneWayFlightTotalMxn || p?.flightTotalMxn)
      : isOj
      ? (p?.openJawFlightTotalMxn || p?.flightTotalMxn)
      : isOw
      ? (p?.oneWayFlightTotalMxn || p?.flightTotalMxn)
      : p?.flightTotalMxn;
    const flPerPax = dispFlTotal ? Math.round(dispFlTotal / totalPax) : null;

    const modeTitleLine = isRetOnly
      ? `⬅️ Vuelo Solo Vuelta (${destAirportCode} → ${origInfo.code})`
      : isOj
      ? `🔀 Ida (${origInfo.code} → ${destAirportCode}) + Regreso desde otra ciudad (${retFromCode} → ${origInfo.code})`
      : isOw
      ? `➡️ Vuelo Solo Ida (${origInfo.code} → ${destAirportCode})`
      : `🔄 Vuelo Ida y Vuelta (${origInfo.code} ↔ ${destAirportCode})`;

    const modeShortTag = isRetOnly ? 'Solo vuelta' : isOj ? 'Multidestino' : isOw ? 'Solo ida' : 'Ida y vuelta';
    const curCardRetVal = state.cardReturnFrom?.[d.id] || state.returnFromAirport || 'AUTO';

    bodyEl.innerHTML = `
      ${originBanner}
      ${dynamicDisclaimerHtml}
      ${liveVerifyBadgeHtml}

      <div style="display:grid; gap:8px; background:var(--bg-subtle); border:1px solid var(--border); border-radius:14px; padding:10px 12px;">
        <div style="font-size:0.77rem; font-weight:800; color:var(--text-main);">✈️ Modalidad de vuelo:</div>
        <div class="flight-trip-pills-row" role="group" aria-label="Elegir modalidad de vuelo">
          <button type="button" class="trip-type-pill ${fMode === 'roundtrip' ? 'active' : ''} js-modal-triptype" data-trip-type="roundtrip">🔄 Ida y vuelta</button>
          <button type="button" class="trip-type-pill ${fMode === 'oneway' ? 'active' : ''} js-modal-triptype" data-trip-type="oneway">➡️ Solo ida</button>
          <button type="button" class="trip-type-pill ${fMode === 'return_only' ? 'active' : ''} js-modal-triptype" data-trip-type="return_only">⬅️ Solo vuelta</button>
          <button type="button" class="trip-type-pill ${fMode === 'openjaw' ? 'active' : ''} js-modal-triptype" data-trip-type="openjaw">🔀 Vuelta desde otra ciudad</button>
        </div>
        ${
          isOj
            ? `<div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap; padding-top:4px; border-top:1px dashed var(--border-strong);">
                 <label for="modalSelReturnFromCity" style="font-size:0.76rem; font-weight:800; color:var(--teal-dark);">🔙 Ciudad de regreso:</label>
                 <select id="modalSelReturnFromCity" class="clean-select" style="flex:1; min-height:36px; font-size:0.8rem; padding:6px 10px;">
                   ${buildReturnCitySelectOptionsHtml(curCardRetVal, destAirportCode)}
                 </select>
               </div>`
            : ''
        }
      </div>

      ${modalBargainHtml}
      ${renderPromoCountdownHtml(`${d.id}_${slot}`, modalThermo?.diffPct || 0)}

      <div style="background:#f4faf8; border:1.5px solid var(--teal); border-radius:16px; padding:15px;">
        <div style="display:flex; justify-content:space-between; align-items:baseline; flex-wrap:wrap; gap:8px;">
          <div>
            <div style="font-size:0.72rem; font-weight:800; color:var(--teal); text-transform:uppercase; letter-spacing:0.03em;">
              ${modeTitleLine}
            </div>
            <div style="font-size:1.52rem; font-weight:800; color:var(--text-main); margin-top:2px;">
              ${dispFlTotal ? `${fmtMxn(dispFlTotal)} MXN` : 'Ver tarifa aérea'}
            </div>
          </div>
          ${flPerPax ? `<div style="font-size:0.82rem; font-weight:700; color:var(--teal-dark); background:#ffffff; padding:4px 10px; border-radius:999px; border:1px solid rgba(14,116,112,0.2);">${fmtMxn(flPerPax)} MXN p/p</div>` : ''}
        </div>

        <div style="margin-top:8px; font-size:0.82rem; color:var(--text-secondary); line-height:1.38;">
          ${
            isRetOnly
              ? `⬅️ <strong>Solo regreso:</strong> Sale de <strong>${d.city.split(',')[0]} (${destAirportCode})</strong> hacia <strong>${origInfo.label}</strong> el <strong>${retOnlyTxt}</strong>`
              : isOj
              ? `🛫 <strong>Tramo 1 (Ida):</strong> ${origInfo.code} → ${destAirportCode} (${depOnlyTxt})<br/>🛬 <strong>Tramo 2 (Regreso):</strong> ${retFromLabel} → ${origInfo.code} (${retOnlyTxt})`
              : isOw
              ? `➡️ <strong>Solo ida:</strong> ${origInfo.code} → ${destAirportCode} · Salida: <strong>${depOnlyTxt}</strong> (sin vuelo de regreso)`
              : `✈️ <strong>${f?.airline || d.airlinesHint || 'Aerolínea'}</strong> · ${f?.stops || 'Vuelo redondo'} · Fechas: <strong>${formatShortRange(pkg.startDate, pkg.endDate)} (${pkg.nights} días)</strong>`
          }
        </div>

        ${renderPriceThermometerHtml(modalThermo, true)}

        <div style="display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:8px; margin-top:12px;">
          <a class="btn btn-gold" href="${links.kiwiFlightsUrl || exactFlightLink}" target="_blank" rel="noopener" style="grid-column:1 / -1; min-height:46px; font-size:0.87rem; white-space:normal; text-align:center;">
            🟢 Ver Vuelo Exacto en Kiwi.com · ${modeShortTag} ${dispFlTotal ? `(${fmtMxn(dispFlTotal)})` : ''} →
          </a>
          <a class="btn btn-green" href="${links.aviasalesFlightsUrl || exactFlightLink}" target="_blank" rel="noopener" style="font-size:0.79rem;">
            🟦 Aviasales (${modeShortTag})
          </a>
          <a class="btn btn-soft" href="${links.skyscannerFlightsUrl}" target="_blank" rel="noopener" style="font-size:0.79rem;">
            🟦 Skyscanner (${modeShortTag})
          </a>
          <a class="btn btn-soft" href="${links.kayakFlightsUrl}" target="_blank" rel="noopener" style="font-size:0.79rem;">
            🟧 Kayak (${modeShortTag})
          </a>
          <a class="btn btn-soft" href="${links.tripFlightsUrl}" target="_blank" rel="noopener" style="font-size:0.79rem;">
            🟦 Trip.com (${modeShortTag})
          </a>
          <a class="btn btn-soft" href="${links.expediaFlightsUrl}" target="_blank" rel="noopener" style="font-size:0.79rem;">
            🟨 Expedia (${modeShortTag})
          </a>
          <a class="btn btn-soft" href="${exactFlightLink}" target="_blank" rel="noopener" style="font-size:0.79rem;">
            ✈️ Google Flights
          </a>
        </div>
      </div>

      ${
        !isSingleLeg
          ? `<div style="background:var(--bg-subtle); border:1px solid var(--border); border-radius:16px; padding:14px;">
               <div style="font-size:0.75rem; font-weight:800; color:var(--text-main); text-transform:uppercase;">
                 🏨 ¿También quieres agregar hotel en ${d.city.split(',')[0]}?
               </div>
               <div style="font-size:0.79rem; color:var(--text-secondary); margin:4px 0 10px;">
                 ${h?.name ? `Hotel detectado: <strong>${hotelName}</strong> (${p?.hotelRoomBaseMxn ? `${fmtMxn(p.hotelRoomBaseMxn)} en página + ${fmtMxn(p.hotelTaxesMxn)} imp.` : p?.hotelTotalMxn ? fmtMxn(p.hotelTotalMxn) : ''})` : 'Consulta hoteles céntricos para estas mismas fechas:'}
               </div>
               <div style="display:flex; flex-wrap:wrap; gap:8px;">
                 <a class="btn btn-gold" href="${links.hotellookUrl || exactHotelLink}" target="_blank" rel="noopener" style="font-size:0.79rem;">🏨 Comparar Hotel en Hotellook</a>
                 <a class="btn btn-blue" href="${exactHotelLink}" target="_blank" rel="noopener" style="font-size:0.79rem;">🔷 Booking.com</a>
                 <a class="btn btn-soft" href="${links.hotelesComUrl}" target="_blank" rel="noopener" style="font-size:0.79rem;">🟥 Hoteles.com</a>
                 ${!isOj ? `<a class="btn btn-soft" href="${links.tripPackageUrl}" target="_blank" rel="noopener" style="font-size:0.79rem;">🟦 Paquete Trip.com</a>` : ''}
               </div>
             </div>`
          : ''
      }

      ${expStepHtml}
      ${renderModalShareBarHtml(modalShare)}
    `;

    bodyEl.querySelectorAll('.js-modal-triptype').forEach((btn) => {
      btn.addEventListener('click', () => {
        setFlightTripType(btn.dataset.tripType);
        openPromoCheckoutModal(destId, slot);
      });
    });
    bodyEl.querySelector('#modalSelReturnFromCity')?.addEventListener('change', (e) => {
      state.cardReturnFrom[d.id] = e.target.value;
      renderPage();
      openPromoCheckoutModal(destId, slot);
    });
    bodyEl.querySelectorAll('a[target="_blank"]').forEach((aEl) => {
      if (!aEl.classList.contains('btn-wa-deal-share')) {
        aEl.addEventListener('click', notifyDynamicPriceOnClick);
      }
    });
    bindShareButtonsIn(bodyEl);

    if (isOw && !pkg.oneWayFlight && !state.isStaticCloud && !pkg._fetchingOw) {
      pkg._fetchingOw = true;
      const qOw = new URLSearchParams({
        origin: origInfo.code,
        destCode: destAirportCode,
        startDate: pkg.startDate,
        adults: String(effAdults),
        childrenAges: effKids.join(','),
        posCountry: state.posCountry
      });
      fetch(`./api/oneway-flight?${qOw.toString()}`)
        .then(r => r.json())
        .then((owData) => {
          pkg._fetchingOw = false;
          if (owData?.ok && owData.flight) {
            const curSeated = Math.max(1, effAdults + effKids.filter(a => Number(a) >= 2).length);
            pkg.oneWayFlight = { ...owData.flight, baseSeatedPax: curSeated };
            pkg._origOneWayTotalMxn = owData.flight.totalFamilyMxn;
            pkg._origOneWayBasePax = curSeated;
            pkg._liveQuotes = pkg._liveQuotes || {};
            pkg._liveQuotes[liveKey] = { flight: owData.flight };
            renderPage();
            if (modal.classList.contains('open')) {
              openPromoCheckoutModal(destId, slot);
            }
          }
        })
        .catch(() => { pkg._fetchingOw = false; });
    } else if (!isOw && isVerifyingLiveNow && !pkg._fetchingLiveExact) {
      pkg._fetchingLiveExact = true;
      fetch('./api/quote-exact-dates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          origin: origInfo.code,
          destCode: destAirportCode,
          returnFromCode: isOj ? retFromCode : null,
          startDate: pkg.startDate,
          endDate: pkg.endDate,
          tripType: fMode,
          adults: effAdults,
          childrenAges: effKids,
          rooms: state.rooms,
          posCountry: state.posCountry,
          flightOnly: true
        })
      })
        .then((r) => r.json())
        .then((qData) => {
          pkg._fetchingLiveExact = false;
          if (qData?.ok) {
            pkg._liveQuotes = pkg._liveQuotes || {};
            pkg._liveQuotes[liveKey] = qData;
            renderPage();
            if (modal.classList.contains('open') && state.activeModalDestId === destId) {
              openPromoCheckoutModal(destId, slot);
            }
          }
        })
        .catch(() => {
          pkg._fetchingLiveExact = false;
        });
    }

    state.activeModalDestId = destId;
    modal.classList.add('open');
    return;
  }

  const singleCartMainHref = isLowCostFlight
    ? links.tripPackageUrl
    : (links.expediaDirectHotelPackageUrl || links.expediaPackageUrl);
  const singleCartMainLabel = isLowCostFlight
    ? `📦 Cotizar Vuelo + Hotel Juntos en 1 Sola Página (Trip.com — Incluye ${f?.airline || 'Low-Cost'}) ↗`
    : `📦 Cotizar Vuelo + Hotel Juntos en 1 Sola Página (Expedia Paquete) ↗`;

  const roomBaseVal = p?.hotelRoomBaseMxn || p?.hotelTotalMxn || 0;
  const roomTaxesVal = p?.hotelTaxesMxn || 0;
  const hotelBreakdownLine = roomTaxesVal > 0
    ? `${fmtMxn(roomBaseVal)} en Booking + ${fmtMxn(roomTaxesVal)} imp./cargos (${fmtMxn(p.hotelTotalMxn)} total)`
    : `${fmtMxn(p?.hotelTotalMxn || 0)} imp. incl.`;

  const ulccWarningNote = isLowCostFlight
    ? `<div style="background:var(--amber-soft); border:1px solid #f59e0b; color:#92400e; border-radius:11px; padding:8px 11px; font-size:0.76rem; margin-bottom:10px; line-height:1.35;">
         💡 <strong>Transparencia de precio:</strong> Esta oferta suma el vuelo de <strong>${f.airline} (${p ? fmtMxn(p.flightTotalMxn) : ''})</strong> + <strong>${hotelName} (${hotelBreakdownLine})</strong> = <strong>${p ? fmtMxn(p.estimatedBundlePackageMxn) : ''}</strong>. Como Expedia no vende ${f.airline}, ábrelos en <strong>Paso 1</strong> y <strong>Paso 2</strong> arriba para el precio exacto, o usa <strong>Trip.com</strong> abajo en 1 solo carrito.
       </div>`
    : '';

  bodyEl.innerHTML = `
    ${originBanner}
    ${dynamicDisclaimerHtml}
    ${liveVerifyBadgeHtml}
    ${modalBargainHtml}
    ${renderPromoCountdownHtml(`${d.id}_${slot}`, modalThermo?.diffPct || 0)}

    <div style="background:#f4faf8; border:1.5px solid var(--teal); border-radius:16px; padding:15px;">
      <div style="display:flex; justify-content:space-between; align-items:baseline; flex-wrap:wrap; gap:8px;">
        <div>
          <div style="font-size:0.72rem; font-weight:800; color:var(--teal); text-transform:uppercase; letter-spacing:0.03em;">
            ✅ Desglose Exacto de Tu Oferta (${paxSummary})
          </div>
          <div style="font-size:1.5rem; font-weight:800; color:var(--text-main); margin-top:2px;">
            ${p ? `${fmtMxn(p.estimatedBundlePackageMxn)} MXN` : 'Ver tarifa en vivo'}
          </div>
          ${p ? `<div style="font-size:0.77rem; font-weight:700; color:var(--teal-dark); margin-top:2px;">✈️ Vuelo ${fmtMxn(p.flightTotalMxn)} + 🏨 Habitación ${fmtMxn(roomBaseVal)}${roomTaxesVal > 0 ? ` (+ ${fmtMxn(roomTaxesVal)} imp./cargos)` : ' (imp. incl.)'}</div>` : ''}
        </div>
        ${p ? `<div style="font-size:0.82rem; font-weight:700; color:var(--teal-dark); background:#ffffff; padding:4px 10px; border-radius:999px; border:1px solid rgba(14,116,112,0.2);">${fmtMxn(p.perPersonPackageMxn)} MXN p/p</div>` : ''}
      </div>

      ${renderPriceThermometerHtml(modalThermo, true)}

      <div style="display:grid; gap:9px; margin-top:12px;">
        <div style="background:#ffffff; border:1.5px solid rgba(14,116,112,0.28); border-radius:12px; padding:11px 12px; display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
          <div style="min-width:0; flex:1;">
            <div style="font-size:0.71rem; font-weight:800; color:var(--teal-dark);">PASO 1 · VUELO REDONDO EXACTO (${paxSummary.toUpperCase()})</div>
            <div style="font-size:0.85rem; font-weight:700; color:var(--text-main);">
              ✈️ ${f ? `${f.airline} · ${origInfo.code} ↔ ${destAirportCode} (${f.stops || 'Redondo'})` : `${origInfo.code} ↔ ${destAirportCode}`}
            </div>
          </div>
          <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
            ${p ? `<strong style="font-size:0.98rem; color:var(--teal-dark);">${fmtMxn(p.flightTotalMxn)}</strong>` : ''}
            <a class="btn btn-gold js-step-flight" href="${links.kiwiFlightsUrl || exactFlightLink}" target="_blank" rel="noopener" style="min-height:38px; padding:7px 12px; font-size:0.8rem;">🟢 Kiwi.com Vuelo ↗</a>
            <a class="btn btn-soft" href="${links.aviasalesFlightsUrl || exactFlightLink}" target="_blank" rel="noopener" style="min-height:38px; padding:7px 11px; font-size:0.79rem;">🟦 Aviasales ↗</a>
          </div>
        </div>

        <div style="background:#ffffff; border:1.5px solid rgba(14,116,112,0.28); border-radius:12px; padding:11px 12px; display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
          <div style="min-width:0; flex:1;">
            <div style="font-size:0.71rem; font-weight:800; color:var(--teal-dark);">PASO 2 · HABITACIÓN (${pkg.nights} NOCHES · ${paxSummary.toUpperCase()})</div>
            <div style="font-size:0.85rem; font-weight:700; color:var(--text-main);">
              🏨 ${hotelName} ${h?.rating ? `(${h.rating}/5)` : ''}
            </div>
            ${
              roomTaxesVal > 0
                ? `<div style="font-size:0.72rem; color:var(--text-secondary); margin-top:2px;">
                     Tarifa estimada: <strong>${fmtMxn(roomBaseVal)}</strong> + ${fmtMxn(roomTaxesVal)} de impuestos y cargos (${fmtMxn(p.hotelTotalMxn)} total)
                   </div>`
                : ''
            }
          </div>
          <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
            ${p ? `<strong style="font-size:0.98rem; color:var(--teal-dark);">${fmtMxn(roomBaseVal)}</strong>` : ''}
            <a class="btn btn-gold js-step-hotel" href="${links.hotellookUrl || exactHotelLink}" target="_blank" rel="noopener" style="min-height:38px; padding:7px 12px; font-size:0.8rem;">🏨 Hotellook ↗</a>
            <a class="btn btn-soft" href="${exactHotelLink}" target="_blank" rel="noopener" style="min-height:38px; padding:7px 11px; font-size:0.79rem;">🔷 Booking.com ↗</a>
          </div>
        </div>
      </div>

      <div style="display:flex; flex-wrap:wrap; gap:6px; margin-top:11px;">
        <a class="trusted-bm-chip" href="${links.skyscannerFlightsUrl}" target="_blank" rel="noopener">🟦 Vuelo en Skyscanner</a>
        <a class="trusted-bm-chip" href="${links.kayakFlightsUrl}" target="_blank" rel="noopener">🟧 Vuelo en Kayak</a>
        <a class="trusted-bm-chip" href="${exactFlightLink}" target="_blank" rel="noopener">✈️ Google Flights</a>
        <a class="trusted-bm-chip" href="${links.hotelesComUrl}" target="_blank" rel="noopener">🟥 Hoteles.com</a>
        <a class="trusted-bm-chip" href="${links.exactHotelPricesUrl}" target="_blank" rel="noopener">🔎 Google Hotels</a>
      </div>
    </div>

    ${expStepHtml}

    <div style="background:var(--bg-subtle); border:1px solid var(--border); border-radius:16px; padding:14px;">
      <div style="font-size:0.75rem; font-weight:800; color:var(--text-main); text-transform:uppercase; letter-spacing:0.02em; margin-bottom:6px;">
        📦 O Abrir Paquete Vuelo + Hotel Juntos en 1 Solo Carrito
      </div>
      ${ulccWarningNote}
      <a class="btn btn-green" href="${singleCartMainHref}" target="_blank" rel="noopener" style="width:100%; min-height:45px; font-size:0.83rem; white-space:normal; text-align:center; margin-bottom:8px;">
        ${singleCartMainLabel}
      </a>
      <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(160px, 1fr)); gap:8px;">
        <a class="btn btn-soft" href="${links.tripPackageUrl}" target="_blank" rel="noopener" style="font-size:0.78rem; white-space:normal; text-align:center;">
          🟦 Trip.com Paquete
        </a>
        <a class="btn btn-soft" href="${links.expediaDirectHotelPackageUrl || links.expediaPackageUrl}" target="_blank" rel="noopener" style="font-size:0.78rem; white-space:normal; text-align:center;">
          🟨 Expedia ${isLowCostFlight ? '(Aerolínea trad.)' : 'Paquete'}
        </a>
        <a class="btn btn-soft" href="${links.despegarPackageUrl}" target="_blank" rel="noopener" style="font-size:0.78rem; white-space:normal; text-align:center;">
          🟪 Despegar Paquete
        </a>
      </div>
    </div>

    ${renderModalShareBarHtml(modalShare)}
  `;

  bodyEl.querySelector('.js-step-flight')?.addEventListener('click', (e) => {
    e.currentTarget.textContent = '✓ Vuelo abierto ↗';
  });
  bodyEl.querySelector('.js-step-hotel')?.addEventListener('click', (e) => {
    e.currentTarget.textContent = '✓ Hotel abierto ↗';
  });
  bodyEl.querySelectorAll('a[target="_blank"]').forEach((aEl) => {
    if (!aEl.classList.contains('btn-wa-deal-share')) {
      aEl.addEventListener('click', notifyDynamicPriceOnClick);
    }
  });
  bindShareButtonsIn(bodyEl);

  if (isVerifyingLiveNow && !pkg._fetchingLiveExact) {
    pkg._fetchingLiveExact = true;
    fetch('./api/quote-exact-dates', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        origin: origInfo.code,
        destCode: destAirportCode,
        cityQuery: d.hotelQueryCity || d.city,
        bookingDirectUrl: h?.bookingDirectUrl || '',
        hotelName,
        startDate: pkg.startDate,
        endDate: pkg.endDate,
        tripType: 'roundtrip',
        adults: effAdults,
        childrenAges: effKids,
        rooms: state.rooms,
        posCountry: state.posCountry,
        flightOnly: false
      })
    })
      .then((r) => r.json())
      .then((qData) => {
        pkg._fetchingLiveExact = false;
        if (qData?.ok) {
          pkg._liveQuotes = pkg._liveQuotes || {};
          pkg._liveQuotes[liveKey] = qData;
          renderPage();
          if (modal.classList.contains('open') && state.activeModalDestId === destId) {
            openPromoCheckoutModal(destId, slot);
          }
        }
      })
      .catch(() => {
        pkg._fetchingLiveExact = false;
      });
  }

  state.activeModalDestId = destId;
  modal.classList.add('open');
}

/**
 * SELECTOR INTERACTIVO DE FOTOS POR CIUDAD (8 FOTOS CURADAS POR CIUDAD + SUBIR PROPIA)
 */
async function persistCityPhotosMap() {
  localStorage.setItem('nomad_custom_city_photos', JSON.stringify(state.customPhotos));
  if (!state.isStaticCloud) {
    fetch('./api/city-photos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(state.customPhotos)
    }).catch(() => {});
  }
}

function compressImageFileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 920;
        const scale = img.width > maxW ? maxW / img.width : 1;
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function openCityPhotoPickerModal(initialCityId = null) {
  const catalog = window.NOMAD_PHOTO_CATALOG || {};
  const allIds = Object.keys(catalog);
  if (allIds.length === 0) {
    showToast('⚠️ Catálogo de fotos aún cargando');
    return;
  }

  if (initialCityId && catalog[initialCityId]) {
    state.activePhotoCityId = initialCityId;
  } else if (!catalog[state.activePhotoCityId]) {
    state.activePhotoCityId = allIds[0];
  }

  const modal = document.getElementById('cityPhotoPickerModal');
  renderCityPhotoPickerBody();
  modal.classList.add('open');
}

function renderCityPhotoPickerBody(searchQuery = '') {
  const catalog = window.NOMAD_PHOTO_CATALOG || {};
  const body = document.getElementById('photoPickerBody');
  if (!body) return;

  const allEntries = Object.entries(catalog);
  const q = searchQuery.trim().toLowerCase();
  const filteredEntries = q
    ? allEntries.filter(([id, meta]) => `${id} ${meta.name}`.toLowerCase().includes(q))
    : allEntries;

  const activeId = filteredEntries.some(([id]) => id === state.activePhotoCityId)
    ? state.activePhotoCityId
    : (filteredEntries[0]?.[0] || Object.keys(catalog)[0]);
  state.activePhotoCityId = activeId;

  const activeEntry = catalog[activeId] || { name: activeId, photos: [] };
  const currentActiveUrl = getCityPhotoUrl(activeId);
  const customizedCount = Object.keys(state.customPhotos || {}).length;

  const selectOptionsHtml = filteredEntries
    .map(([id, meta]) => {
      const hasCustom = Boolean(state.customPhotos[id]);
      return `<option value="${id}" ${id === activeId ? 'selected' : ''}>${hasCustom ? '✓ ' : ''}${meta.name}</option>`;
    })
    .join('');

  const pillsHtml = filteredEntries
    .map(([id, meta]) => {
      const shortName = meta.name.split(',')[0].replace('Cruceros: ', '🚢 ');
      const hasCustom = Boolean(state.customPhotos[id]);
      return `<button type="button" class="photo-city-pill ${id === activeId ? 'active' : ''}" data-city-id="${id}">
        ${hasCustom ? '✓ ' : ''}${shortName}
      </button>`;
    })
    .join('');

  const cardsHtml = (activeEntry.photos || [])
    .map((ph, idx) => {
      const isSelected = currentActiveUrl === ph.url;
      return `
        <button type="button" class="photo-option-card ${isSelected ? 'selected' : ''}" data-photo-url="${ph.url.replace(/"/g, '&quot;')}">
          <div class="photo-option-img-wrap">
            <img src="${ph.url}" alt="${ph.label}" class="photo-option-img" loading="lazy" />
            <span class="photo-option-badge">${isSelected ? '✓ Elegida' : `Opción ${idx + 1}`}</span>
          </div>
          <div class="photo-option-caption">${ph.label || `Fotografía ${idx + 1}`}</div>
        </button>
      `;
    })
    .join('');

  body.innerHTML = `
    <div style="background:var(--bg-subtle); border:1px solid var(--border); border-radius:15px; padding:12px; display:grid; gap:10px;">
      <div style="display:grid; grid-template-columns:1fr 1.2fr; gap:8px;" class="settings-2col">
        <input type="search" id="inpPhotoCityFilter" class="clean-input" placeholder="🔎 Buscar ciudad (Orlando, Tokio, París, Cancún...)" value="${searchQuery.replace(/"/g, '&quot;')}" />
        <select id="selPhotoCityTarget" class="clean-select">${selectOptionsHtml}</select>
      </div>
      <div class="photo-picker-cities-strip">${pillsHtml}</div>
    </div>

    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
      <div>
        <strong style="font-size:0.98rem; color:var(--text-main);">📍 ${activeEntry.name}</strong>
        <span style="font-size:0.78rem; color:var(--text-secondary); margin-left:6px;">(${activeEntry.photos.length} opciones disponibles · ${customizedCount} personalizadas)</span>
      </div>
      ${
        state.customPhotos[activeId]
          ? `<button type="button" class="btn btn-soft" id="btnResetThisCityPhoto" style="min-height:34px; padding:5px 11px; font-size:0.76rem;">↩️ Restaurar original</button>`
          : ''
      }
    </div>

    <div class="photo-options-grid">
      ${cardsHtml}
    </div>

    <div style="background:var(--bg-subtle); border:1px solid var(--border); border-radius:15px; padding:12px; display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:10px;">
      <div style="flex:1 1 220px;">
        <div style="font-size:0.8rem; font-weight:700; color:var(--text-main);">📁 ¿Prefieres subir una foto tuya para ${activeEntry.name.split(',')[0]}?</div>
        <div style="font-size:0.74rem; color:var(--text-secondary);">Sube una imagen desde tu celular/PC o pega cualquier enlace de foto.</div>
      </div>
      <div style="display:flex; flex-wrap:wrap; gap:8px; align-items:center;">
        <label class="btn btn-soft" style="min-height:38px; padding:7px 12px; font-size:0.78rem; cursor:pointer;">
          📷 Subir foto
          <input type="file" id="inpUploadCustomCityPhoto" accept="image/*" style="display:none;" />
        </label>
        <input type="url" id="inpPasteCustomPhotoUrl" class="clean-input" placeholder="https://... link de foto" style="min-height:38px; width:190px; font-size:0.78rem;" />
        <button type="button" class="btn btn-green" id="btnApplyCustomPhotoUrl" style="min-height:38px; padding:7px 12px; font-size:0.78rem;">Usar link</button>
      </div>
    </div>
  `;

  body.querySelector('#inpPhotoCityFilter')?.addEventListener('input', (e) => {
    const val = e.target.value;
    const pos = e.target.selectionStart;
    renderCityPhotoPickerBody(val);
    const nextInp = document.getElementById('inpPhotoCityFilter');
    if (nextInp) {
      nextInp.focus();
      try { nextInp.setSelectionRange(pos, pos); } catch (_) {}
    }
  });

  body.querySelector('#selPhotoCityTarget')?.addEventListener('change', (e) => {
    state.activePhotoCityId = e.target.value;
    renderCityPhotoPickerBody(q);
  });

  body.querySelectorAll('.photo-city-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      state.activePhotoCityId = pill.dataset.cityId;
      renderCityPhotoPickerBody(q);
    });
  });

  body.querySelectorAll('.photo-option-card').forEach((card) => {
    card.addEventListener('click', async () => {
      const chosenUrl = card.dataset.photoUrl;
      state.customPhotos[activeId] = chosenUrl;
      await persistCityPhotosMap();
      renderCityPhotoPickerBody(q);
      renderPage();
      showToast(`🖼️ Foto actualizada para ${activeEntry.name}`);
    });
  });

  body.querySelector('#btnResetThisCityPhoto')?.addEventListener('click', async () => {
    delete state.customPhotos[activeId];
    await persistCityPhotosMap();
    renderCityPhotoPickerBody(q);
    renderPage();
    showToast(`↩️ Foto original restaurada en ${activeEntry.name}`);
  });

  body.querySelector('#inpUploadCustomCityPhoto')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFileToDataUrl(file);
      state.customPhotos[activeId] = dataUrl;
      await persistCityPhotosMap();
      renderCityPhotoPickerBody(q);
      renderPage();
      showToast(`✅ Tu foto personalizada quedó guardada en ${activeEntry.name}`);
    } catch (_) {
      showToast('⚠️ No se pudo procesar la imagen seleccionada');
    }
  });

  body.querySelector('#btnApplyCustomPhotoUrl')?.addEventListener('click', async () => {
    const raw = (document.getElementById('inpPasteCustomPhotoUrl')?.value || '').trim();
    if (!raw || !/^https?:\/\//i.test(raw)) {
      showToast('⚠️ Pega un enlace válido que empiece con https://');
      return;
    }
    state.customPhotos[activeId] = raw;
    await persistCityPhotosMap();
    renderCityPhotoPickerBody(q);
    renderPage();
    showToast(`✅ Enlace de imagen aplicado a ${activeEntry.name}`);
  });
}

/**
 * CENTRO DE MONETIZACIÓN, PORCENTAJES DE COMISIÓN Y KIT VIRAL (#agencyAffiliatesModal)
 */
function buildViralCampaignTextsFromTop3() {
  const top3 = computeTop3UnmissableDeals();
  const appUrl = 'https://chispippen.github.io/';
  const lines = top3.length
    ? top3
        .map(
          (item, idx) =>
            `${idx + 1}. ${item.flag} *${item.title}* (${item.durationLabel}) → *${item.priceFormatted}* (-${item.diffPct}% vs normal ${item.normalFormatted})`
        )
        .join('\n')
    : `1. 🇺🇸 *Orlando / Miami* → hasta -40% debajo de lo normal\n2. 🏖️ *Cancún / Los Cabos Todo Incluido* → tarifas verificadas\n3. 🇪🇺 *Europa y Cruceros <$1,000 USD*`;

  const topOne = top3[0];
  const heroHook = topOne
    ? `🔥 ¡Alerta de viaje saliendo de León (BJX)! Encontré ${topOne.flag} ${topOne.title} (${topOne.durationLabel}) a *${topOne.priceFormatted}* (-${topOne.diffPct}% debajo de su precio normal de ${topOne.normalFormatted}).`
    : `🔥 ¡Alerta de viajes baratos saliendo de León, Gto (BJX)!`;

  const whatsappMsg =
    `${heroHook}\n\n` +
    `📌 *Las 3 ofertas imperdibles de hoy en Nomad:*\n${lines}\n\n` +
    `✅ Compara vuelos, hoteles, eSIM de internet y tours directo sin intermediarios:\n👉 ${appUrl}`;

  const facebookPost =
    `✈️🔥 ¿Alguien buscando vuelo, hotel o paquete barato saliendo desde León / Bajío (BJX)?\n\n` +
    `Creamos una app gratuita (*Nomad*) que rastrea cada 6 horas qué vuelos, hoteles y cruceros cayeron -30% a -55% por debajo de su precio normal para 1 a 8 adultos y niños.\n\n` +
    `🌟 Hoy detectó estas 3 gangas imperdibles:\n${lines.replace(/\*/g, '')}\n\n` +
    `Pueden cotizar sus propias fechas (ida y vuelta, solo ida o regreso desde otra ciudad) y reservar directo aquí:\n🔗 ${appUrl}`;

  const reelsScript =
    `🎬 GUION DE 15 SEGUNDOS (TikTok / Instagram Reels / Shorts — Grabando pantalla del celular):\n` +
    `• [0-3s · Gancho]: "¡Si vives en León o el Bajío NO compres un vuelo sin antes revisar este radar gratuito!"\n` +
    `• [3-9s · Muestra las 3 Imperdibles]: "Mira: hoy detectó ${topOne ? `${topOne.title} con ${topOne.diffPct}% menos de lo normal (${topOne.priceFormatted})` : 'ofertas hasta 50% debajo del precio normal'}."\n` +
    `• [9-13s · Muestra botones Kiwi/Aviasales/Hotellook]: "Eliges adultos y niños, y te abre el precio directo con fechas exactas."\n` +
    `• [13-15s · Llamado a la acción]: "Te dejé el link de Nomad en mi perfil, activa la campanita de gangas imperdibles."`;

  return { whatsappMsg, facebookPost, reelsScript, appUrl };
}

function openAgencyAffiliatesModal(forceTab = null) {
  if (typeof forceTab === 'string' && ['commissions', 'stats', 'viral'].includes(forceTab)) {
    state.agencyActiveTab = forceTab;
  }
  if (!['commissions', 'stats', 'viral'].includes(state.agencyActiveTab)) {
    state.agencyActiveTab = 'commissions';
  }
  const modal = document.getElementById('agencyAffiliatesModal');
  const body = document.getElementById('agencyModalBody');
  const a = state.affiliates || {};
  const tab = state.agencyActiveTab;
  const ownerName = a.ownerName || 'César Ceballos';
  const ownerEmail = a.ownerEmail || 'jacecesarceballos@gmail.com';
  const paypalEmail = a.paypalEmail || ownerEmail;
  const publicUrl = a.appPublicUrl || 'https://chispippen.github.io/';
  const descEn =
    a.projectDescriptionEn ||
    'Nomad by Chisparo is a travel deals web & mobile PWA platform for travelers departing from Leon/Bajio (BJX), Mexico, comparing real-time Flight + Hotel packages, All-Inclusive resorts, Northern Europe flights, and cruises under $1,000 USD.';

  const activeCount = [
    a.travelpayoutsMarker,
    a.travelpayoutsTrs,
    a.hotelesComAffId,
    a.expediaAffcid,
    a.bookingAid,
    a.tripAllianceId,
    a.kayakAffiliateId,
    a.skyscannerAssociateId,
    a.cruiseDirectPid,
    a.despegarAffiliateId,
    a.civitatisAffId,
    a.getYourGuidePartnerId,
    a.viatorPid,
    a.klookAid
  ].filter(Boolean).length;

  const stats = state.affiliateStats || { totalClicks: 0, estimatedCommissionMxn: 0, byPortal: {}, recent: [] };

  const tabsHeaderHtml = `
    <div class="agency-tabs-bar" role="tablist">
      <button type="button" class="agency-tab-btn ${tab === 'commissions' ? 'active' : ''}" data-ag-tab="commissions">
        💰 1. Porcentajes y Códigos (${activeCount})
      </button>
      <button type="button" class="agency-tab-btn ${tab === 'stats' ? 'active' : ''}" data-ag-tab="stats">
        📊 2. Clics y Ganancia (${stats.totalClicks || 0})
      </button>
      <button type="button" class="agency-tab-btn ${tab === 'viral' ? 'active' : ''}" data-ag-tab="viral">
        📣 3. Estrategia y Kit Viral
      </button>
    </div>
  `;

  let tabContentHtml = '';

  if (tab === 'commissions') {
    const portalOrder = ['kiwi', 'aviasales', 'hotellook', 'esim', 'tours', 'hoteles', 'kayak', 'skyscanner', 'booking', 'trip', 'expedia', 'cruises', 'despegar'];
    const ratesRowsHtml = portalOrder
      .map((k) => {
        const m = PORTAL_COMMISSION_META[k];
        if (!m) return '';
        return `
          <div class="comm-rate-row">
            <div style="min-width:0; flex:1;">
              <div style="font-size:0.82rem; font-weight:800; color:var(--text-main);">${m.label}</div>
              <div style="font-size:0.72rem; color:var(--text-secondary);">${m.payoutModel}</div>
            </div>
            <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
              <span class="comm-pct-pill">${m.pctLabel}</span>
              ${
                m.signupUrl
                  ? `<a href="${m.signupUrl}" target="_blank" rel="noopener" class="trusted-bm-chip" style="font-size:0.71rem; padding:3px 9px;">Alta ↗</a>`
                  : ''
              }
            </div>
          </div>
        `;
      })
      .join('');

    const sampleDest = state.destinations?.[0] || { id: 'mco-florida', code: 'MCO', city: 'Orlando, Florida', hotelCityLabel: 'Orlando', expediaRegionId: '2693' };
    const sampleStart = addDays(new Date().toISOString().slice(0, 10), 32);
    const sampleEnd = addDays(sampleStart, 5);
    const testLinks = buildClientOtaLinks({
      origin: 'BJX',
      destination: sampleDest,
      startDate: sampleStart,
      endDate: sampleEnd,
      adults: 2
    });

    tabContentHtml = `
      <div style="background:#f4faf8; border:1.5px solid var(--teal); border-radius:16px; padding:14px; display:grid; gap:10px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <strong style="font-size:0.92rem; color:var(--teal-dark);">
            💵 Porcentaje Real que Paga Cada Aplicación al Redirigir desde Nomad
          </strong>
          <span style="background:#ffffff; border:1px solid rgba(14,116,112,0.25); color:var(--teal-dark); font-size:0.73rem; font-weight:800; padding:3px 10px; border-radius:999px;">
            ${activeCount > 0 ? `✅ ${activeCount} código(s) activos` : '⚡ Conecta Travelpayouts en 3 min'}
          </span>
        </div>

        <div style="font-size:0.78rem; color:var(--text-secondary); line-height:1.42;">
          💡 <strong>Clave de monetización:</strong> Google Flights no paga comisión, pero <strong>Kayak</strong> y <strong>Skyscanner</strong> pagan incluso por <strong>clics calificados y redirecciones de vuelos</strong>, mientras que <strong>Hoteles.com, Booking, Trip.com y Expedia</strong> pagan <strong>4% a 7%</strong> de toda la reserva. Con una sola cuenta gratuita en <strong>Travelpayouts</strong> activas casi todos juntos cobrando por <strong>PayPal (${paypalEmail})</strong>:
        </div>

        <div class="comm-rates-grid">
          ${ratesRowsHtml}
        </div>

        <div style="display:flex; flex-wrap:wrap; gap:6px; margin-top:2px;">
          <a class="btn btn-gold" href="https://www.travelpayouts.com/" target="_blank" rel="noopener" style="font-size:0.79rem; min-height:38px; padding:7px 13px;">🚀 1. Alta Todo-en-1 Travelpayouts (Hoteles.com, Kayak, Skyscanner, Booking, Trip) ↗</a>
          <a class="trusted-bm-chip" href="https://affiliates.kayak.com/" target="_blank" rel="noopener">🟧 KAYAK Affiliate Network Directo ↗</a>
          <a class="trusted-bm-chip" href="https://www.partners.skyscanner.net/affiliates/affiliate-products" target="_blank" rel="noopener">🟦 Skyscanner Partners (Impact) ↗</a>
          <a class="trusted-bm-chip" href="https://www.expediaagents.com/es-mx" target="_blank" rel="noopener">🟥🟨 Expedia + Hoteles.com Partner ↗</a>
          <a class="trusted-bm-chip" href="https://www.civitatis.com/es/afiliados/" target="_blank" rel="noopener">🎡 Civitatis (8%–10% PayPal) ↗</a>
        </div>
      </div>

      <div style="background:#ffffff; border:1px solid var(--border); border-radius:15px; padding:12px; display:grid; gap:6px;">
        <div style="font-size:0.8rem; font-weight:800; color:var(--text-main);">📋 Tus datos verificados para copiar al registrarte (${ownerName}):</div>
        <div class="ruta-a-row">
          <div><span style="color:var(--text-secondary);">Correo / PayPal:</span> <span class="ruta-a-val">${ownerEmail}</span></div>
          <button type="button" class="btn-copy-ruta" data-copy="${ownerEmail}">📋 Copiar</button>
        </div>
        <div class="ruta-a-row">
          <div><span style="color:var(--text-secondary);">URL Oficial de tu App:</span> <span class="ruta-a-val">${publicUrl}</span></div>
          <button type="button" class="btn-copy-ruta" data-copy="${publicUrl}">📋 Copiar</button>
        </div>
        <div class="ruta-a-row">
          <div><span style="color:var(--text-secondary);">Descripción (Inglés):</span> <span class="ruta-a-val" style="font-weight:500;">${descEn}</span></div>
          <button type="button" class="btn-copy-ruta" data-copy="${descEn.replace(/"/g, '&quot;')}">📋 Copiar</button>
        </div>
      </div>

      <div style="background:var(--bg-subtle); border:1px solid var(--border); border-radius:16px; padding:14px; display:grid; gap:10px;">
        <div style="font-size:0.85rem; font-weight:800; color:var(--text-main);">
          🔑 Pega aquí tus IDs de Afiliado (Se sincronizan automáticamente a todos los usuarios de tu App)
        </div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:9px;" class="settings-2col">
          <div class="field-group">
            <label>⭐ Travelpayouts Marker ID (6 dígitos · Universal)</label>
            <input type="text" id="affTravelpayouts" class="clean-input" placeholder="Ej. 512890" value="${(a.travelpayoutsMarker || '').replace(/"/g, '&quot;')}" />
          </div>
          <div class="field-group">
            <label>⭐ Travelpayouts Project TRS ID (Auto-monetiza todos los links)</label>
            <input type="text" id="affTravelpayoutsTrs" class="clean-input" placeholder="Ej. 384920" value="${(a.travelpayoutsTrs || '').replace(/"/g, '&quot;')}" />
          </div>
          <div class="field-group">
            <label>🟥 Hoteles.com Affiliate ID (affcid / CJ / Partner)</label>
            <input type="text" id="affHotelesCom" class="clean-input" placeholder="ID Hoteles.com (o usa TRS arriba)" value="${(a.hotelesComAffId || '').replace(/"/g, '&quot;')}" />
          </div>
          <div class="field-group">
            <label>🟧 Kayak Affiliate ID (kan_... / Travelpayouts)</label>
            <input type="text" id="affKayak" class="clean-input" placeholder="Ej. kan_294810" value="${(a.kayakAffiliateId || '').replace(/"/g, '&quot;')}" />
          </div>
          <div class="field-group">
            <label>🟦 Skyscanner Associate ID (Impact / Skyscanner)</label>
            <input type="text" id="affSkyscanner" class="clean-input" placeholder="Ej. SKY_associate_id" value="${(a.skyscannerAssociateId || '').replace(/"/g, '&quot;')}" />
          </div>
          <div class="field-group">
            <label>🔷 Booking.com Affiliate ID (aid · 4%)</label>
            <input type="text" id="affBooking" class="clean-input" placeholder="Ej. 2394812" value="${(a.bookingAid || '').replace(/"/g, '&quot;')}" />
          </div>
          <div class="field-group">
            <label>🟨 Expedia TAAP / Affiliate ID (affcid · 3%–6%)</label>
            <input type="text" id="affExpedia" class="clean-input" placeholder="Ej. MX.DIRECT.TAAP..." value="${(a.expediaAffcid || '').replace(/"/g, '&quot;')}" />
          </div>
          <div class="field-group">
            <label>🟪 Despegar Affiliate ID (3%–5%)</label>
            <input type="text" id="affDespegar" class="clean-input" placeholder="ID Despegar" value="${(a.despegarAffiliateId || '').replace(/"/g, '&quot;')}" />
          </div>
          <div class="field-group">
            <label>🟦 Trip.com AllianceID (5%–7% Hoteles)</label>
            <input type="text" id="affTripAlliance" class="clean-input" placeholder="AllianceID" value="${(a.tripAllianceId || '').replace(/"/g, '&quot;')}" />
          </div>
          <div class="field-group">
            <label>🟦 Trip.com SID</label>
            <input type="text" id="affTripSid" class="clean-input" placeholder="SID" value="${(a.tripSid || '').replace(/"/g, '&quot;')}" />
          </div>
          <div class="field-group">
            <label>🎡 Civitatis Affiliate ID (aid · 8%–10%)</label>
            <input type="text" id="affCivitatis" class="clean-input" placeholder="Ej. 10452" value="${(a.civitatisAffId || '').replace(/"/g, '&quot;')}" />
          </div>
          <div class="field-group">
            <label>🎡 GetYourGuide / Viator / Klook</label>
            <input type="text" id="affGetYourGuide" class="clean-input" placeholder="GYG Partner ID" value="${(a.getYourGuidePartnerId || '').replace(/"/g, '&quot;')}" />
          </div>
          <div class="field-group">
            <label>🎡 Viator PID (8%)</label>
            <input type="text" id="affViator" class="clean-input" placeholder="Viator PID" value="${(a.viatorPid || '').replace(/"/g, '&quot;')}" />
          </div>
          <div class="field-group">
            <label>🎡 Klook Parques AID (Disney/Universal)</label>
            <input type="text" id="affKlook" class="clean-input" placeholder="Klook AID" value="${(a.klookAid || '').replace(/"/g, '&quot;')}" />
          </div>
          <div class="field-group" style="grid-column:1 / -1;">
            <label>🚢 CruiseDirect CJ PID (4%–6% en Cruceros por PayPal)</label>
            <input type="text" id="affCruiseDirect" class="clean-input" placeholder="Tu CJ Publisher ID" value="${(a.cruiseDirectPid || '').replace(/"/g, '&quot;')}" />
          </div>
        </div>

        <div style="display:flex; flex-wrap:wrap; gap:6px; align-items:center; padding-top:4px;">
          <span style="font-size:0.74rem; font-weight:800; color:var(--text-secondary);">🧪 Probar redirección actual:</span>
          <a href="${testLinks.hotelesComUrl}" target="_blank" rel="noopener" class="trusted-bm-chip" style="font-size:0.73rem;">🟥 Probar Hoteles.com ↗</a>
          <a href="${testLinks.kayakFlightsUrl}" target="_blank" rel="noopener" class="trusted-bm-chip" style="font-size:0.73rem;">🟧 Probar Kayak ↗</a>
          <a href="${testLinks.skyscannerFlightsUrl}" target="_blank" rel="noopener" class="trusted-bm-chip" style="font-size:0.73rem;">🟦 Probar Skyscanner ↗</a>
          <a href="${testLinks.bookingExactHotelUrl}" target="_blank" rel="noopener" class="trusted-bm-chip" style="font-size:0.73rem;">🔷 Probar Booking ↗</a>
        </div>

        <button type="button" class="btn btn-gold" id="btnSaveAgencyAffiliates" style="width:100%; margin-top:4px;">
          💾 Guardar Códigos y Publicarlos en Toda la App Nomad (PC + Celular)
        </button>
      </div>
    `;
  } else if (tab === 'stats') {
    const portalKeys = ['hoteles', 'kayak', 'skyscanner', 'booking', 'trip', 'expedia', 'despegar', 'cruises', 'tours', 'google'];
    const breakdownHtml = portalKeys
      .map((k) => {
        const meta = PORTAL_COMMISSION_META[k];
        const row = stats.byPortal?.[k] || { clicks: 0, estimatedCommissionMxn: 0 };
        return `
          <div class="comm-rate-row">
            <div>
              <div style="font-size:0.82rem; font-weight:800; color:var(--text-main);">${meta.label}</div>
              <div style="font-size:0.71rem; color:var(--text-secondary);">Tasa oficial: ${meta.pctLabel}</div>
            </div>
            <div style="text-align:right;">
              <div style="font-size:0.86rem; font-weight:900; color:var(--teal-dark);">${row.clicks || 0} clic${row.clicks === 1 ? '' : 's'}</div>
              <div style="font-size:0.72rem; color:#15803d; font-weight:700;">Est. ${fmtMxn(row.estimatedCommissionMxn || 0)} MXN</div>
            </div>
          </div>
        `;
      })
      .join('');

    tabContentHtml = `
      <div style="background:#f4faf8; border:1.5px solid var(--teal); border-radius:16px; padding:14px; display:grid; gap:10px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
          <div>
            <div style="font-size:0.73rem; font-weight:800; color:var(--teal-dark); text-transform:uppercase;">Redirecciones enviadas desde Nomad</div>
            <div style="font-size:1.45rem; font-weight:900; color:var(--text-main);">${stats.totalClicks || 0} clics a portales</div>
          </div>
          <div style="background:#ffffff; border:1.5px solid #22c55e; border-radius:14px; padding:8px 14px; text-align:right;">
            <div style="font-size:0.69rem; font-weight:800; color:#166534; text-transform:uppercase;">Comisión Estimada Acumulada</div>
            <div style="font-size:1.3rem; font-weight:900; color:#15803d;">${fmtMxn(stats.estimatedCommissionMxn || 0)} MXN</div>
          </div>
        </div>
        <div style="font-size:0.76rem; color:var(--text-secondary); line-height:1.4;">
          Cada vez que un viajero abre <strong>Hoteles.com, Kayak, Skyscanner, Booking, Trip.com, Expedia, Cruceros o Tours</strong> desde Nomad, se registra aquí la redirección y su valor esperado promedio. Tu saldo definitivo en dólares/pesos lo verás reflejado en tu panel de <strong>Travelpayouts / Kayak / Impact / Civitatis</strong>.
        </div>
        <div class="comm-rates-grid">
          ${breakdownHtml}
        </div>
        <div style="display:flex; justify-content:flex-end;">
          <button type="button" class="btn btn-soft" id="btnResetAffiliateStats" style="font-size:0.75rem; min-height:34px;">
            🔄 Reiniciar contador de pruebas
          </button>
        </div>
      </div>
    `;
  } else {
    const viral = buildViralCampaignTextsFromTop3();
    const cleanRootUrl = 'https://chispippen.github.io/';
    const qrImgUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&margin=8&data=${encodeURIComponent(cleanRootUrl)}`;
    const waDirectHref = `https://api.whatsapp.com/send?text=${encodeURIComponent(viral.whatsappMsg)}`;
    const fbSharerHref = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(cleanRootUrl)}&quote=${encodeURIComponent(viral.facebookPost)}`;

    tabContentHtml = `
      <div style="background:#fffbeb; border:1.5px solid #f59e0b; border-radius:16px; padding:14px; display:grid; gap:10px;">
        <strong style="font-size:0.92rem; color:#9a3412;">
          📣 Difusión en 1 Clic: WhatsApp, Facebook, Instagram, TikTok y Google
        </strong>
        <div style="font-size:0.78rem; color:#7c2d12; line-height:1.42;">
          No necesitas entregar tus contraseñas: toca el botón de cada red social abajo y Nomad copia automáticamente las <strong>3 Ofertas Imperdibles de Hoy</strong> y abre tu sesión lista para publicar:
        </div>

        <div class="viral-channel-card">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
            <strong style="font-size:0.82rem; color:#15803d;">🟢 1. WhatsApp (Grupos / Estados / Canal)</strong>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              <button type="button" class="btn-copy-ruta" data-copy-target="txtViralWa">📋 Copiar</button>
              <a href="${waDirectHref}" target="_blank" rel="noopener" class="btn btn-green" style="min-height:30px; padding:4px 10px; font-size:0.74rem;">Enviar por WhatsApp ↗</a>
            </div>
          </div>
          <textarea id="txtViralWa" class="viral-copy-box" readonly>${viral.whatsappMsg}</textarea>
        </div>

        <div class="viral-channel-card">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
            <strong style="font-size:0.82rem; color:#1d4ed8;">📘 2. Facebook (Muro, Página o Grupos de Viajes)</strong>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              <button type="button" class="btn-copy-ruta" data-copy-target="txtViralFb">📋 Copiar post</button>
              <a href="${fbSharerHref}" target="_blank" rel="noopener" class="btn btn-blue" style="min-height:30px; padding:4px 10px; font-size:0.74rem;">📘 Compartir en Facebook ↗</a>
            </div>
          </div>
          <textarea id="txtViralFb" class="viral-copy-box" readonly>${viral.facebookPost}</textarea>
        </div>

        <div class="viral-channel-card">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
            <strong style="font-size:0.82rem; color:#9a3412;">🎬 3. Instagram y TikTok (Copia descripción + abre para subir)</strong>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              <button type="button" class="btn-copy-ruta" data-copy-target="txtViralReels">📋 Copiar guion</button>
              <button type="button" class="btn-copy-ruta js-launch-ig-viral" style="background:#e1306c; color:#fff; border:none;">📸 Abrir Instagram ↗</button>
              <button type="button" class="btn-copy-ruta js-launch-tt-viral" style="background:#111827; color:#fff; border:none;">🎵 Abrir TikTok ↗</button>
            </div>
          </div>
          <textarea id="txtViralReels" class="viral-copy-box" readonly>${viral.reelsScript}</textarea>
        </div>

        <div class="viral-channel-card">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
            <strong style="font-size:0.82rem; color:#0f766e;">🔎 4. Google Search (Tu Sitemap SEO ya está instalado en vivo)</strong>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              <button type="button" class="btn-copy-ruta" data-copy="https://chispippen.github.io/sitemap.xml">📋 Copiar Sitemap XML</button>
              <a href="https://search.google.com/search-console/welcome" target="_blank" rel="noopener" class="trusted-bm-chip" style="font-size:0.73rem;">🔎 Abrir Google Search Console ↗</a>
            </div>
          </div>
          <div style="font-size:0.75rem; color:var(--text-secondary); line-height:1.4;">
            Tu sitio <code>https://chispippen.github.io/</code> ya incluye <strong>Schema.org TravelAgency</strong>, <strong>robots.txt</strong> y <strong>sitemap.xml</strong> con las 37 ciudades. Solo entra a Google Search Console con tu Gmail, pega <code>https://chispippen.github.io/</code> en <em>Prefijo de la URL</em> y envía <code>sitemap.xml</code>.
          </div>
        </div>

        <div class="viral-channel-card" style="display:flex; align-items:center; justify-content:space-between; gap:14px; flex-wrap:wrap;">
          <div style="flex:1 1 230px;">
            <strong style="font-size:0.84rem; color:var(--text-main);">🔳 5. Código QR Oficial de Nomad</strong>
            <p style="margin:4px 0 8px; font-size:0.75rem; color:var(--text-secondary); line-height:1.38;">
              Escanea directo a <code>${cleanRootUrl}</code> para negocios, historias o tarjetas.
            </p>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              <button type="button" class="btn-copy-ruta" data-copy="${cleanRootUrl}">📋 Copiar link limpio</button>
              <a href="${qrImgUrl}" target="_blank" rel="noopener" class="trusted-bm-chip" style="font-size:0.73rem;">⬇️ Abrir QR HD ↗</a>
            </div>
          </div>
          <img src="${qrImgUrl}" alt="QR Oficial Nomad" width="132" height="132" style="border-radius:12px; border:1.5px solid var(--border); background:#fff; padding:4px;" />
        </div>
      </div>
    `;
  }

  body.innerHTML = `${tabsHeaderHtml}${tabContentHtml}`;

  body.querySelectorAll('.agency-tab-btn').forEach((b) => {
    b.addEventListener('click', () => {
      state.agencyActiveTab = b.dataset.agTab;
      openAgencyAffiliatesModal();
    });
  });

  body.querySelectorAll('.btn-copy-ruta').forEach((btn) => {
    if (btn.classList.contains('js-launch-ig-viral') || btn.classList.contains('js-launch-tt-viral')) return;
    btn.addEventListener('click', async () => {
      const targetId = btn.dataset.copyTarget;
      const txt = targetId
        ? (document.getElementById(targetId)?.value || '')
        : (btn.dataset.copy || '');
      try {
        await navigator.clipboard.writeText(txt);
        const orig = btn.textContent;
        btn.textContent = '✓ Copiado';
        setTimeout(() => { btn.textContent = orig; }, 1600);
      } catch (_) {
        showToast(`Copia: ${txt.slice(0, 60)}`);
      }
    });
  });

  body.querySelector('.js-launch-ig-viral')?.addEventListener('click', async () => {
    const viral = buildViralCampaignTextsFromTop3();
    const igCaption = `${viral.facebookPost}\n\n#ViajesBaratos #VuelosBaratos #LeonGto #Bajio #OfertasDeViaje #NomadViajes #Cancun #Orlando #Europa`;
    try { await navigator.clipboard.writeText(igCaption); } catch (_) {}
    showToast('📸 Texto + hashtags copiados al portapapeles. Solo pégalos en Instagram');
    window.open('https://www.instagram.com/', '_blank', 'noopener');
  });

  body.querySelector('.js-launch-tt-viral')?.addEventListener('click', async () => {
    const viral = buildViralCampaignTextsFromTop3();
    const ttCaption = `${viral.whatsappMsg.replace(/\*/g, '')}\n\n#vuelosbaratos #viajesbaratos #leongto #bajio #ofertasdeviajes #tipsdeviaje #nomad`;
    try { await navigator.clipboard.writeText(ttCaption); } catch (_) {}
    showToast('🎵 Descripción + hashtags copiados. Pégalos al subir tu video en TikTok');
    window.open('https://www.tiktok.com/upload', '_blank', 'noopener');
  });

  body.querySelector('#btnResetAffiliateStats')?.addEventListener('click', async () => {
    state.affiliateStats = { totalClicks: 0, estimatedCommissionMxn: 0, byPortal: {}, recent: [] };
    localStorage.setItem('nomad_affiliate_click_stats', JSON.stringify(state.affiliateStats));
    if (!state.isStaticCloud) {
      await fetch('./api/affiliates/reset-stats', { method: 'POST' }).catch(() => {});
    }
    openAgencyAffiliatesModal('stats');
    showToast('🔄 Contador de clics reiniciado');
  });

  body.querySelector('#btnSaveAgencyAffiliates')?.addEventListener('click', async () => {
    const nextAff = {
      ...state.affiliates,
      travelpayoutsMarker: document.getElementById('affTravelpayouts')?.value.trim() || '',
      travelpayoutsTrs: document.getElementById('affTravelpayoutsTrs')?.value.trim() || '',
      hotelesComAffId: document.getElementById('affHotelesCom')?.value.trim() || '',
      expediaAffcid: document.getElementById('affExpedia')?.value.trim() || '',
      bookingAid: document.getElementById('affBooking')?.value.trim() || '',
      despegarAffiliateId: document.getElementById('affDespegar')?.value.trim() || '',
      tripAllianceId: document.getElementById('affTripAlliance')?.value.trim() || '',
      tripSid: document.getElementById('affTripSid')?.value.trim() || '',
      kayakAffiliateId: document.getElementById('affKayak')?.value.trim() || '',
      skyscannerAssociateId: document.getElementById('affSkyscanner')?.value.trim() || '',
      cruiseDirectPid: document.getElementById('affCruiseDirect')?.value.trim() || '',
      civitatisAffId: document.getElementById('affCivitatis')?.value.trim() || '',
      getYourGuidePartnerId: document.getElementById('affGetYourGuide')?.value.trim() || '',
      viatorPid: document.getElementById('affViator')?.value.trim() || '',
      klookAid: document.getElementById('affKlook')?.value.trim() || ''
    };
    state.affiliates = nextAff;
    localStorage.setItem('nomad_agency_affiliates', JSON.stringify(nextAff));
    injectTravelpayoutsDriveScript();
    if (!state.isStaticCloud) {
      await fetch('./api/affiliates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(nextAff)
      }).catch(() => {});
    }
    modal.classList.remove('open');
    renderPage();
    showToast('✅ Códigos de Hoteles.com, Kayak, Skyscanner y OTAs guardados y publicados');
  });

  modal.classList.add('open');
}

function getFilteredCruisesForView() {
  let rawList = (state.cruisesCatalog || [])
    .map(recomputeCruiseForTravelers)
    .filter(c => c.pricing.adultUsd < 1000 && c.pricing.adultUsd <= state.cruiseMaxUsd);

  if (state.maxBudgetMxn > 0) {
    rawList = rawList.filter(c => c.pricing.groupTotalMxn <= state.maxBudgetMxn);
  }

  let filtered = rawList;
  if (state.filter === 'BOOKMARKS') {
    filtered = filtered.filter(c => state.bookmarkedIds.includes(c.id));
  } else if (state.filter === 'ALL') {
    filtered = [...filtered].sort((a, b) => {
      if (a.priorityFocus !== b.priorityFocus) return a.priorityFocus ? -1 : 1;
      return a.pricing.adultUsd - b.pricing.adultUsd;
    });
  } else if (state.filter === 'OTHER_WORLD') {
    filtered = filtered.filter(c => !c.priorityFocus);
  } else if (state.filter !== 'WORLD_ALL') {
    filtered = filtered.filter(c => c.region === state.filter);
  }

  if (state.cruiseFilterLine !== 'ALL') {
    filtered = filtered.filter(c => c.lineId === state.cruiseFilterLine);
  }

  const q = (state.cruiseSearchQuery || '').trim().toLowerCase();
  if (q) {
    filtered = filtered.filter(c =>
      `${c.region} ${c.lineName} ${c.ship} ${c.title} ${c.itinerary} ${c.embarkCity}`.toLowerCase().includes(q)
    );
  }

  if (state.filter !== 'ALL') {
    filtered.sort((a, b) => a.pricing.adultUsd - b.pricing.adultUsd);
  }
  return filtered;
}

function getCardsForCurrentView() {
  if (state.mode === 'cruises_u1000' && !(state.maxBudgetMxn > 0 && state.budgetCrossAllModes)) {
    return [];
  }

  const curOrigUpper = String(state.origin || 'BJX').toUpperCase();

  if (state.filter === 'BOOKMARKS') {
    const allSavedMap = new Map();
    for (const m of Object.keys(state.dealsByMode)) {
      for (const x of state.dealsByMode[m] || []) {
        allSavedMap.set(x.destination.id, x);
      }
    }
    const bmDests = state.destinations.filter(
      d => state.bookmarkedIds.includes(d.id) && String(d.code || '').toUpperCase() !== curOrigUpper
    );
    let bmList = bmDests.map((dest) => {
      if (allSavedMap.has(dest.id)) {
        const item = allSavedMap.get(dest.id);
        item.destination = { ...item.destination, ...dest };
        ensureClientLinksOnDeal(item);
        return item;
      }
      return buildFallbackCardForDest(dest);
    });
    if (state.maxBudgetMxn > 0) {
      bmList = bmList.filter((x) => {
        const bp = getBestSlotAndPriceWithinBudget(x, state.maxBudgetMxn).price;
        return bp && bp <= state.maxBudgetMxn;
      });
    }
    return bmList;
  }

  let list;
  if (state.maxBudgetMxn > 0 && state.budgetCrossAllModes) {
    list = getAllHydratedDealsAcrossModes().filter(
      (x) => String(x?.destination?.code || '').toUpperCase() !== curOrigUpper
    );
  } else {
    const modeDests = state.destinations.filter(
      d => d.category === state.mode && String(d.code || '').toUpperCase() !== curOrigUpper
    );
    const savedMap = new Map((state.dealsByMode[state.mode] || []).map(x => [x.destination.id, x]));
    list = modeDests.map((dest) => {
      if (savedMap.has(dest.id)) {
        const item = savedMap.get(dest.id);
        item.destination = { ...item.destination, ...dest };
        ensureClientLinksOnDeal(item);
        return item;
      }
      return buildFallbackCardForDest(dest);
    });
  }

  if (!(state.maxBudgetMxn > 0 && state.budgetCrossAllModes)) {
    if (state.filter === 'DIRECT') {
      list = list.filter(x => x.destination.directFromBjx);
    } else if (state.filter === 'GURU') {
      const guruOnly = list.filter(x => {
        const pkg = getPackageBySlot(x, state.focusSlot);
        return pkg?.guru && pkg.guru.savingsVsHistoricalPct >= 10;
      });
      if (guruOnly.length > 0) list = guruOnly;
    } else if (!['ALL', 'CHEAPEST'].includes(state.filter)) {
      list = list.filter(x => x.destination.region === state.filter);
    }
  }

  if (state.maxBudgetMxn > 0) {
    list = list.filter((x) => {
      const bp = getBestSlotAndPriceWithinBudget(x, state.maxBudgetMxn).price;
      return bp && bp <= state.maxBudgetMxn;
    });
  }

  list.sort((a, b) => {
    const pa = state.maxBudgetMxn > 0
      ? getBestSlotAndPriceWithinBudget(a, state.maxBudgetMxn).price
      : getActiveDealPrice(a, state.focusSlot);
    const pb = state.maxBudgetMxn > 0
      ? getBestSlotAndPriceWithinBudget(b, state.maxBudgetMxn).price
      : getActiveDealPrice(b, state.focusSlot);
    if (pa && !pb) return -1;
    if (!pa && pb) return 1;
    if (pa && pb) return pa - pb;
    if (a.destination.directFromBjx !== b.destination.directFromBjx) {
      return a.destination.directFromBjx ? -1 : 1;
    }
    return 0;
  });

  if (state.filter === 'CHEAPEST' && !(state.maxBudgetMxn > 0 && state.budgetCrossAllModes)) {
    list = list.slice(0, 6);
  }

  return list;
}

function renderBudgetExplorerBar(matchCount = null) {
  const wrap = document.getElementById('budgetExplorerBar');
  if (!wrap) return;

  if (state.mode === 'saved_trips') {
    wrap.style.display = 'none';
    return;
  }
  wrap.style.display = 'grid';

  const kidsCount = state.childrenAges.length;
  const paxDesc = `${state.adults} Adulto${state.adults > 1 ? 's' : ''}${kidsCount > 0 ? ` + ${kidsCount} Niño${kidsCount > 1 ? 's' : ''}` : ''}`;
  const modeLabel = state.onlyFlightsView
    ? (state.flightTripType === 'oneway' ? 'Solo vuelo · Ida' : 'Solo vuelo · Redondo')
    : 'Total de tu grupo';

  const pillsHtml = BUDGET_PRESETS_MXN
    .map((p) => {
      const isAct = state.maxBudgetMxn === p.cap;
      return `<button type="button" class="budget-pill ${isAct ? 'active' : ''}" data-budget-cap="${p.cap}">${p.label}</button>`;
    })
    .join('');

  const summaryHtml = state.maxBudgetMxn > 0
    ? `
      <div class="budget-active-summary">
        <span>
          ✨ <strong>${matchCount !== null ? `${matchCount} ${matchCount === 1 ? 'opción' : 'opciones'}` : 'Filtrando'}</strong> por hasta <strong>${fmtMxn(state.maxBudgetMxn)} MXN</strong> (${paxDesc})
        </span>
        <div class="budget-scope-switch">
          <button type="button" class="budget-scope-btn ${state.budgetCrossAllModes ? 'active' : ''}" id="btnBudgetAllWorld">🌍 Todo Nomad</button>
          <button type="button" class="budget-scope-btn ${!state.budgetCrossAllModes ? 'active' : ''}" id="btnBudgetThisTab">📍 Solo esta sección</button>
          <button type="button" class="budget-scope-btn" id="btnBudgetClearCap">✕ Quitar</button>
        </div>
      </div>
    `
    : '';

  wrap.innerHTML = `
    <div class="budget-bar-header">
      <span class="budget-bar-title">💸 ¿A dónde te alcanza? <span style="font-weight:600; color:var(--text-secondary);">(${modeLabel})</span></span>
      <span class="budget-bar-pax-hint">👥 ${paxDesc}</span>
    </div>
    <div class="budget-pills-scroll">${pillsHtml}</div>
    ${summaryHtml}
  `;

  wrap.querySelectorAll('.budget-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cap = Number(btn.dataset.budgetCap) || 0;
      state.maxBudgetMxn = state.maxBudgetMxn === cap && cap > 0 ? 0 : cap;
      if (state.maxBudgetMxn > 0 && state.mode !== 'cruises_u1000') {
        state.budgetCrossAllModes = true;
      }
      renderPage();
    });
  });

  wrap.querySelector('#btnBudgetAllWorld')?.addEventListener('click', () => {
    state.budgetCrossAllModes = true;
    renderPage();
  });
  wrap.querySelector('#btnBudgetThisTab')?.addEventListener('click', () => {
    state.budgetCrossAllModes = false;
    renderPage();
  });
  wrap.querySelector('#btnBudgetClearCap')?.addEventListener('click', () => {
    state.maxBudgetMxn = 0;
    renderPage();
  });
}

function updateOriginSelectorUI() {
  const curOrigin = String(state.origin || 'BJX').toUpperCase();
  const meta = getOriginMetaClient(curOrigin);
  const shortCity = (meta.city || curOrigin).split(',')[0].trim();

  const topMasterSel = document.getElementById('selTopOriginMaster');
  if (topMasterSel && topMasterSel.value !== curOrigin) {
    topMasterSel.value = curOrigin;
  }

  document.querySelectorAll('.top-origin-pill').forEach((pill) => {
    pill.classList.toggle('active', String(pill.dataset.originCode || '').toUpperCase() === curOrigin);
  });

  const sel = document.getElementById('selOriginHub');
  const resetBtn = document.getElementById('btnResetLeonOrigin');
  if (sel) {
    sel.value = curOrigin;
    sel.classList.toggle('non-leon', curOrigin !== 'BJX');
  }
  if (resetBtn) {
    resetBtn.style.display = curOrigin !== 'BJX' ? 'inline-flex' : 'none';
  }

  const wSelOrig = document.getElementById('welcomeSelOrigin');
  if (wSelOrig && wSelOrig.value !== curOrigin) {
    wSelOrig.value = curOrigin;
  }

  const brandSub = document.getElementById('brandOriginSub');
  if (brandSub) {
    brandSub.textContent = `Desde ${shortCity} (${curOrigin}) · Vuelos, Paquetes y Cruceros`;
  }
  const heroKicker = document.getElementById('heroOriginKicker');
  if (heroKicker) {
    heroKicker.textContent = `✈️ Salidas desde ${meta.shortLabel}`;
  }
}

function setGlobalOriginAirport(newCode, { triggerLiveScan = true, showNotice = true } = {}) {
  const cleanCode = String(newCode || 'BJX').trim().toUpperCase();
  const isValid = ORIGIN_AIRPORTS_CLIENT.some((o) => o.code === cleanCode);
  const targetCode = isValid ? cleanCode : 'BJX';
  state.origin = targetCode;
  try {
    localStorage.setItem('nomad_selected_origin', targetCode);
  } catch (_) {}

  syncTravelerControlsUI();
  renderRecommendationPills();
  renderPage();

  const meta = getOriginMetaClient(targetCode);
  if (showNotice) {
    showToast(`✈️ Mostrando ofertas saliendo desde ${meta.shortLabel}`);
  }
  if (triggerLiveScan && !state.isStaticCloud && targetCode !== 'BJX' && state.mode !== 'cruises_u1000' && state.mode !== 'saved_trips') {
    startLiveBatchScan();
  }
}

function updateHourlyStatusBadge() {
  const txtEl = document.getElementById('hourlySyncText');
  if (!txtEl) return;
  const hs = state.hourlyStatus;
  if (!hs || (!hs.lastScanAt && !hs.nextScanAt)) {
    txtEl.textContent = '🔄 Precios reales actualizados cada 6 horas · Sin descuentos ficticios';
    return;
  }
  if (hs.running) {
    txtEl.textContent = '⏳ Actualizando ofertas reales en vivo...';
    return;
  }
  const lastHm = formatClockHm(hs.lastScanAt);
  const nextHm = formatClockHm(hs.nextScanAt);
  txtEl.textContent = `🔄 Precios reales cada 6h · Última: ${lastHm} · Próx: ${nextHm}`;
}

function renderTrustedBookmarksBar(cards) {
  const bar = document.getElementById('trustedBookmarksBar');
  if (!bar) return;

  if (state.mode === 'saved_trips') {
    bar.innerHTML =
      `<span class="trusted-bm-label">⭐ Guardados:</span>` +
      `<span style="font-size:0.77rem; color:var(--text-secondary);">Tus viajes favoritos se conservan en este dispositivo para abrirlos cuando quieras.</span>`;
    return;
  }

  if (state.mode === 'cruises_u1000') {
    const cruisePortals = [
      { icon: '⚓', name: 'MSC Cruceros', href: 'https://www.cruisedirect.com/cruise-line/msc-cruises' },
      { icon: '🟦', name: 'Norwegian', href: 'https://www.cruisedirect.com/cruise-line/norwegian-cruise-line' },
      { icon: '👑', name: 'Royal Caribbean', href: 'https://www.cruisedirect.com/cruise-line/royal-caribbean' },
      { icon: '💎', name: 'Princess', href: 'https://www.cruisedirect.com/cruise-line/princess-cruises' },
      { icon: '🏔️', name: 'Alaska <$1k', href: 'https://www.cruisedirect.com/destination/alaska' },
      { icon: '🌊', name: 'Mediterráneo <$1k', href: 'https://www.cruisedirect.com/destination/mediterranean' }
    ];
    bar.innerHTML =
      `<span class="trusted-bm-label">🚢 Portales directos:</span>` +
      cruisePortals
        .map(p => `<a class="trusted-bm-chip" href="${p.href}" target="_blank" rel="noopener">${p.icon} ${p.name}</a>`)
        .join('');
    return;
  }

  const refCard = cards[0] || buildFallbackCardForDest(state.destinations[0] || { id: 'lax-california', city: 'Los Ángeles', code: 'LAX', flag: '🇺🇸' });
  const pkg = getPackageBySlot(refCard, state.focusSlot) || refCard.packages?.d4;
  const links = pkg?.otaLinks || {};

  const platforms = [
    { icon: '🟦', name: 'Trip.com Paquetes', href: links.tripPackageUrl },
    { icon: '🟨', name: 'Expedia Paquetes', href: links.expediaPackageUrl },
    { icon: '🟦', name: 'Skyscanner', href: links.skyscannerFlightsUrl },
    { icon: '🟧', name: 'Kayak', href: links.kayakFlightsUrl },
    { icon: '🔷', name: 'Booking.com', href: links.bookingHotelUrl },
    { icon: '🟪', name: 'Despegar', href: links.despegarPackageUrl },
    { icon: '🟥', name: 'Hoteles.com', href: links.hotelesComUrl }
  ];

  bar.innerHTML =
    `<span class="trusted-bm-label">🔖 Buscadores conectados:</span>` +
    platforms
      .map(p => `<a class="trusted-bm-chip" href="${p.href || '#'}" target="_blank" rel="noopener">${p.icon} ${p.name}</a>`)
      .join('');
}

function bindCruiseCardActionsIn(container) {
  if (!container) return;
  container.querySelectorAll('.btn-toggle-bm').forEach((btn) => {
    if (!btn._bmBound) {
      btn._bmBound = true;
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleDealBookmark(btn.dataset.destId);
      });
    }
  });

  container.querySelectorAll('.btn-pick-city-photo').forEach((btn) => {
    if (!btn._photoBound) {
      btn._photoBound = true;
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        openCityPhotoPickerModal(btn.dataset.photoId);
      });
    }
  });

  container.querySelectorAll('.btn-share-cruise-wa').forEach((btn) => {
    if (!btn._waBound) {
      btn._waBound = true;
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        shareCruiseQuickByWhatsApp(btn.dataset.cruiseId);
      });
    }
  });
}

function renderCruisesView() {
  const grid = document.getElementById('dealsGrid');
  const cruises = getFilteredCruisesForView();
  renderBudgetExplorerBar(cruises.length);
  renderTopRecommendation();

  const kidsCount = state.childrenAges.length;
  const paxDesc = `${state.adults} Adulto${state.adults > 1 ? 's' : ''}${kidsCount > 0 ? ` + ${kidsCount} Niño${kidsCount > 1 ? 's' : ''}` : ''}`;

  if (cruises.length === 0) {
    grid.innerHTML = `
      <div style="grid-column:1 / -1; background:var(--bg-surface); border:1.5px dashed var(--border-strong); border-radius:18px; padding:26px; text-align:center;">
        <div style="font-size:1.6rem;">🚢</div>
        <div style="font-weight:800; color:var(--text-main); margin-top:6px;">No hay cruceros con ese filtro o presupuesto</div>
        <div style="font-size:0.83rem; color:var(--text-secondary); margin-top:4px;">Prueba subir el presupuesto arriba o seleccionar <strong>Todas las Navieras</strong>.</div>
      </div>
    `;
    return;
  }

  grid.innerHTML = cruises.map((c) => buildCruiseCardHtml(c, paxDesc, kidsCount)).join('');
  bindCruiseCardActionsIn(grid);
}

function buildCruiseCardHtml(c, paxDesc, kidsCount) {
  const lineBadgeMap = {
    ncl: '🟦 Norwegian',
    royal: '👑 Royal Caribbean',
    msc: '⚓ MSC Cruceros',
    princess: '💎 Princess'
  };
  const isSaved = state.bookmarkedIds.includes(c.id);
  const lineBadge = lineBadgeMap[c.lineId] || c.lineName;
  const exactUrl = c.links.exactPromoUrl || c.links.officialLineUrl;
  const photoInfo = getCruisePhotoInfo(c);
  const cruiseThermo = computeCruiseThermometer(c);
  const cruiseThermoHtml = renderPriceThermometerHtml(cruiseThermo, false);
  const cruiseBargainHtml = renderBargainCalloutHtml(cruiseThermo, 30);
  const cruisePhotoBurstHtml = renderPhotoDiscountBurstHtml(c.pricing.savingsPct, 30);
  const cruiseCardClass = c.pricing.savingsPct >= 30
    ? 'is-mega-bargain'
    : c.pricing.savingsPct >= 15
    ? 'is-good-bargain'
    : '';
  const cruiseExp = buildCityExperiencesLinks(c, true);
  const isDeepFocus = state.deepLinkedDestId === c.id;

  return `
    <article class="city-card ${cruiseCardClass} ${isDeepFocus ? 'deep-link-focus' : ''}" data-card-cruise-id="${c.id}">
      <div class="card-photo-wrap">
        <img src="${photoInfo.url}" alt="${c.title}" class="card-photo" loading="lazy" />
        <div class="card-photo-overlay"></div>
        <span class="photo-tag-left">${c.regionBadge}</span>
        ${cruisePhotoBurstHtml || `<span class="photo-tag-right tag-guru">-${c.pricing.savingsPct}% · &lt;$1k USD</span>`}
        <button type="button" class="photo-save-btn ${isSaved ? 'saved' : ''} btn-toggle-bm" data-dest-id="${c.id}">
          ${isSaved ? '⭐ Guardado' : '☆ Guardar'}
        </button>
        <button type="button" class="photo-pick-btn btn-pick-city-photo" data-photo-id="${photoInfo.photoId}" title="Elegir foto de esta región">
          📷 Elegir foto
        </button>
      </div>

      <div class="city-card-body">
        <div>
          <div class="city-title-row">
            <h3 class="city-name">${c.flag} ${c.title}</h3>
            <span class="city-code">${c.nights} Noches</span>
          </div>
          <p class="city-sub">${lineBadge} · Barco: <strong>${c.ship}</strong> · Zarpe: ${c.embarkCity}</p>
        </div>

        ${renderPromoCountdownHtml(c.id, c.pricing?.savingsPct || 0)}
        <a href="${exactUrl}" target="_blank" rel="noopener" class="cruise-price-hero" style="text-decoration:none; color:inherit;">
          <div>
            <div style="font-size:0.69rem; font-weight:800; color:var(--teal); text-transform:uppercase;">Puro Crucero por Adulto</div>
            <div style="font-size:1.28rem; font-weight:800; color:var(--text-main); line-height:1.15;">
              ${fmtUsd(c.pricing.adultUsd)} <span style="font-size:0.75rem; color:var(--text-secondary); font-weight:600;">p/p</span>
            </div>
            <div style="font-size:0.73rem; color:var(--text-secondary);">~${fmtMxn(c.pricing.adultMxn)} MXN p/p</div>
          </div>
          <div style="text-align:right;">
            <div style="font-size:0.68rem; font-weight:700; color:var(--teal-dark); text-transform:uppercase;">Total (${paxDesc})</div>
            <div style="font-size:1.05rem; font-weight:800; color:var(--teal-dark);">${fmtUsd(c.pricing.groupTotalUsd)}</div>
            <div style="font-size:0.72rem; color:var(--text-secondary);">~${fmtMxn(c.pricing.groupTotalMxn)} MXN</div>
          </div>
        </a>

        ${cruiseBargainHtml}
        ${cruiseThermoHtml}

        <div class="cruise-itinerary-box">
          <div>🗺️ <strong>Ruta:</strong> ${c.itinerary}</div>
          <div style="margin-top:3px;">🛏️ ${c.cabinType}${kidsCount > 0 ? ` · Niño est.: ${fmtUsd(c.pricing.childUsd)}` : ''}</div>
        </div>

        <div class="card-primary-cta-wrap">
          <a class="btn btn-gold btn-card-main-promo" href="${exactUrl}" target="_blank" rel="noopener">
            Ver esta promoción (${fmtUsd(c.pricing.adultUsd)}) →
          </a>
          <div class="card-extra-links">
            <a class="link-chip" href="${cruiseExp.airaloEsimUrl}" target="_blank" rel="noopener">📱 eSIM</a>
            <a class="link-chip" href="${cruiseExp.klookUrl}" target="_blank" rel="noopener">🎡 Tours</a>
            <button type="button" class="link-chip link-chip-share btn-share-cruise-wa" data-cruise-id="${c.id}">💬 WhatsApp</button>
            <a class="btn-flights-br" href="${c.links.flightToPortKiwiUrl || c.links.flightToPortGoogleUrl}" target="_blank" rel="noopener" style="text-decoration:none;">
              ✈️ ${state.origin}→${c.portAirport}
            </a>
          </div>
        </div>
      </div>
    </article>
  `;
}

function openFlightsAndSeparateModal(destId, slot) {
  const deal = findDealById(destId);
  if (!deal) return;

  const d = deal.destination;
  const pkg = getPackageBySlot(deal, slot);
  if (!pkg) return;

  const modal = document.getElementById('flightsCompareModal');
  const titleEl = document.getElementById('flightsModalTitle');
  const bodyEl = document.getElementById('flightsModalBody');

  const h = pkg.hotel || getSelectedHotelForDeal(deal);
  const fMode = getEffectiveFlightTripType(d);
  const isOw = fMode === 'oneway';
  const isRetOnly = fMode === 'return_only';
  const isOj = fMode === 'openjaw';
  const retFromCode = resolveOpenJawReturnCode(d.code, d.id);
  const retFromLabel = getCityShortLabelByIata(retFromCode);

  const f = isOw && pkg.oneWayFlight ? pkg.oneWayFlight : pkg.flight;
  const rawFlightOptions = (isOw || isRetOnly || isOj)
    ? (f ? [f] : [])
    : Array.isArray(pkg.flightOptions) && pkg.flightOptions.length > 0
    ? pkg.flightOptions
    : (f ? [f] : []);
  const p = pkg.pricing;
  const links = pkg.otaLinks || {};
  const origInfo = getDealFlightOriginInfo(deal, pkg);
  const destAirportCode = f?.destCode || d.code;
  const hotelName = h?.expediaHotelName || h?.name || (d.allInclusive ? 'Resort Todo Incluido' : `Hotel en ${d.hotelCityLabel || d.centerLabel || d.city}`);
  const paxTotal = Math.max(1, state.adults + state.childrenAges.length);

  const routeTxt = isRetOnly
    ? `${destAirportCode} → ${origInfo.code} (Solo vuelta)`
    : isOj
    ? `${origInfo.code}→${destAirportCode} + ${retFromCode}→${origInfo.code}`
    : isOw
    ? `${origInfo.code} → ${destAirportCode} (Solo ida)`
    : `${origInfo.code} ↔ ${destAirportCode} (${pkg.nights}d)`;

  const originBannerHtml = origInfo.matchesSelected
    ? `<div class="origin-verified-pill">✅ Saliendo de ${origInfo.shortCity} (${routeTxt})</div>`
    : `<div class="origin-warning-banner">⚠️ AVISO: Ruta con <strong>${origInfo.label}</strong> (${routeTxt}).</div>`;

  const flightRowsHtml = rawFlightOptions.length > 0
    ? rawFlightOptions
        .map((fo, i) => {
          const dispTotal = isRetOnly
            ? (p?.returnOnlyFlightTotalMxn || p?.oneWayFlightTotalMxn || fo.totalFamilyMxn)
            : isOj
            ? (p?.openJawFlightTotalMxn || fo.totalFamilyMxn)
            : isOw
            ? (p?.oneWayFlightTotalMxn || fo.totalFamilyMxn)
            : fo.totalFamilyMxn;
          const dispPerPax = dispTotal ? Math.round(dispTotal / paxTotal) : fo.perPersonMxn;
          const tag = i === 0
            ? '<span style="background:var(--teal-soft); color:var(--teal-dark); padding:2px 7px; border-radius:999px; font-size:0.66rem; font-weight:800;">MEJOR TARIFA</span>'
            : fo.isDirect
            ? '<span style="background:var(--accent-soft); color:var(--accent-hover); padding:2px 7px; border-radius:999px; font-size:0.66rem; font-weight:800;">DIRECTO</span>'
            : '';
          return `
            <div class="flight-opt-row">
              <div style="min-width:0;">
                <div style="font-size:0.84rem; font-weight:800; color:var(--text-main); display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
                  <span>✈️ ${fo.airline || 'Aerolínea'}</span>
                  ${tag}
                </div>
                <div style="font-size:0.74rem; color:var(--text-secondary); margin-top:2px;">
                  ${routeTxt} · ⏱️ ${fo.duration || 'Horario flexible'}
                </div>
              </div>
              <div style="text-align:right; flex-shrink:0;">
                <div style="font-size:0.96rem; font-weight:800; color:var(--teal-dark);">${fmtMxn(dispTotal)}</div>
                <div style="font-size:0.69rem; color:var(--text-secondary);">Total (${fmtMxn(dispPerPax)} p/p)</div>
              </div>
            </div>
          `;
        })
        .join('')
    : `<div style="font-size:0.8rem; color:var(--text-secondary); padding:6px 0;">Ruta ${routeTxt} (${d.connectivity || ''}).</div>`;

  titleEl.textContent = isRetOnly
    ? `✈️ Solo Vuelta — ${d.flag} ${d.city.split(',')[0]} → ${origInfo.code}`
    : isOj
    ? `✈️ Ida a ${d.city.split(',')[0]} + Vuelta desde ${retFromLabel.split('(')[0].trim()}`
    : isOw
    ? `✈️ Vuelo Solo Ida — ${d.flag} ${d.city}`
    : `✈️ Vuelos y Hoteles — ${d.flag} ${d.city} (${pkg.nights}d)`;

  const curCardRetVal = state.cardReturnFrom?.[d.id] || state.returnFromAirport || 'AUTO';
  const tripSwitchHtml = `
    <div style="display:grid; gap:7px; margin-bottom:10px;">
      <span style="font-size:0.73rem; font-weight:800; color:var(--text-secondary);">MODALIDAD DE BOLETO AÉREO:</span>
      <div class="flight-trip-pills-row">
        <button type="button" class="trip-type-pill ${fMode === 'roundtrip' ? 'active' : ''} js-fmodal-triptype" data-trip-type="roundtrip">🔄 Ida y vuelta</button>
        <button type="button" class="trip-type-pill ${fMode === 'oneway' ? 'active' : ''} js-fmodal-triptype" data-trip-type="oneway">➡️ Solo ida</button>
        <button type="button" class="trip-type-pill ${fMode === 'return_only' ? 'active' : ''} js-fmodal-triptype" data-trip-type="return_only">⬅️ Solo vuelta</button>
        <button type="button" class="trip-type-pill ${fMode === 'openjaw' ? 'active' : ''} js-fmodal-triptype" data-trip-type="openjaw">🔀 Vuelta otra ciudad</button>
      </div>
      ${
        isOj
          ? `<div style="display:flex; align-items:center; gap:7px; flex-wrap:wrap;">
               <label for="fmodalSelReturnCity" style="font-size:0.74rem; font-weight:800; color:var(--teal-dark);">🔙 Regresar desde:</label>
               <select id="fmodalSelReturnCity" class="clean-select" style="flex:1; min-height:35px; font-size:0.79rem; padding:5px 9px;">
                 ${buildReturnCitySelectOptionsHtml(curCardRetVal, destAirportCode)}
               </select>
             </div>`
          : ''
      }
    </div>
  `;

  const modeTag = isRetOnly ? 'Vuelta' : isOj ? 'Multidestino' : isOw ? 'Ida' : 'Redondo';

  bodyEl.innerHTML = `
    ${originBannerHtml}
    ${renderPriceDynamicDisclaimerHtml()}

    <div style="background:var(--bg-subtle); border:1px solid var(--border); border-radius:15px; padding:13px;">
      ${tripSwitchHtml}
      <div style="font-size:0.76rem; font-weight:800; color:var(--teal-dark); text-transform:uppercase; margin-bottom:8px;">
        ✈️ Ruta seleccionada: ${routeTxt}
      </div>
      <div style="display:grid; gap:7px; margin-bottom:11px;">
        ${flightRowsHtml}
      </div>
      <div style="display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:7px;">
        <a class="btn btn-gold" href="${links.kiwiFlightsUrl || links.exactFlightDealUrl}" target="_blank" rel="noopener" style="font-size:0.78rem;">🟢 Kiwi.com (${modeTag})</a>
        <a class="btn btn-green" href="${links.aviasalesFlightsUrl || links.exactFlightDealUrl}" target="_blank" rel="noopener" style="font-size:0.78rem;">🟦 Aviasales (${modeTag})</a>
        <a class="btn btn-soft" href="${links.skyscannerFlightsUrl}" target="_blank" rel="noopener" style="font-size:0.77rem;">🟦 Skyscanner (${modeTag})</a>
        <a class="btn btn-soft" href="${links.kayakFlightsUrl}" target="_blank" rel="noopener" style="font-size:0.77rem;">🟧 Kayak (${modeTag})</a>
        <a class="btn btn-soft" href="${links.tripFlightsUrl}" target="_blank" rel="noopener" style="font-size:0.77rem;">🟦 Trip.com (${modeTag})</a>
        <a class="btn btn-soft" href="${links.exactFlightDealUrl}" target="_blank" rel="noopener" style="font-size:0.77rem;">✈️ Google Flights</a>
      </div>
    </div>

    ${
      isDestFlightOnlyView(d)
        ? ''
        : `<div style="background:var(--bg-subtle); border:1px solid var(--border); border-radius:15px; padding:13px;">
            <div style="font-size:0.76rem; font-weight:800; color:var(--text-main); text-transform:uppercase; margin-bottom:7px;">
              🏨 Hotel Seleccionado: "${hotelName}" ${p ? `(${p.hotelRoomBaseMxn ? `${fmtMxn(p.hotelRoomBaseMxn)} + ${fmtMxn(p.hotelTaxesMxn)} imp.` : `${fmtMxn(p.hotelTotalMxn)} MXN`})` : ''}
            </div>
            <div style="display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:7px;">
              <a class="btn btn-gold" href="${links.hotellookUrl || links.bookingExactHotelUrl}" target="_blank" rel="noopener" style="font-size:0.78rem;">🏨 Hotellook</a>
              <a class="btn btn-blue" href="${links.bookingExactHotelUrl}" target="_blank" rel="noopener" style="font-size:0.77rem;">🔷 Booking.com</a>
              <a class="btn btn-soft" href="${links.hotelesComUrl}" target="_blank" rel="noopener" style="font-size:0.77rem;">🟥 Hoteles.com</a>
              <a class="btn btn-soft" href="${links.expediaStandaloneHotelUrl}" target="_blank" rel="noopener" style="font-size:0.77rem;">🟨 Expedia Hotel</a>
            </div>
          </div>`
    }

    ${renderExperiencesStepHtml(d, false)}
  `;

  bodyEl.querySelectorAll('.js-fmodal-triptype').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!state.onlyFlightsView && d.category !== 'northern_europe_flights') {
        state.onlyFlightsView = true;
      }
      setFlightTripType(btn.dataset.tripType);
      openFlightsAndSeparateModal(destId, slot);
    });
  });
  bodyEl.querySelector('#fmodalSelReturnCity')?.addEventListener('change', (e) => {
    state.cardReturnFrom[d.id] = e.target.value;
    renderPage();
    openFlightsAndSeparateModal(destId, slot);
  });
  bodyEl.querySelectorAll('a[target="_blank"]').forEach((aEl) => {
    aEl.addEventListener('click', notifyDynamicPriceOnClick);
  });

  modal.classList.add('open');
}

/**
 * ESCÁNER TRANSVERSAL: TOP 3 OFERTAS IMPERDIBLES EN TODO NOMAD (SIN IMPORTAR LOS DÍAS)
 * - Selección 1: ✈️ Vuelo Imperdible (mayor caída % vs promedio histórico de vuelo en cualquier duración)
 * - Selección 2: 🏨 Hotel / Resort Imperdible (mayor ahorro % en estancia + vuelo en cualquier duración)
 * - Selección 3: 🌟 Promoción Extraordinaria (mejor ganga restante entre paquetes y cruceros <$1,000 USD)
 */
function computeTop3UnmissableDeals() {
  const effAdults = Math.max(1, Number(state.adults) || 2);
  const effKids = state.childrenAges || [];
  const seatedPax = Math.max(1, effAdults + effKids.filter((a) => Number(a) >= 2).length);
  const groupFactor = Math.max(0.55, (effAdults + effKids.length * 0.62) / 2);

  const flightCandidates = [];
  const hotelPkgCandidates = [];
  const promoCandidates = [];

  const curOriginUpper = String(state.origin || 'BJX').toUpperCase();
  const allModes = Object.keys(state.dealsByMode || {});
  for (const modeKey of allModes) {
    for (const deal of state.dealsByMode[modeKey] || []) {
      const d = deal?.destination;
      if (!d || String(d.code || '').toUpperCase() === curOriginUpper) continue;
      ensureClientLinksOnDeal(deal);

      for (const slot of ['short', 'long']) {
        const pkg = getPackageBySlot(deal, slot);
        const p = pkg?.pricing;
        if (!pkg || !p) continue;

        const nightsNum = pkg.nights || getSlotNightsForDest(d, slot);
        const dateRangeShort = pkg.startDate ? formatShortRange(pkg.startDate, pkg.endDate) : '';
        const durationLabel = `${nightsNum} días${dateRangeShort ? ` · ${dateRangeShort}` : ''}`;

        // 1) Evaluar como VUELO IMPERDIBLE (sin importar días)
        const flTotal = Number(p.flightTotalMxn) || 0;
        if (flTotal > 0) {
          const histFlTotal = Math.round(getHistoricalFlightPerPaxBenchmarkMxn(d) * seatedPax);
          const flDiffPct = histFlTotal > 0 ? Math.round(((histFlTotal - flTotal) / histFlTotal) * 100) : 0;
          if (flDiffPct >= 15) {
            flightCandidates.push({
              kind: 'flight',
              pillClass: '',
              pillLabel: '✈️ Vuelo imperdible',
              destId: d.id,
              mode: d.category,
              slot,
              flag: d.flag || '✈️',
              title: (d.city || '').split(',')[0],
              subtitle: `${pkg.flight?.airline || d.airlinesHint || 'Vuelo redondo'} · ${state.origin}↔${d.code}`,
              durationLabel,
              diffPct: flDiffPct,
              priceMxn: flTotal,
              priceFormatted: `${fmtMxn(flTotal)} MXN`,
              normalFormatted: fmtMxn(histFlTotal)
            });
          }
        }

        // 2) Evaluar como HOTEL / PAQUETE IMPERDIBLE (para destinos con hotel/resort, sin importar días)
        if (d.category !== 'northern_europe_flights' && !d.flightOnlyFocus) {
          const bundleMxn = Number(p.estimatedBundlePackageMxn) || 0;
          if (bundleMxn > 0) {
            const base2Ad =
              pkg.guru?.historicalNormalFamilyMxn ||
              ((slot === 'long'
                ? d.baselinePerAdult7N || d.baselinePerAdult14N || 22500
                : d.baselinePerAdult4N || d.baselinePerAdult10N || 15200) * 2);
            const histPkgMxn = Math.round(base2Ad * groupFactor);
            const pkgDiffPct = histPkgMxn > 0 ? Math.round(((histPkgMxn - bundleMxn) / histPkgMxn) * 100) : 0;
            const hObj = pkg.hotel || getSelectedHotelForDeal(deal);
            const hotelShort = (hObj?.name || (d.allInclusive ? 'Resort Todo Incluido' : 'Hotel céntrico'))
              .replace(/All[\s-]?Inclusive|Resort\s*&\s*Spa/gi, '')
              .trim()
              .slice(0, 32);

            if (pkgDiffPct >= 15) {
              const cand = {
                kind: 'hotel_pkg',
                pillClass: 'is-hotel',
                pillLabel: d.allInclusive ? '🏖️ Resort + Vuelo imperdible' : '🏨 Hotel + Vuelo imperdible',
                destId: d.id,
                mode: d.category,
                slot,
                flag: d.flag || '🏨',
                title: (d.city || '').split(',')[0],
                subtitle: `🏨 ${hotelShort}`,
                durationLabel,
                diffPct: pkgDiffPct,
                priceMxn: bundleMxn,
                priceFormatted: `${fmtMxn(bundleMxn)} MXN`,
                normalFormatted: fmtMxn(histPkgMxn)
              };
              hotelPkgCandidates.push(cand);
              promoCandidates.push({
                ...cand,
                kind: 'extra_promo',
                pillClass: 'is-promo',
                pillLabel: '🌟 Promo extraordinaria'
              });
            }
          }
        }
      }
    }
  }

  // 3) Evaluar también Cruceros <$1,000 USD para la 3ª casilla de Promoción Extraordinaria
  for (const rawC of state.cruisesCatalog || []) {
    const c = recomputeCruiseForTravelers(rawC);
    const pct = Math.round(Number(c?.pricing?.savingsPct) || 0);
    if (pct >= 20 && c.pricing.adultUsd < 1000) {
      const origUsd =
        c.pricing.regularAdultUsd ||
        c.pricing.listAdultUsd ||
        Math.round(c.pricing.adultUsd / Math.max(0.45, 1 - pct / 100));
      promoCandidates.push({
        kind: 'cruise_promo',
        pillClass: 'is-promo',
        pillLabel: '🚢 Promo extraordinaria',
        cruiseId: c.id,
        destId: c.id,
        mode: 'cruises_u1000',
        slot: 'short',
        flag: c.flag || '🚢',
        title: c.title,
        subtitle: `${c.lineName} · ${c.ship}`,
        durationLabel: `${c.nights} noches · Crucero`,
        diffPct: pct,
        priceMxn: c.pricing.groupTotalMxn,
        priceFormatted: `${fmtUsd(c.pricing.adultUsd)} p/p`,
        normalFormatted: `${fmtUsd(origUsd)} p/p`
      });
    }
  }

  flightCandidates.sort((a, b) => b.diffPct - a.diffPct || a.priceMxn - b.priceMxn);
  hotelPkgCandidates.sort((a, b) => b.diffPct - a.diffPct || a.priceMxn - b.priceMxn);
  promoCandidates.sort((a, b) => b.diffPct - a.diffPct || a.priceMxn - b.priceMxn);

  const usedIds = new Set();
  const picks = [];

  const pick1 = flightCandidates.find((x) => !usedIds.has(x.destId));
  if (pick1) {
    usedIds.add(pick1.destId);
    picks.push(pick1);
  }

  const pick2 = hotelPkgCandidates.find((x) => !usedIds.has(x.destId));
  if (pick2) {
    usedIds.add(pick2.destId);
    picks.push(pick2);
  }

  const pick3 =
    promoCandidates.find((x) => !usedIds.has(x.destId)) ||
    flightCandidates.find((x) => !usedIds.has(x.destId));
  if (pick3) {
    usedIds.add(pick3.destId);
    picks.push({
      ...pick3,
      pillClass: 'is-promo',
      pillLabel: pick3.kind === 'cruise_promo' ? '🚢 Promo extraordinaria' : '🌟 Promo extraordinaria'
    });
  }

  return picks.slice(0, 3);
}

function openUnmissablePick(item) {
  if (!item) return;
  if (item.kind === 'cruise_promo' && item.cruiseId) {
    state.onlyFlightsView = false;
    state.mode = 'cruises_u1000';
    state.filter = 'ALL';
    state.deepLinkedDestId = item.cruiseId;
    renderPage();
    setTimeout(() => {
      document.querySelector(`[data-card-cruise-id="${item.cruiseId}"]`)?.scrollIntoView({
        behavior: 'smooth',
        block: 'center'
      });
    }, 120);
    return;
  }

  if (item.kind === 'flight') {
    state.mode = item.mode;
    state.cardSelectedSlot[item.destId] = item.slot;
    renderPage();
    openFlightsAndSeparateModal(item.destId, item.slot);
    return;
  }

  state.onlyFlightsView = false;
  state.mode = item.mode;
  state.cardSelectedSlot[item.destId] = item.slot;
  renderPage();
  openPromoCheckoutModal(item.destId, item.slot);
}

function maybeNotifyConsentedUnmissableDeal(forceImmediate = false) {
  const banner = document.getElementById('unmissableAlertBanner');
  if (!state.unmissableConsent) {
    if (banner) banner.style.display = 'none';
    return;
  }

  const top3 = computeTop3UnmissableDeals();
  if (!top3.length) return;
  const best = [...top3].sort((a, b) => b.diffPct - a.diffPct)[0];
  if (!best || best.diffPct < 20) return;

  const sig = `${best.destId}_${best.slot}_${best.diffPct}`;
  if (!forceImmediate && state.unmissableNotifiedSignature === sig) return;
  state.unmissableNotifiedSignature = sig;

  if (banner) {
    banner.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
        <div style="font-size:0.72rem; font-weight:900; color:#ea580c; text-transform:uppercase;">
          🔔 Alerta autorizada · Oferta imperdible (-${best.diffPct}%)
        </div>
        <button type="button" id="btnCloseUnmissablePush" style="border:none; background:transparent; cursor:pointer; font-weight:900; color:var(--text-secondary); padding:0 4px;">✕</button>
      </div>
      <div style="font-size:0.88rem; font-weight:800; color:var(--text-main); margin-top:3px;">
        ${best.flag} ${best.title} (${best.durationLabel}) → <span style="color:#9a3412;">${best.priceFormatted}</span>
      </div>
      <div style="font-size:0.74rem; color:var(--text-secondary); margin-top:2px;">
        Normalmente cuesta <s>${best.normalFormatted}</s> · No la dejes pasar.
      </div>
      <div style="display:flex; gap:7px; margin-top:8px;">
        <button type="button" class="unmissable-open-btn" id="btnOpenConsentedPushDeal">Ver promoción imperdible →</button>
      </div>
    `;
    banner.style.display = 'block';
    banner.querySelector('#btnCloseUnmissablePush')?.addEventListener('click', () => {
      banner.style.display = 'none';
    });
    banner.querySelector('#btnOpenConsentedPushDeal')?.addEventListener('click', () => {
      banner.style.display = 'none';
      openUnmissablePick(best);
    });
  }

  if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
    try {
      new Notification(`🔥 Oferta Imperdible en Nomad (-${best.diffPct}%)`, {
        body: `${best.title} (${best.durationLabel}) por ${best.priceFormatted} (normal ${best.normalFormatted}).`,
        icon: './icons/nomad-v12-192.png'
      });
    } catch (_) {}
  }
}

async function setUnmissableAlertsConsent(enable, { askBrowserPermission = true, announce = true } = {}) {
  state.unmissableConsent = Boolean(enable);
  localStorage.setItem('nomad_unmissable_consent', state.unmissableConsent ? 'granted' : 'revoked');

  const chk = document.getElementById('chkWelcomeUnmissableConsent');
  if (chk) chk.checked = state.unmissableConsent;

  if (state.unmissableConsent && askBrowserPermission && typeof Notification !== 'undefined') {
    if (Notification.permission === 'default') {
      try {
        await Notification.requestPermission();
      } catch (_) {}
    }
  }

  renderTopRecommendation();

  if (state.unmissableConsent) {
    if (announce) {
      showToast('🔔 Consentimiento activado: Nomad te sugerirá vuelos, hoteles y promos imperdibles');
    }
    maybeNotifyConsentedUnmissableDeal(true);
  } else {
    const banner = document.getElementById('unmissableAlertBanner');
    if (banner) banner.style.display = 'none';
    if (announce) {
      showToast('🔕 Avisos automáticos de ofertas imperdibles desactivados');
    }
  }
}

function renderTopRecommendation() {
  const area = document.getElementById('topRecommendationArea');
  if (!area) return;

  const top3 = computeTop3UnmissableDeals();
  if (!top3.length) {
    area.innerHTML = '';
    return;
  }

  const consentBtnHtml = state.unmissableConsent
    ? `<button type="button" class="unmissable-consent-pill granted" id="btnToggleUnmissableConsent" title="Toca para pausar los avisos automáticos">
         ✅ Avisos activos
       </button>`
    : `<button type="button" class="unmissable-consent-pill" id="btnToggleUnmissableConsent" title="Autorizar a Nomad para avisarte cuando salga una promoción extraordinaria">
         🔔 Activar avisos
       </button>`;

  const cardsGridHtml = state.unmissableCollapsed
    ? ''
    : `<div class="unmissable-top3-grid">
         ${top3
           .map(
             (item, idx) => `
               <div class="unmissable-card" data-unmissable-idx="${idx}">
                 <div>
                   <div class="unmissable-card-top">
                     <span class="unmissable-type-pill ${item.pillClass}">${item.pillLabel}</span>
                     <span class="unmissable-pct-badge">🔥 -${item.diffPct}%</span>
                   </div>
                   <div class="unmissable-dest-title" style="margin-top:6px;">
                     ${item.flag} ${item.title}
                   </div>
                   <div class="unmissable-meta-line">
                     🗓️ <strong>${item.durationLabel}</strong> · ${item.subtitle}
                   </div>
                 </div>

                 <div>
                   ${renderPromoCountdownHtml(item.cruiseId || `${item.destId}_${item.slot}`, item.diffPct || 0, { compact: true })}
                   <div class="unmissable-price-row">
                     <span class="unmissable-price-now">${item.priceFormatted}</span>
                     <span class="unmissable-price-old">Normal <s>${item.normalFormatted}</s></span>
                   </div>
                   <div class="unmissable-card-actions" style="margin-top:7px;">
                     <button type="button" class="unmissable-open-btn js-open-unmissable" data-idx="${idx}">
                       No dejar pasar →
                     </button>
                     <button type="button" class="unmissable-share-mini js-share-unmissable" data-idx="${idx}" title="Compartir esta oferta imperdible por WhatsApp">
                       📤
                     </button>
                   </div>
                 </div>
               </div>
             `
           )
           .join('')}
       </div>`;

  area.innerHTML = `
    <section class="unmissable-top3-showcase" aria-label="Top 3 ofertas imperdibles sin importar los días">
      <div class="unmissable-top3-header">
        <div class="unmissable-top3-title-col">
          <div class="unmissable-top3-title">
            <span>🔥 3 Ofertas Imperdibles de Hoy</span>
            <span style="font-size:0.7rem; font-weight:800; background:#fde68a; color:#78350f; padding:2px 8px; border-radius:999px;">Sin importar los días</span>
          </div>
          <div class="unmissable-top3-sub">
            El mejor vuelo, hotel y promoción extraordinaria detectados en toda la app que no puedes dejar perder.
          </div>
        </div>
        <div class="unmissable-top3-ctrls">
          <button type="button" class="unmissable-consent-pill granted" id="btnShareTop3WhatsAppNow" style="background:#16a34a; color:#ffffff; border-color:#15803d;" title="Enviar las 3 ofertas imperdibles de hoy a tu Estado o Grupo de WhatsApp">
            💬 Compartir las 3 en WhatsApp
          </button>
          ${consentBtnHtml}
          <button type="button" class="unmissable-collapse-btn" id="btnCollapseUnmissableTop3">
            ${state.unmissableCollapsed ? 'Mostrar 3 ▾' : 'Ocultar ▴'}
          </button>
        </div>
      </div>
      ${cardsGridHtml}
    </section>
  `;

  area.querySelector('#btnShareTop3WhatsAppNow')?.addEventListener('click', () => {
    const campaign = buildViralCampaignTextsFromTop3();
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(campaign.whatsappMsg)}`, '_blank', 'noopener');
  });

  area.querySelector('#btnToggleUnmissableConsent')?.addEventListener('click', () => {
    setUnmissableAlertsConsent(!state.unmissableConsent, { askBrowserPermission: true, announce: true });
  });

  area.querySelector('#btnCollapseUnmissableTop3')?.addEventListener('click', () => {
    state.unmissableCollapsed = !state.unmissableCollapsed;
    renderTopRecommendation();
  });

  area.querySelectorAll('.js-open-unmissable').forEach((btn) => {
    btn.addEventListener('click', () => {
      const pick = top3[Number(btn.dataset.idx)];
      openUnmissablePick(pick);
    });
  });

  area.querySelectorAll('.js-share-unmissable').forEach((btn) => {
    btn.addEventListener('click', () => {
      const pick = top3[Number(btn.dataset.idx)];
      if (!pick) return;
      if (pick.kind === 'cruise_promo' && pick.cruiseId) {
        shareCruiseQuickByWhatsApp(pick.cruiseId);
      } else {
        shareDealQuickByWhatsApp(pick.destId, pick.slot);
      }
    });
  });
}

function launchCardMiniOta(destId, slot, otaKey) {
  const deal = findDealById(destId);
  if (!deal) return;
  const d = deal.destination;
  const pkg = getPackageBySlot(deal, slot) || getPackageBySlot(deal, 'short');
  if (!pkg) return;
  if (!verifyOriginBeforeLaunch(deal, pkg)) return;

  const links = pkg.otaLinks || {};
  const isFlightOnly = isDestFlightOnlyView(d);
  const isLowCostFlight = /\b(Viva|Volaris|Frontier|Spirit|Jetstar)\b/i.test(pkg.flight?.airline || '');
  const approxMxn = isFlightOnly
    ? (pkg.pricing?.flightTotalMxn || 9500)
    : (pkg.pricing?.estimatedBundlePackageMxn || 16000);

  notifyDynamicPriceOnClick();
  recordOutboundAffiliateRedirect(otaKey, d.city, approxMxn);

  if (otaKey === 'kiwi') {
    window.open(links.kiwiFlightsUrl || links.exactFlightDealUrl, '_blank', 'noopener');
    return;
  }
  if (otaKey === 'aviasales') {
    window.open(links.aviasalesFlightsUrl || links.exactFlightDealUrl, '_blank', 'noopener');
    return;
  }
  if (otaKey === 'hotellook') {
    window.open(links.hotellookUrl || links.bookingExactHotelUrl, '_blank', 'noopener');
    return;
  }

  if (isFlightOnly) {
    const flMap = {
      hoteles: links.hotelesComUrl,
      trip: links.tripFlightsUrl,
      expedia: links.expediaFlightsUrl,
      despegar: links.despegarFlightsUrl,
      skyscanner: links.skyscannerFlightsUrl,
      kayak: links.kayakFlightsUrl,
      booking: links.bookingFlightsUrl
    };
    const u = flMap[otaKey] || links.kiwiFlightsUrl || links.exactFlightDealUrl;
    if (u) window.open(u, '_blank', 'noopener');
    return;
  }

  if (otaKey === 'hoteles') {
    window.open(links.hotelesComUrl, '_blank', 'noopener');
  } else if (otaKey === 'trip') {
    window.open(links.tripPackageUrl, '_blank', 'noopener');
  } else if (otaKey === 'expedia') {
    if (isLowCostFlight) {
      openPromoCheckoutModal(destId, slot);
    } else {
      window.open(links.expediaDirectHotelPackageUrl || links.expediaPackageUrl, '_blank', 'noopener');
    }
  } else if (otaKey === 'despegar') {
    window.open(links.despegarPackageUrl, '_blank', 'noopener');
  } else if (otaKey === 'skyscanner') {
    window.open(links.skyscannerFlightsUrl, '_blank', 'noopener');
  } else if (otaKey === 'kayak') {
    window.open(links.kayakFlightsUrl, '_blank', 'noopener');
  } else if (otaKey === 'booking') {
    window.open(links.bookingExactHotelUrl, '_blank', 'noopener');
  }
}

function renderDealsGrid(cards, extraBudgetCruises = []) {
  const grid = document.getElementById('dealsGrid');

  if (cards.length === 0 && extraBudgetCruises.length === 0 && state.filter === 'BOOKMARKS') {
    grid.innerHTML = `
      <div style="grid-column:1 / -1; background:var(--bg-surface); border:1.5px dashed var(--border-strong); border-radius:18px; padding:26px; text-align:center;">
        <div style="font-size:1.5rem;">⭐</div>
        <div style="font-weight:800; color:var(--text-main); margin-top:6px;">Aún no tienes viajes guardados</div>
        <div style="font-size:0.83rem; color:var(--text-secondary); margin-top:4px;">Toca <strong>☆ Guardar</strong> en cualquier tarjeta para conservarla aquí.</div>
      </div>
    `;
    return;
  }

  if (cards.length === 0 && extraBudgetCruises.length === 0 && state.maxBudgetMxn > 0) {
    grid.innerHTML = `
      <div style="grid-column:1 / -1; background:var(--bg-surface); border:1.5px dashed var(--border-strong); border-radius:18px; padding:26px 20px; text-align:center;">
        <div style="font-size:1.6rem;">💸</div>
        <div style="font-weight:800; color:var(--text-main); margin-top:6px;">
          No hay viajes por debajo de ${fmtMxn(state.maxBudgetMxn)} MXN en esta vista
        </div>
        <div style="font-size:0.83rem; color:var(--text-secondary); margin-top:5px;">
          Prueba buscar en todas las secciones de Nomad, activar <strong>✈️ Solo vuelo</strong> o elegir un tope un poco mayor.
        </div>
        <div style="display:flex; justify-content:center; gap:8px; flex-wrap:wrap; margin-top:14px;">
          ${
            !state.budgetCrossAllModes
              ? `<button type="button" class="btn btn-gold" id="btnEmptyBudgetAllWorld" style="font-size:0.8rem;">🌍 Buscar en Todo Nomad hasta ${fmtMxn(state.maxBudgetMxn)}</button>`
              : ''
          }
          ${
            !state.onlyFlightsView
              ? `<button type="button" class="btn btn-soft" id="btnEmptyBudgetFlightsOnly" style="font-size:0.8rem;">✈️ Ver Solo vuelos dentro de ${fmtMxn(state.maxBudgetMxn)}</button>`
              : ''
          }
          <button type="button" class="btn btn-soft" id="btnEmptyBudgetReset" style="font-size:0.8rem;">💸 Ver todos los precios</button>
        </div>
      </div>
    `;
    grid.querySelector('#btnEmptyBudgetAllWorld')?.addEventListener('click', () => {
      state.budgetCrossAllModes = true;
      renderPage();
    });
    grid.querySelector('#btnEmptyBudgetFlightsOnly')?.addEventListener('click', () => {
      toggleSoloVueloGlobalMode(true);
    });
    grid.querySelector('#btnEmptyBudgetReset')?.addEventListener('click', () => {
      state.maxBudgetMxn = 0;
      renderPage();
    });
    return;
  }

  const aiGuestFactor = (state.adults + state.childrenAges.length * 0.45) / 2;

  grid.innerHTML = cards
    .map((deal) => {
      const d = deal.destination;
      const isFlightOnly = isDestFlightOnlyView(d);
      const fMode = getEffectiveFlightTripType(d);
      const isOw = fMode === 'oneway';
      const isRetOnly = fMode === 'return_only';
      const isOj = fMode === 'openjaw';
      const isSingleLeg = isOw || isRetOnly;
      const retFromCode = resolveOpenJawReturnCode(d.code, d.id);
      const retFromCityShort = getCityShortLabelByIata(retFromCode).split('(')[0].trim();

      const selSlot =
        state.maxBudgetMxn > 0 && !state.cardSelectedSlot[d.id]
          ? getBestSlotAndPriceWithinBudget(deal, state.maxBudgetMxn).slot
          : getCardSlot(d.id);
      const shortDaysNum = getSlotNightsForDest(d, 'short');
      const longDaysNum = getSlotNightsForDest(d, 'long');
      const pkgShort = getPackageBySlot(deal, 'short');
      const pkgLong = getPackageBySlot(deal, 'long');
      const activePkg = isSingleLeg ? (pkgShort || pkgLong) : selSlot === 'long' ? (pkgLong || pkgShort) : (pkgShort || pkgLong);
      const isSaved = state.bookmarkedIds.includes(d.id);
      const isDeepFocus = state.deepLinkedDestId === d.id;
      const origInfo = getDealFlightOriginInfo(deal, activePkg);
      const destAirportCode = activePkg?.flight?.destCode || d.code;
      const photoUrl = getCityPhotoUrl(d.id);
      const paxCount = Math.max(1, state.adults + state.childrenAges.length);

      const cardThermo = computePriceThermometer(deal, activePkg, selSlot);
      const thermoHtml = renderPriceThermometerHtml(cardThermo, false);
      const bargainStripHtml = renderBargainCalloutHtml(cardThermo, 25);
      const diffPct = cardThermo?.diffPct || 0;
      const bargainCardClass = diffPct >= 25
        ? 'is-mega-bargain'
        : diffPct >= 15
        ? 'is-good-bargain'
        : '';
      const photoBurstHtml = renderPhotoDiscountBurstHtml(diffPct, 25);

      let bottomLeftBadge = photoBurstHtml || (
        isRetOnly
          ? `<span class="photo-tag-right tag-guru">⬅️ Solo Vuelta</span>`
          : isOj
          ? `<span class="photo-tag-right tag-guru">🔀 Vuelta desde ${retFromCode}</span>`
          : isOw
          ? `<span class="photo-tag-right tag-guru">➡️ Vuelo Solo Ida</span>`
          : isFlightOnly
          ? `<span class="photo-tag-right tag-guru">🔄 Vuelo Ida y Vuelta</span>`
          : d.allInclusive
          ? `<span class="photo-tag-right tag-guru">🍹 Todo Incluido</span>`
          : d.coupleOnly
          ? `<span class="photo-tag-right tag-historic">🇯🇵 ${shortDaysNum} y ${longDaysNum} días</span>`
          : d.cbxHack
          ? `<span class="photo-tag-right tag-guru">🇺🇸 Hotel en San Diego</span>`
          : `<span class="photo-tag-right tag-normal">📍 ${d.centerLabel || 'Zona Turística'}</span>`
      );

      const routeCodeBadge = isRetOnly
        ? `${destAirportCode} → ${origInfo.code}`
        : isOj
        ? `${origInfo.code}→${destAirportCode} · ${retFromCode}→${origInfo.code}`
        : isOw
        ? `${origInfo.code} → ${destAirportCode}`
        : `${origInfo.code} ↔ ${destAirportCode}`;

      const modeRightPill = isRetOnly
        ? 'Solo vuelta'
        : isOj
        ? `Regreso vía ${retFromCode}`
        : isOw
        ? 'Solo ida'
        : isFlightOnly
        ? 'Ida y vuelta'
        : 'Precio real';

      const originNoticeHtml = origInfo.matchesSelected
        ? `<div class="origin-verified-pill">
             <span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">✅ ${isRetOnly ? `Regresa a ${origInfo.shortCity} (${routeCodeBadge})` : `Saliendo de ${origInfo.shortCity} (${routeCodeBadge})`}</span>
             <span style="flex-shrink:0; font-weight:700;">${modeRightPill}</span>
           </div>`
        : `<div class="origin-warning-banner">
             ⚠️ AVISO: Ruta con <strong>${origInfo.label}</strong> (${routeCodeBadge})
           </div>`;

      const shortDatesTxt = pkgShort?.startDate ? `${formatShortRange(pkgShort.startDate, pkgShort.endDate)}` : 'Ver fechas';
      const longDatesTxt = pkgLong?.startDate ? `${formatShortRange(pkgLong.startDate, pkgLong.endDate)}` : 'Ver fechas';
      const rangeParts = shortDatesTxt.split('–');
      const owDateOnlyTxt = activePkg?.startDate ? (rangeParts[0] || '').trim() : 'Ver salida';
      const retDateOnlyTxt = activePkg?.endDate ? (rangeParts[1] || rangeParts[0] || '').trim() : owDateOnlyTxt;

      const shortVal = isOj
        ? pkgShort?.pricing?.openJawFlightTotalMxn
        : isFlightOnly
        ? pkgShort?.pricing?.flightTotalMxn
        : pkgShort?.pricing?.estimatedBundlePackageMxn;
      const longVal = isOj
        ? pkgLong?.pricing?.openJawFlightTotalMxn
        : isFlightOnly
        ? pkgLong?.pricing?.flightTotalMxn
        : pkgLong?.pricing?.estimatedBundlePackageMxn;
      const owVal = activePkg?.pricing?.oneWayFlightTotalMxn || activePkg?.pricing?.flightTotalMxn;
      const retOnlyVal = activePkg?.pricing?.returnOnlyFlightTotalMxn || owVal;
      const shortPp = shortVal ? Math.round(shortVal / paxCount) : null;
      const longPp = longVal ? Math.round(longVal / paxCount) : null;
      const singleVal = isRetOnly ? retOnlyVal : owVal;
      const singlePp = singleVal ? Math.round(singleVal / paxCount) : null;

      const dualBoxesHtml = isSingleLeg
        ? `<div class="dual-pkg-grid" style="grid-template-columns:1fr;">
             <button type="button" class="pkg-tab-box selected" data-dest-id="${d.id}" data-slot="short">
               <div class="pkg-days-label">
                 <span>${isRetOnly ? `⬅️ Solo Vuelta (${destAirportCode} → ${origInfo.code})` : `➡️ Solo Ida (${origInfo.code} → ${destAirportCode})`}</span>
                 ${singlePp ? `<span style="font-weight:700; font-size:0.68rem;">${fmtMxn(singlePp)} p/p</span>` : ''}
               </div>
               <div class="pkg-price-val">${singleVal ? fmtMxn(singleVal) : 'Cotizar'}</div>
               <div class="pkg-date-sub">🗓️ ${isRetOnly ? `Regreso: ${retDateOnlyTxt} · Hacia ${origInfo.code}` : `Salida: ${owDateOnlyTxt} · Sin regreso`}</div>
             </button>
           </div>`
        : `<div class="dual-pkg-grid">
             <button type="button" class="pkg-tab-box ${selSlot === 'short' ? 'selected' : ''}" data-dest-id="${d.id}" data-slot="short">
               <div class="pkg-days-label">
                 <span>${isOj ? `Ida+Otra ${shortDaysNum}d` : isFlightOnly ? `Vuelo ${shortDaysNum}d` : `${shortDaysNum} Días`}</span>
                 ${shortPp ? `<span style="font-weight:700; font-size:0.65rem;">${fmtMxn(shortPp)} p/p</span>` : ''}
               </div>
               <div class="pkg-price-val">${shortVal ? fmtMxn(shortVal) : 'Cotizar'}</div>
               <div class="pkg-date-sub">🗓️ ${shortDatesTxt}</div>
             </button>

             <button type="button" class="pkg-tab-box ${selSlot === 'long' ? 'selected' : ''}" data-dest-id="${d.id}" data-slot="long">
               <div class="pkg-days-label">
                 <span>${isOj ? `Ida+Otra ${longDaysNum}d` : isFlightOnly ? `Vuelo ${longDaysNum}d` : `${longDaysNum} Días`}</span>
                 ${longPp ? `<span style="font-weight:700; font-size:0.65rem;">${fmtMxn(longPp)} p/p</span>` : ''}
               </div>
               <div class="pkg-price-val">${longVal ? fmtMxn(longVal) : 'Cotizar'}</div>
               <div class="pkg-date-sub">🗓️ ${longDatesTxt}</div>
             </button>
           </div>`;

      const f = (isOw && activePkg?.oneWayFlight) ? activePkg.oneWayFlight : activePkg?.flight;
      const h = activePkg?.hotel || getSelectedHotelForDeal(deal);
      const displayHotelName = h?.name || h?.expediaHotelName;
      const resortsList = getAvailableResortsForDeal(deal);
      const activeResortIdx = resortsList.findIndex(r => r.name === h?.name);
      const effIdx = activeResortIdx >= 0 ? activeResortIdx : 0;
      const activeDaysNum = selSlot === 'long' ? longDaysNum : shortDaysNum;

      let hotelDisplayHtml = '';
      if (isFlightOnly) {
        hotelDisplayHtml = `
          <div class="clean-summary-lines">
            <div class="summary-line">
              ${
                isOj
                  ? `🛫 <strong>Ida:</strong> ${origInfo.code} → ${destAirportCode} · 🛬 <strong>Vuelta:</strong> ${retFromCityShort} (${retFromCode}) → ${origInfo.code}`
                  : isRetOnly
                  ? `⬅️ <strong>Ruta de regreso:</strong> ${d.city.split(',')[0]} (${destAirportCode}) → ${origInfo.label}`
                  : `✈️ <strong>Aerolínea:</strong> ${f ? `${f.airline} (${routeCodeBadge}) · ${f.stops}` : d.airlinesHint}`
              }
            </div>
            <div class="summary-line">
              ${
                isOj
                  ? `🔀 <strong>Multidestino:</strong> Puedes cambiar la ciudad de regreso arriba o al abrir`
                  : isRetOnly
                  ? `🎟️ <strong>Modalidad:</strong> Boleto sencillo únicamente de regreso`
                  : isOw
                  ? `🎟️ <strong>Modalidad:</strong> Boleto sencillo solo de ida`
                  : `🏨 <strong>Con hotel opcional:</strong> ${activePkg?.pricing?.estimatedBundlePackageMxn ? `${fmtMxn(activePkg.pricing.estimatedBundlePackageMxn)} total (${displayHotelName || 'Hotel céntrico'})` : 'Ver hoteles disponibles'}`
              }
            </div>
          </div>
        `;
      } else if (d.allInclusive) {
        const resortSelectOpts = resortsList
          .map((r, idx) => {
            const tag = idx === 0 ? '💰 Mejor precio calidad: ' : '';
            const ao = r.adultsOnly ? ' [Solo Adultos]' : '';
            const approxPkg = activePkg?.pricing?.flightTotalMxn
              ? ` · Total ${activeDaysNum}d: ${fmtMxn(
                  Math.round(activePkg.pricing.flightTotalMxn + r.nightlyMxn * activeDaysNum * state.rooms * (r.adultsOnly ? state.adults / 2 : aiGuestFactor))
                )}`
              : ` · ${fmtMxn(r.nightlyMxn)}/noche`;
            return `<option value="${idx}" ${idx === effIdx ? 'selected' : ''}>${tag}${r.name} (${r.stars || 5}★ · ${r.rating}/5)${ao}${approxPkg}</option>`;
          })
          .join('');

        const resortChipsHtml = resortsList.length > 1
          ? `<div class="ai-resorts-chips">
               ${resortsList
                 .map((r, idx) => {
                   const shortLabel = (r.name || r.expediaHotelName)
                     .replace(/All[\s-]?Inclusive|Todo\s+Incluido|Resort\s*&\s*Spa|Resort|Cancun|Cancún|Los\s+Cabos|Cabo\s+San\s+Lucas|-/gi, '')
                     .replace(/\s+/g, ' ')
                     .trim()
                     .slice(0, 22);
                   return `<button type="button" class="ai-resort-chip ${idx === effIdx ? 'active' : ''}" data-dest-id="${d.id}" data-hidx="${idx}">
                     ${shortLabel || r.name.slice(0, 20)} (${r.rating}★)
                   </button>`;
                 })
                 .join('')}
             </div>`
          : '';

        hotelDisplayHtml = `
          <div class="all-inclusive-box">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
              <span style="font-weight:800; color:var(--teal-dark); font-size:0.72rem; text-transform:uppercase;">
                🍹 ${resortsList.length > 1 ? `${resortsList.length} Resorts Seleccionados` : 'Resort Todo Incluido'}
              </span>
              ${h?.adultsOnly ? `<span style="background:var(--accent); color:#fff; font-size:0.63rem; font-weight:800; padding:2px 7px; border-radius:999px;">Solo Adultos</span>` : ''}
            </div>
            <div style="margin-top:3px; font-weight:700; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
              🏨 ${displayHotelName ? `${displayHotelName} (${h.stars || 5}★)` : 'Resort Todo Incluido'}
            </div>
            ${resortChipsHtml}
            ${resortsList.length > 1 ? `<select class="ai-resort-select" data-dest-id="${d.id}">${resortSelectOpts}</select>` : ''}
            <div style="font-size:0.74rem; color:var(--text-secondary); margin-top:5px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
              ✈️ ${f ? `${f.airline} (${origInfo.code}↔${destAirportCode}) · ${f.stops}` : d.connectivity}
            </div>
          </div>
        `;
      } else {
        const hotelZonePrefix = d.cbxHack ? 'San Diego, EE.UU.: ' : '';
        const cardHotTxt = activePkg?.pricing
          ? activePkg.pricing.hotelRoomBaseMxn
            ? ` (${fmtMxn(activePkg.pricing.hotelRoomBaseMxn)} + ${fmtMxn(activePkg.pricing.hotelTaxesMxn)} imp.)`
            : ` (${fmtMxn(activePkg.pricing.hotelTotalMxn)} imp. incl.)`
          : '';
        hotelDisplayHtml = `
          <div class="clean-summary-lines">
            <div class="summary-line">
              ✈️ <strong>Vuelo:</strong> ${f ? `${f.airline} · ${f.stops}${activePkg?.pricing ? ` (${fmtMxn(activePkg.pricing.flightTotalMxn)})` : ''}` : d.connectivity}
            </div>
            <div class="summary-line">
              🏨 <strong>Hotel:</strong> ${hotelZonePrefix}${displayHotelName ? `${displayHotelName}${cardHotTxt}` : `Hotel en ${d.hotelCityLabel || d.centerLabel || 'Centro'}`}
            </div>
          </div>
        `;
      }

      const activeMainVal = isSingleLeg
        ? singleVal
        : isOj
        ? activePkg?.pricing?.openJawFlightTotalMxn
        : isFlightOnly
        ? activePkg?.pricing?.flightTotalMxn
        : activePkg?.pricing?.estimatedBundlePackageMxn;
      const activePriceLabel = activeMainVal ? ` (${fmtMxn(activeMainVal)})` : '';

      const otaHeaderTxt = isRetOnly
        ? '✈️ Comprar vuelo solo vuelta en:'
        : isOj
        ? `✈️ Vuelo ida + regreso vía ${retFromCode} en:`
        : isOw
        ? '✈️ Comprar vuelo solo ida en:'
        : isFlightOnly
        ? '✈️ Comparar vuelo redondo en:'
        : '📦 Armar paquete en:';

      const otaMiniButtonsHtml = isFlightOnly
        ? `
            <button type="button" class="ota-mini-btn btn-ota-mini" data-dest-id="${d.id}" data-slot="${selSlot}" data-ota="kiwi"><span class="ota-sq" style="background:#16a34a;"></span><span>Kiwi.com</span></button>
            <button type="button" class="ota-mini-btn btn-ota-mini" data-dest-id="${d.id}" data-slot="${selSlot}" data-ota="aviasales"><span class="ota-sq" style="background:#0284c7;"></span><span>Aviasales</span></button>
            <button type="button" class="ota-mini-btn btn-ota-mini" data-dest-id="${d.id}" data-slot="${selSlot}" data-ota="skyscanner"><span class="ota-sq" style="background:#0369a1;"></span><span>Skyscanner</span></button>
            <button type="button" class="ota-mini-btn btn-ota-mini" data-dest-id="${d.id}" data-slot="${selSlot}" data-ota="kayak"><span class="ota-sq" style="background:#ea580c;"></span><span>Kayak</span></button>
            <button type="button" class="ota-mini-btn btn-ota-mini" data-dest-id="${d.id}" data-slot="${selSlot}" data-ota="trip"><span class="ota-sq" style="background:#2563eb;"></span><span>Trip.com</span></button>
            <button type="button" class="ota-mini-btn btn-ota-mini" data-dest-id="${d.id}" data-slot="${selSlot}" data-ota="expedia"><span class="ota-sq" style="background:#eab308;"></span><span>Expedia</span></button>
          `
        : `
            <button type="button" class="ota-mini-btn btn-ota-mini" data-dest-id="${d.id}" data-slot="${selSlot}" data-ota="kiwi"><span class="ota-sq" style="background:#16a34a;"></span><span>Kiwi Vuelo</span></button>
            <button type="button" class="ota-mini-btn btn-ota-mini" data-dest-id="${d.id}" data-slot="${selSlot}" data-ota="hotellook"><span class="ota-sq" style="background:#0d9488;"></span><span>Hotellook</span></button>
            <button type="button" class="ota-mini-btn btn-ota-mini" data-dest-id="${d.id}" data-slot="${selSlot}" data-ota="aviasales"><span class="ota-sq" style="background:#0284c7;"></span><span>Aviasales</span></button>
            <button type="button" class="ota-mini-btn btn-ota-mini" data-dest-id="${d.id}" data-slot="${selSlot}" data-ota="booking"><span class="ota-sq" style="background:#003b95;"></span><span>Booking</span></button>
            <button type="button" class="ota-mini-btn btn-ota-mini" data-dest-id="${d.id}" data-slot="${selSlot}" data-ota="trip"><span class="ota-sq" style="background:#2563eb;"></span><span>Trip.com</span></button>
            <button type="button" class="ota-mini-btn btn-ota-mini" data-dest-id="${d.id}" data-slot="${selSlot}" data-ota="expedia"><span class="ota-sq" style="background:#eab308;"></span><span>Expedia</span></button>
          `;

      const otaMiniBoxHtml = `
        <div class="ota-mini-box">
          <div class="ota-mini-header">
            <span>${otaHeaderTxt}</span>
            <span>${isRetOnly ? `${destAirportCode}→${origInfo.code}` : isOw ? `${origInfo.code}→${destAirportCode}` : `${activeDaysNum}d · ${origInfo.code}`}</span>
          </div>
          <div class="ota-mini-grid">
            ${otaMiniButtonsHtml}
          </div>
        </div>
      `;

      const primaryBtnText = isRetOnly
        ? `⬅️ Comprar vuelo de vuelta${activePriceLabel} →`
        : isOj
        ? `🔀 Ver vuelo ida + regreso vía ${retFromCode}${activePriceLabel} →`
        : isOw
        ? `➡️ Comprar vuelo de ida${activePriceLabel} →`
        : isFlightOnly
        ? `✈️ Ir a este vuelo barato${activePriceLabel} →`
        : `Ver esta oferta real de ${activeDaysNum}d${activePriceLabel} →`;

      return `
        <article class="city-card ${bargainCardClass} ${isDeepFocus ? 'deep-link-focus' : ''}" data-card-dest-id="${d.id}">
          <div class="card-photo-wrap">
            <img src="${photoUrl}" alt="${d.city}" class="card-photo" loading="lazy" />
            <div class="card-photo-overlay"></div>
            <span class="photo-tag-left">${d.badge}</span>
            ${bottomLeftBadge}
            <button type="button" class="photo-save-btn ${isSaved ? 'saved' : ''} btn-toggle-bm" data-dest-id="${d.id}">
              ${isSaved ? '⭐ Guardado' : '☆ Guardar'}
            </button>
            <button type="button" class="photo-pick-btn btn-pick-city-photo" data-photo-id="${d.id}" title="Elegir entre 8 fotos para ${d.city}">
              📷 Elegir foto
            </button>
          </div>

          <div class="city-card-body">
            <div>
              <div class="city-title-row">
                <h3 class="city-name">${d.flag} ${d.city}</h3>
                <span class="city-code">${routeCodeBadge}</span>
              </div>
              <p class="city-sub">${isOj ? `Ida a ${d.city.split(',')[0]} y vuelta desde ${retFromCityShort}` : isRetOnly ? `Vuelo sencillo de regreso hacia ${origInfo.label}` : (d.subtitle || d.connectivity)}</p>
            </div>

            ${originNoticeHtml}
            ${renderPromoCountdownHtml(`${d.id}_${selSlot}`, diffPct)}
            ${dualBoxesHtml}
            ${bargainStripHtml}
            ${thermoHtml}
            ${hotelDisplayHtml}

            <div class="card-primary-cta-wrap">
              <button type="button" class="btn btn-gold btn-card-main-promo btn-open-exact-promo" data-dest-id="${d.id}" data-slot="${selSlot}">
                ${primaryBtnText}
              </button>

              ${otaMiniBoxHtml}

              <div class="card-extra-links">
                <button type="button" class="link-chip btn-open-dates" data-dest-id="${d.id}" data-days="${activeDaysNum}">📅 Fechas</button>
                <button type="button" class="link-chip btn-open-vpn" data-dest-id="${d.id}">🌐 Países</button>
                <button type="button" class="link-chip link-chip-share btn-share-deal-wa" data-dest-id="${d.id}" data-slot="${selSlot}">💬 WhatsApp</button>
                <button type="button" class="btn-flights-br btn-open-flights-br" data-dest-id="${d.id}" data-slot="${selSlot}">
                  ✈️ Vuelos
                </button>
              </div>
            </div>
          </div>
        </article>
      `;
    })
    .join('');

  grid.querySelectorAll('.pkg-tab-box').forEach((box) => {
    box.addEventListener('click', () => {
      state.cardSelectedSlot[box.dataset.destId] = box.dataset.slot;
      renderPage();
    });
  });

  grid.querySelectorAll('.ai-resort-select').forEach((sel) => {
    sel.addEventListener('change', (e) => {
      state.cardSelectedHotelIdx[sel.dataset.destId] = Number(e.target.value) || 0;
      renderPage();
    });
  });

  grid.querySelectorAll('.ai-resort-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      state.cardSelectedHotelIdx[chip.dataset.destId] = Number(chip.dataset.hidx) || 0;
      renderPage();
    });
  });

  grid.querySelectorAll('.btn-open-exact-promo').forEach((btn) => {
    btn.addEventListener('click', () => {
      openPromoCheckoutModal(btn.dataset.destId, btn.dataset.slot);
    });
  });

  grid.querySelectorAll('.btn-ota-mini').forEach((btn) => {
    btn.addEventListener('click', () => {
      launchCardMiniOta(btn.dataset.destId, btn.dataset.slot, btn.dataset.ota);
    });
  });

  grid.querySelectorAll('.btn-open-flights-br').forEach((btn) => {
    btn.addEventListener('click', () => {
      openFlightsAndSeparateModal(btn.dataset.destId, btn.dataset.slot);
    });
  });

  grid.querySelectorAll('.btn-share-deal-wa').forEach((btn) => {
    btn.addEventListener('click', () => {
      shareDealQuickByWhatsApp(btn.dataset.destId, btn.dataset.slot);
    });
  });

  grid.querySelectorAll('.btn-toggle-bm').forEach((btn) => {
    btn._bmBound = true;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleDealBookmark(btn.dataset.destId);
    });
  });

  grid.querySelectorAll('.btn-pick-city-photo').forEach((btn) => {
    btn._photoBound = true;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      openCityPhotoPickerModal(btn.dataset.photoId);
    });
  });

  grid.querySelectorAll('.btn-open-dates').forEach((btn) => {
    btn.addEventListener('click', () => openCheapestDatesModal(btn.dataset.destId, Number(btn.dataset.days) || 4));
  });

  grid.querySelectorAll('.btn-open-vpn').forEach((btn) => {
    btn.addEventListener('click', () => openVpnCompareModal(btn.dataset.destId));
  });

  if (extraBudgetCruises.length > 0) {
    const kidsCount = state.childrenAges.length;
    const paxDesc = `${state.adults} Adulto${state.adults > 1 ? 's' : ''}${kidsCount > 0 ? ` + ${kidsCount} Niño${kidsCount > 1 ? 's' : ''}` : ''}`;
    const cruisesHtml = extraBudgetCruises.map((c) => buildCruiseCardHtml(c, paxDesc, kidsCount)).join('');
    grid.insertAdjacentHTML('beforeend', cruisesHtml);
    bindCruiseCardActionsIn(grid);
  }
}

function getAllSavedPackageCards() {
  const allSavedMap = new Map();
  for (const m of Object.keys(state.dealsByMode)) {
    for (const x of state.dealsByMode[m] || []) {
      allSavedMap.set(x.destination.id, x);
    }
  }
  const bmDests = state.destinations.filter(d => state.bookmarkedIds.includes(d.id));
  return bmDests.map((dest) => {
    if (allSavedMap.has(dest.id)) {
      const item = allSavedMap.get(dest.id);
      item.destination = { ...item.destination, ...dest };
      ensureClientLinksOnDeal(item);
      return item;
    }
    return buildFallbackCardForDest(dest);
  });
}

function renderSavedTripsView() {
  const area = document.getElementById('topRecommendationArea');
  const grid = document.getElementById('dealsGrid');

  const savedPackages = getAllSavedPackageCards();
  const savedCruises = (state.cruisesCatalog || [])
    .filter(c => state.bookmarkedIds.includes(c.id))
    .map(recomputeCruiseForTravelers);

  const showPackages = state.filter !== 'SAVED_CRUISES';
  const showCruises = state.filter !== 'SAVED_PACKAGES';

  const visiblePackages = showPackages ? savedPackages : [];
  const visibleCruises = showCruises ? savedCruises : [];
  const totalSaved = savedPackages.length + savedCruises.length;
  const totalVisible = visiblePackages.length + visibleCruises.length;

  const kidsCount = state.childrenAges.length;
  const paxDesc = `${state.adults} Adulto${state.adults > 1 ? 's' : ''}${kidsCount > 0 ? ` + ${kidsCount} Niño${kidsCount > 1 ? 's' : ''}` : ''}`;

  area.innerHTML = `
    <div class="saved-section-banner">
      <div style="min-width:0; flex:1;">
        <div style="font-size:0.74rem; font-weight:800; color:var(--teal); text-transform:uppercase;">
          ⭐ MIS VIAJES GUARDADOS EN NOMAD (${totalSaved})
        </div>
        <div style="font-size:0.86rem; color:var(--text-secondary); margin-top:3px; line-height:1.38;">
          ${
            totalSaved > 0
              ? `Tienes <strong>${savedPackages.length} paquete${savedPackages.length === 1 ? '' : 's'}</strong> y <strong>${savedCruises.length} crucero${savedCruises.length === 1 ? '' : 's'}</strong> guardados para <strong>${paxDesc}</strong>.`
              : `Toca <strong>☆ Guardar</strong> en cualquier destino o crucero para conservarlo aquí.`
          }
        </div>
      </div>
      ${
        totalSaved > 0
          ? `<button type="button" class="btn btn-soft" id="btnClearAllSavedTrips" style="font-size:0.77rem; min-height:38px;">
               🗑️ Limpiar lista
             </button>`
          : ''
      }
    </div>
  `;

  area.querySelector('#btnClearAllSavedTrips')?.addEventListener('click', () => {
    state.bookmarkedIds = [];
    localStorage.setItem('chisparo_roam_bookmarks', JSON.stringify([]));
    updateSavedTripsBadges();
    renderRecommendationPills();
    renderPage();
    showToast('🗑️ Se limpió tu lista de viajes guardados');
  });

  if (totalVisible === 0) {
    grid.innerHTML = `
      <div style="grid-column:1 / -1; background:var(--bg-surface); border:1.5px dashed var(--border-strong); border-radius:20px; padding:28px 20px; text-align:center;">
        <div style="font-size:2rem;">⭐</div>
        <div style="font-weight:800; color:var(--text-main); font-size:1.05rem; margin-top:6px;">
          ${totalSaved === 0 ? 'Aún no has guardado ningún viaje' : 'No tienes viajes guardados en este filtro'}
        </div>
        <div style="font-size:0.83rem; color:var(--text-secondary); margin-top:5px; max-width:440px; margin-left:auto; margin-right:auto; line-height:1.42;">
          Explora las promociones de EE.UU., Canadá, Cancún/Cabos, Europa, Japón o Cruceros y toca <strong>"☆ Guardar"</strong> para compararlos aquí.
        </div>
        <div style="display:flex; justify-content:center; gap:8px; flex-wrap:wrap; margin-top:14px;">
          <button type="button" class="btn btn-gold" id="btnEmptyJumpPackages" style="font-size:0.81rem;">✈️ Explorar Viajes Vuelo+Hotel</button>
          <button type="button" class="btn btn-soft" id="btnEmptyJumpCruises" style="font-size:0.81rem;">🚢 Explorar Cruceros &lt;$1,000 USD</button>
        </div>
      </div>
    `;
    grid.querySelector('#btnEmptyJumpPackages')?.addEventListener('click', () => switchSection('usa_4n'));
    grid.querySelector('#btnEmptyJumpCruises')?.addEventListener('click', () => switchSection('cruises_u1000'));
    return;
  }

  renderDealsGrid(visiblePackages, visibleCruises);
}

function renderPage() {
  syncNavigationTabsUI();
  updateOriginSelectorUI();
  updateTopDaysButtonsLabels();
  updateFamilyButtonLabel();
  updateJapanPersistentTabBadge();
  updateNorthEuropePersistentTabBadge();
  updateHourlyStatusBadge();

  if (state.mode === 'saved_trips') {
    renderBudgetExplorerBar(null);
    renderTrustedBookmarksBar([]);
    renderSavedTripsView();
    return;
  }

  if (state.mode === 'cruises_u1000' && !(state.maxBudgetMxn > 0 && state.budgetCrossAllModes)) {
    renderTrustedBookmarksBar([]);
    renderCruisesView();
    return;
  }

  const cards = getCardsForCurrentView();
  const extraBudgetCruises =
    state.maxBudgetMxn > 0 && state.budgetCrossAllModes && !state.onlyFlightsView
      ? getMatchingCruisesForBudgetMxn(state.maxBudgetMxn)
      : [];
  renderBudgetExplorerBar(cards.length + extraBudgetCruises.length);
  renderTrustedBookmarksBar(cards);
  renderTopRecommendation(cards);
  renderDealsGrid(cards, extraBudgetCruises);
}

async function openCheapestDatesModal(destId, preferredDays = 4) {
  state.activeModalDestId = destId;
  const dest = state.destinations.find(d => d.id === destId);
  if (!dest) return;

  const modal = document.getElementById('cheapestDatesModal');
  document.getElementById('cheapestModalTitle').textContent = `📅 Fechas — ${dest.flag} ${dest.city}`;

  const deal = (state.dealsByMode[dest.category] || []).find(x => x.destination.id === destId);
  const longDays = getSlotNightsForDest(dest, 'long');
  const shortDays = getSlotNightsForDest(dest, 'short');
  const pkg = deal ? getPackageBySlot(deal, preferredDays >= longDays ? 'long' : 'short') : null;
  const ym = pkg?.startDate ? pkg.startDate.slice(0, 7) : null;

  const monthSel = document.getElementById('modalMonthSelect');
  if (ym && [...monthSel.options].some(o => o.value === ym)) {
    monthSel.value = ym;
  }

  const nightsSel = document.getElementById('modalNightsSelect');
  if (dest.category === 'northern_europe_flights' || dest.flightOnlyFocus) {
    nightsSel.innerHTML = `
      <option value="8">Vuelo 8 Días (Mínimo Europa del Norte)</option>
      <option value="10">Vuelo 10 Días (Europa del Norte)</option>
    `;
  } else if (dest.category === 'europe_guru') {
    nightsSel.innerHTML = `
      <option value="7">Paquete 7 Días (Europa)</option>
      <option value="10">Paquete 10 Días (Europa)</option>
    `;
  } else if (dest.coupleOnly || (dest.minNights && dest.minNights >= 10)) {
    nightsSel.innerHTML = `
      <option value="10">Paquete 10 Días (Japón)</option>
      <option value="14">Paquete 14 Días (Japón)</option>
    `;
  } else {
    nightsSel.innerHTML = `
      <option value="4">Paquete 4 Días</option>
      <option value="7">Paquete 7 Días</option>
    `;
  }
  const effDays = dest.minNights && preferredDays < dest.minNights ? dest.minNights : preferredDays;
  nightsSel.value = [...nightsSel.options].some(o => Number(o.value) === effDays) ? String(effDays) : String(shortDays);

  modal.classList.add('open');
  await runModalCheapestScan();
}

async function runModalCheapestScan() {
  const destId = state.activeModalDestId;
  const dest = state.destinations.find(d => d.id === destId);
  if (!dest) return;

  const monthYm = document.getElementById('modalMonthSelect').value;
  let nights = Number(document.getElementById('modalNightsSelect').value) || getSlotNightsForDest(dest, 'short');
  if (dest.minNights && nights < dest.minNights) {
    nights = dest.minNights;
    document.getElementById('modalNightsSelect').value = String(nights);
  }
  const dayPref = document.getElementById('modalDayPref').value;
  const body = document.getElementById('cheapestModalBody');
  const btn = document.getElementById('btnReRunCheapestModal');

  const savedDeal = (state.dealsByMode[dest.category] || []).find(x => x.destination.id === destId);
  const selHotel = savedDeal ? getSelectedHotelForDeal(savedDeal) : null;
  const exactHotelName = selHotel?.name || '';

  if (state.isStaticCloud) {
    const [yr, mo] = monthYm.split('-').map(Number);
    const sampleDays = [6, 13, 20, 27];
    const cardsHtml = sampleDays
      .map((dayNum, idx) => {
        const s = `${yr}-${String(mo).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
        const e = addDays(s, nights);
        const links = buildClientOtaLinks({
          origin: state.origin,
          destination: dest,
          startDate: s,
          endDate: e,
          adults: state.adults,
          childrenAges: state.childrenAges,
          rooms: state.rooms,
          hotelName: exactHotelName,
          bookingDirectUrl: selHotel?.bookingDirectUrl || '',
          expediaHotelId: selHotel?.expediaHotelId || '',
          tripType: isOneWayFlightView(dest) ? 'oneway' : 'roundtrip'
        });
        return `
          <div class="flex-option ${idx === 1 ? 'winner' : ''}">
            <strong>📅 Semana ${idx + 1}: ${formatShortRange(s, e)} (${nights} días)</strong>
            ${exactHotelName ? `<div style="font-size:0.76rem; color:var(--text-secondary);">🏨 ${exactHotelName}</div>` : ''}
            <div style="display:flex; gap:6px; margin-top:6px;">
              <a class="btn btn-gold" style="flex:1; padding:8px; font-size:0.76rem;" href="${links.tripPackageUrl}" target="_blank" rel="noopener">Trip Paq</a>
              <a class="btn btn-soft" style="flex:1; padding:8px; font-size:0.76rem;" href="${links.exactFlightDealUrl}" target="_blank" rel="noopener">Vuelo</a>
              <a class="btn btn-soft" style="flex:1; padding:8px; font-size:0.76rem;" href="${links.bookingExactHotelUrl}" target="_blank" rel="noopener">Hotel</a>
            </div>
          </div>
        `;
      })
      .join('');
    body.innerHTML = `<div class="flex-list">${cardsHtml}</div>`;
    return;
  }

  btn.disabled = true;
  body.innerHTML = `<div style="padding:16px; text-align:center; color:var(--text-secondary);">⏳ Buscando las fechas más económicas de ${nights} días hacia ${dest.city}...</div>`;

  try {
    const res = await fetch('./api/scan-flexible-dates', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        destinationId: destId,
        origin: state.origin,
        flexMode: 'month',
        monthYm,
        nights,
        dayPref,
        adults: state.adults,
        childrenAges: state.childrenAges,
        rooms: state.rooms,
        posCountry: state.posCountry
      })
    });
    const data = await res.json();
    if (!data.ok) throw new Error(data.error);

    const rep = data.report;
    const hName = rep.referenceHotel?.name || exactHotelName;
    const optionsHtml = rep.windows
      .filter(w => w.ok)
      .map(
        (w) => `
        <div class="flex-option ${w.isCheapest ? 'winner' : ''}">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <strong>${w.isCheapest ? '🏆 ' : ''}${w.label}</strong>
            ${w.isCheapest ? `<span style="font-size:0.7rem; font-weight:800; color:var(--teal);">MÁS ECONÓMICO</span>` : `<span style="font-size:0.72rem; color:var(--accent);">+${fmtMxn(w.diffVsCheapestMxn)}</span>`}
          </div>
          <div style="font-size:1.18rem; font-weight:800; color:var(--teal-dark);">${fmtMxn(w.estimatedBundlePackageMxn)} MXN</div>
          <div style="font-size:0.75rem; color:var(--text-secondary);">✈️ ${w.airline || ''} + 🏨 ${hName}</div>
          <div style="display:flex; gap:6px; margin-top:6px;">
            <a class="btn btn-gold" style="flex:1; padding:8px; font-size:0.75rem;" href="${w.links.tripPackageUrl}" target="_blank" rel="noopener">Paquete</a>
            <a class="btn btn-soft" style="flex:1; padding:8px; font-size:0.75rem;" href="${w.links.exactFlightDealUrl}" target="_blank" rel="noopener">Vuelo</a>
            <a class="btn btn-soft" style="flex:1; padding:8px; font-size:0.75rem;" href="${w.links.bookingHotelUrl || w.links.exactHotelPricesUrl}" target="_blank" rel="noopener">Hotel</a>
          </div>
        </div>
      `
      )
      .join('');
    body.innerHTML = `<div class="flex-list">${optionsHtml || '<p>Prueba otro mes arriba.</p>'}</div>`;
  } catch (err) {
    body.innerHTML = `<p style="color:var(--accent);">❌ ${err.message}</p>`;
  } finally {
    btn.disabled = false;
  }
}

async function openVpnCompareModal(destId) {
  const dest = state.destinations.find(d => d.id === destId);
  if (!dest) return;

  const modal = document.getElementById('vpnCompareModal');
  const body = document.getElementById('vpnModalBody');
  document.getElementById('vpnModalTitle').textContent = `🌐 Portales por País — ${dest.flag} ${dest.city}`;
  modal.classList.add('open');

  const deal = (state.dealsByMode[dest.category] || []).find(x => x.destination.id === destId);
  const selSlot = getCardSlot(destId);
  const pkg = deal ? getPackageBySlot(deal, selSlot) : null;
  const fallbackNights = getSlotNightsForDest(dest, selSlot);
  const sDate = pkg?.startDate || addDays(new Date().toISOString().slice(0, 10), 40);
  const eDate = pkg?.endDate || addDays(sDate, fallbackNights);
  const exactHotelName = pkg?.hotel?.name || deal?.hotels?.selectedHotel?.name || '';
  const exactDirectUrl = pkg?.hotel?.bookingDirectUrl || deal?.hotels?.selectedHotel?.bookingDirectUrl || '';
  const exactHotelId = pkg?.hotel?.expediaHotelId || deal?.hotels?.selectedHotel?.expediaHotelId || '';

  if (state.isStaticCloud) {
    const cards = POS_MARKETS_CLIENT.map((m) => {
      const links = buildClientOtaLinks({
        origin: state.origin,
        destination: dest,
        startDate: sDate,
        endDate: eDate,
        adults: state.adults,
        childrenAges: state.childrenAges,
        rooms: state.rooms,
        posCountry: m.countryCode,
        hotelName: exactHotelName,
        bookingDirectUrl: exactDirectUrl,
        expediaHotelId: exactHotelId,
        tripType: isOneWayFlightView(dest) ? 'oneway' : 'roundtrip'
      });
      return `
        <div class="flex-option">
          <div style="font-weight:800;">${m.flag} ${m.name}</div>
          <div style="font-size:0.75rem; color:var(--text-secondary);">${m.freeVpnTip}</div>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px; margin-top:6px;">
            <a class="btn btn-gold" style="padding:8px; font-size:0.75rem;" href="${links.tripPackageUrl}" target="_blank" rel="noopener">🟦 Trip ${m.countryCode}</a>
            <a class="btn btn-soft" style="padding:8px; font-size:0.75rem;" href="${links.expediaPackageUrl}" target="_blank" rel="noopener">🟨 Expedia ${m.countryCode}</a>
            <a class="btn btn-soft" style="padding:8px; font-size:0.75rem;" href="${links.skyscannerFlightsUrl}" target="_blank" rel="noopener">🟦 Sky ${m.countryCode}</a>
            <a class="btn btn-soft" style="padding:8px; font-size:0.75rem;" href="${links.bookingHotelUrl}" target="_blank" rel="noopener">🔷 Booking ${m.countryCode}</a>
          </div>
        </div>
      `;
    }).join('');
    body.innerHTML = `<div class="flex-list">${cards}</div>`;
    return;
  }

  body.innerHTML = `<div style="padding:16px; text-align:center;">⏳ Comparando precios en 5 países...</div>`;
  try {
    const res = await fetch('./api/scan-pos-arbitrage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        destinationId: destId,
        origin: state.origin,
        startDate: sDate,
        endDate: eDate,
        adults: state.adults,
        childrenAges: state.childrenAges,
        rooms: state.rooms,
        hotelStayMxn: pkg?.pricing?.hotelTotalMxn || 0
      })
    });
    const data = await res.json();
    if (!data.ok) throw new Error(data.error);
    const rep = data.report;
    const cards = rep.markets
      .filter(m => m.ok)
      .map(
        (m, idx) => `
        <div class="flex-option ${idx === 0 ? 'winner' : ''}">
          <div style="font-weight:800;">${idx === 0 ? '🏆 ' : ''}${m.flag} ${m.countryName}</div>
          <div style="font-size:1.15rem; font-weight:800; color:var(--teal-dark);">${fmtMxn(m.flightTotalMxn)} MXN (Vuelo)</div>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px; margin-top:6px;">
            <a class="btn btn-gold" style="padding:8px; font-size:0.75rem;" href="${m.links.tripPackageUrl}" target="_blank" rel="noopener">🟦 Trip ${m.countryCode}</a>
            <a class="btn btn-soft" style="padding:8px; font-size:0.75rem;" href="${m.links.expediaPackageUrl}" target="_blank" rel="noopener">🟨 Expedia ${m.countryCode}</a>
            <a class="btn btn-soft" style="padding:8px; font-size:0.75rem;" href="${m.links.skyscannerFlightsUrl}" target="_blank" rel="noopener">🟦 Sky ${m.countryCode}</a>
            <a class="btn btn-soft" style="padding:8px; font-size:0.75rem;" href="${m.links.bookingHotelUrl}" target="_blank" rel="noopener">🔷 Booking ${m.countryCode}</a>
          </div>
        </div>
      `
      )
      .join('');
    body.innerHTML = `<div class="flex-list">${cards}</div>`;
  } catch (err) {
    body.innerHTML = `<p style="color:var(--accent);">❌ ${err.message}</p>`;
  }
}

function startLiveBatchScan() {
  if (state.mode === 'cruises_u1000' || state.mode === 'saved_trips') {
    renderPage();
    return;
  }
  if (state.isStaticCloud) {
    pollHourlyOffersUpdate(false);
    return;
  }

  const anchorStart = getSelectedAnchorDateOrNull();
  const isJapMode = state.mode === 'japan_couple';
  const isNorthEurMode = state.mode === 'northern_europe_flights';
  const isEurMode = state.mode === 'europe_guru';
  const defNights = isJapMode
    ? (state.focusSlot === 'long' ? 14 : 10)
    : isNorthEurMode
    ? (state.focusSlot === 'long' ? 10 : 8)
    : isEurMode
    ? (state.focusSlot === 'long' ? 10 : 7)
    : (state.focusSlot === 'long' ? 7 : 4);
  if (state.activeEventSource) state.activeEventSource.close();

  const banner = document.getElementById('scanBanner');
  const titleEl = document.getElementById('scanStatusTitle');
  const countEl = document.getElementById('scanStatusCount');
  const fillEl = document.getElementById('scanProgressFill');
  const btn = document.getElementById('btnScanNow');

  banner.classList.add('visible');
  fillEl.style.width = '8%';
  titleEl.textContent =
    state.mode === 'northern_europe_flights'
      ? `❄️ Buscando en vivo los vuelos más baratos (8 y 10 días) a Islandia, Escocia y Noruega desde ${state.origin}...`
      : `🔍 Consultando tarifas reales desde ${state.origin}...`;
  countEl.textContent = '';
  btn.disabled = true;

  const qs = new URLSearchParams({
    category: state.mode,
    origin: state.origin,
    autoCheapest: state.dateSelection === 'AUTO' ? 'true' : 'false',
    adults: String(isJapMode ? 2 : state.adults),
    childrenAges: isJapMode ? '' : state.childrenAges.join(','),
    rooms: String(isJapMode ? 1 : state.rooms),
    posCountry: state.posCountry
  });
  if (anchorStart) {
    qs.set('startDate', anchorStart);
    qs.set('endDate', addDays(anchorStart, defNights));
  }

  const es = new EventSource(`./api/scan-stream?${qs.toString()}`);
  state.activeEventSource = es;

  es.addEventListener('progress', (ev) => {
    const prog = JSON.parse(ev.data);
    const pct = Math.round((prog.completed / Math.max(1, prog.total)) * 100);
    fillEl.style.width = `${pct}%`;
    countEl.textContent = `${prog.completed}/${prog.total}`;

    const arr = state.dealsByMode[state.mode] || [];
    for (const deal of prog.latest || []) {
      const idx = arr.findIndex(x => x.destination.id === deal.destination.id);
      if (idx >= 0) arr[idx] = deal;
      else arr.push(deal);
    }
    state.dealsByMode[state.mode] = arr;
    renderPage();
  });

  es.addEventListener('done', (ev) => {
    const payload = JSON.parse(ev.data);
    state.dealsByMode[state.mode] = payload.results || state.dealsByMode[state.mode];
    fillEl.style.width = '100%';
    titleEl.textContent =
      state.mode === 'northern_europe_flights'
        ? '✅ ¡Vuelos más baratos (8 y 10 días) a Islandia, Escocia y Noruega actualizados!'
        : '✅ ¡Precios verídicos actualizados!';
    btn.disabled = false;
    es.close();
    state.activeEventSource = null;
    renderPage();
    setTimeout(() => banner.classList.remove('visible'), 3000);
  });

  es.addEventListener('error', () => {
    btn.disabled = false;
    es.close();
    state.activeEventSource = null;
    banner.classList.remove('visible');
  });
}

function buildCleanAppOnlyWhatsAppUrl() {
  const cleanText = `Nomad\n${PUBLIC_MOBILE_URL}`;
  return `https://api.whatsapp.com/send?text=${encodeURIComponent(cleanText)}`;
}

async function forceClearCacheAndReloadLogo() {
  try {
    if ('serviceWorker' in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map(r => r.unregister()));
    }
    if ('caches' in window) {
      const keys = await caches.keys();
      await Promise.all(keys.map(k => caches.delete(k)));
    }
  } catch (_) {}
  window.location.href = `${window.location.pathname}?nomad=v20&install=1&t=${Date.now()}`;
}

async function shareOrEasyAddAppToPhone() {
  if (state.deferredInstallPrompt) {
    state.deferredInstallPrompt.prompt();
    await state.deferredInstallPrompt.userChoice.catch(() => {});
    state.deferredInstallPrompt = null;
    return;
  }

  if (navigator.share) {
    try {
      await navigator.share({
        title: 'Nomad',
        url: PUBLIC_EASY_INSTALL_URL
      });
      return;
    } catch (_) {}
  }

  openInstallModal(true);
}

function openInstallModal(forcePreviewCover = false) {
  if (!forcePreviewCover && state.deferredInstallPrompt) {
    state.deferredInstallPrompt.prompt();
    state.deferredInstallPrompt.userChoice.then(() => {
      state.deferredInstallPrompt = null;
    });
    return;
  }

  const modal = document.getElementById('installModal');
  const body = document.getElementById('installModalBody');
  const qrImgUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(PUBLIC_EASY_INSTALL_URL)}`;
  const waInstallShare = `https://api.whatsapp.com/send?text=${encodeURIComponent(
    `Nomad\n${PUBLIC_EASY_INSTALL_URL}`
  )}`;

  body.innerHTML = `
    <div style="text-align:center; background:var(--bg-subtle); padding:18px; border-radius:16px; border:1px solid var(--border);">
      <img src="./nomad-v12-logo.jpg" alt="Logo Nomad" style="width:154px; height:154px; border-radius:24px; object-fit:contain; background:#ffffff; padding:4px; border:1px solid var(--border); box-shadow:var(--shadow-sm);" />
      <div style="font-weight:800; color:var(--text-main); font-size:1.22rem; margin-top:10px;">Nomad</div>
      <div style="font-size:0.78rem; color:var(--text-secondary);">Nombre en tu celular y computadora: <strong>Nomad</strong></div>
    </div>

    ${
      state.deferredInstallPrompt
        ? `<button type="button" class="btn btn-gold" id="btnOneTapInstallInsideModal" style="width:100%; min-height:48px; font-size:0.94rem;">
             ⬇️ Instalar Nomad Ahora en 1 Toque
           </button>`
        : ''
    }

    <div style="background:var(--bg-subtle); border:1px solid var(--border); padding:14px; border-radius:15px;">
      <strong style="color:var(--text-main);">🔄 ¿Tenías una versión anterior?</strong>
      <p style="margin:5px 0 10px; color:var(--text-secondary); font-size:0.81rem;">
        Toca el botón de abajo para refrescar el nuevo diseño cálido y el nombre corto <strong>Nomad</strong>:
      </p>
      <div style="display:grid; gap:8px;">
        <button type="button" class="btn btn-gold" id="btnForceClearUpdateApp" style="width:100%; white-space:normal;">
          🔄 Actualizar Diseño y Caché de Nomad
        </button>
        <a class="btn btn-green" href="${waInstallShare}" target="_blank" rel="noopener" style="width:100%; white-space:normal; text-align:center;">
          💬 Enviar Link por WhatsApp
        </a>
      </div>
    </div>

    <div style="text-align:center; background:var(--bg-subtle); padding:13px; border-radius:15px; border:1px solid var(--border);">
      <div style="font-weight:700; color:var(--text-main); margin-bottom:5px;">🔗 Enlace directo para tu celular:</div>
      <a href="${PUBLIC_EASY_INSTALL_URL}" target="_blank" rel="noopener" style="color:var(--teal); font-weight:700; word-break:break-all;">${PUBLIC_EASY_INSTALL_URL}</a>
      <div style="margin-top:10px;">
        <img src="${qrImgUrl}" alt="QR Nomad" style="width:140px; height:140px; border-radius:12px; background:#fff; padding:8px; border:1px solid var(--border);" />
      </div>
    </div>
  `;

  body.querySelector('#btnForceClearUpdateApp')?.addEventListener('click', forceClearCacheAndReloadLogo);
  body.querySelector('#btnOneTapInstallInsideModal')?.addEventListener('click', () => {
    if (state.deferredInstallPrompt) {
      state.deferredInstallPrompt.prompt();
      state.deferredInstallPrompt = null;
      modal.classList.remove('open');
    }
  });

  modal.classList.add('open');
}

function renderChildAgeSelectsInto(containerId, agesArr, onChangeCb) {
  const wrap = document.getElementById(containerId);
  if (!wrap) return;
  if (agesArr.length === 0) {
    wrap.innerHTML = '';
    return;
  }
  wrap.innerHTML = agesArr
    .map((age, idx) => {
      const opts = Array.from({ length: 18 }, (_, a) => `<option value="${a}" ${a === age ? 'selected' : ''}>${a} años</option>`).join('');
      return `
        <div style="background:#ffffff; padding:6px 10px; border-radius:10px; font-size:0.8rem; border:1px solid var(--border-strong);">
          Edad Niño ${idx + 1}:
          <select data-idx="${idx}" class="child-age-sel" style="background:transparent; color:var(--accent); border:none; font-weight:800;">${opts}</select>
        </div>
      `;
    })
    .join('');

  wrap.querySelectorAll('.child-age-sel').forEach((s) => {
    s.addEventListener('change', (e) => {
      agesArr[Number(e.target.dataset.idx)] = Number(e.target.value);
      if (onChangeCb) onChangeCb();
    });
  });
}

function getFlightTripTypeHumanLabel(t) {
  if (t === 'oneway') return 'Solo ida';
  if (t === 'return_only') return 'Solo vuelta';
  if (t === 'openjaw') return 'Ida y vuelta desde otra ciudad';
  return 'Ida y vuelta';
}

function buildWelcomeTargetOptionsHtml(productChoice = 'packages', currentTarget = '') {
  if (productChoice === 'cruises') {
    const cruiseOpts = [
      ['CRUISE:ALL', '🚢 Todos los cruceros (<$1,000 USD p/p)'],
      ['CRUISE:Alaska', '🏔️ Cruceros a Alaska'],
      ['CRUISE:Mediterráneo', '🌊 Cruceros por el Mediterráneo'],
      ['CRUISE:Mar Báltico', '🏰 Cruceros Fiordos y Mar Báltico'],
      ['CRUISE:Islandia', '🌋 Cruceros a Islandia'],
      ['CRUISE:OTHER_WORLD', '🌎 Caribe, Pacífico y Asia']
    ];
    const effSel = currentTarget.startsWith('CRUISE:') ? currentTarget : 'CRUISE:ALL';
    return cruiseOpts
      .map(([val, lbl]) => `<option value="${val}" ${val === effSel ? 'selected' : ''}>${lbl}</option>`)
      .join('');
  }

  const isFl = productChoice === 'flights';
  const modeOpts = [
    ['MODE:usa_4n', `🇺🇸🇨🇦 EE.UU. y Canadá (${isFl ? 'Todos los vuelos' : 'Todas las ofertas'})`],
    ['MODE:mexico_ai', `🏖️🇲🇽 Cancún, Cabos, Vallarta y Veracruz (${isFl ? 'Solo vuelos' : 'Paquetes y Todo Incluido'})`],
    ['MODE:europe_guru', '🇪🇺 Europa (Madrid, París, Roma, Londres...)'],
    ['MODE:northern_europe_flights', '❄️ Europa del Norte (Islandia, Escocia y Noruega)'],
    ['MODE:japan_couple', '🇯🇵 Japón (Tokio, Kioto y Osaka)']
  ];
  const effSel =
    currentTarget && !currentTarget.startsWith('CRUISE:')
      ? currentTarget
      : 'MODE:usa_4n';

  let html = `<optgroup label="🌍 Buscar por región">` +
    modeOpts.map(([val, lbl]) => `<option value="${val}" ${val === effSel ? 'selected' : ''}>${lbl}</option>`).join('') +
    `</optgroup>`;

  if (Array.isArray(state.destinations) && state.destinations.length > 0) {
    const sortedDests = [...state.destinations].sort((a, b) => (a.city || '').localeCompare(b.city || '', 'es'));
    html +=
      `<optgroup label="📍 O ir directo a una ciudad">` +
      sortedDests
        .map((d) => {
          const val = `DEST:${d.id}`;
          return `<option value="${val}" ${val === effSel ? 'selected' : ''}>${d.flag} ${d.city} (${d.code})</option>`;
        })
        .join('') +
      `</optgroup>`;
  }
  return html;
}

function getCurrentPaxShortText() {
  const c = state.childrenAges.length;
  return `${state.adults} Adulto${state.adults > 1 ? 's' : ''}${c > 0 ? ` y ${c} Niño${c > 1 ? 's' : ''}` : ''}`;
}

function syncWelcomeTripTypeControls() {
  const prod = state.welcomeProductChoice || 'packages';
  const isFl = prod === 'flights';
  const isCr = prod === 'cruises';

  document.getElementById('btnWelcomeProdPackages')?.classList.toggle('active', prod === 'packages');
  document.getElementById('btnWelcomeProdFlights')?.classList.toggle('active', isFl);
  document.getElementById('btnWelcomeProdCruises')?.classList.toggle('active', isCr);

  const flPanel = document.getElementById('welcomeFlightModesPanel');
  if (flPanel) {
    flPanel.style.display = isFl ? 'grid' : 'none';
  }

  const origMonthRow = document.getElementById('welcomeOriginMonthRow');
  if (origMonthRow) {
    origMonthRow.style.display = isCr ? 'none' : '';
  }

  const roomsRow = document.getElementById('welcomeRoomsStepperRow');
  if (roomsRow) {
    roomsRow.style.display = isFl ? 'none' : 'flex';
  }
  const roomsLbl = document.getElementById('welcomeRoomsLabelTxt');
  if (roomsLbl) {
    roomsLbl.textContent = isCr ? '🛏️ Camarotes' : '🛏️ Habitaciones';
  }

  const selTarget = document.getElementById('welcomeSelTarget');
  if (selTarget) {
    if (isCr && !String(state.welcomeTarget || '').startsWith('CRUISE:')) {
      state.welcomeTarget = 'CRUISE:ALL';
    } else if (!isCr && String(state.welcomeTarget || '').startsWith('CRUISE:')) {
      state.welcomeTarget = `MODE:${state.mode === 'cruises_u1000' || state.mode === 'saved_trips' ? 'usa_4n' : state.mode}`;
    }
    selTarget.innerHTML = buildWelcomeTargetOptionsHtml(prod, state.welcomeTarget);
  }

  const curType = ['oneway', 'return_only', 'openjaw'].includes(state.flightTripType)
    ? state.flightTripType
    : 'roundtrip';
  document.querySelectorAll('.js-welcome-triptype').forEach((b) => {
    b.classList.toggle('active', b.dataset.tripType === curType);
  });

  const wOjWrap = document.getElementById('welcomeOpenJawWrap');
  if (wOjWrap) {
    wOjWrap.style.display = isFl && curType === 'openjaw' ? 'grid' : 'none';
  }
  const wSelRet = document.getElementById('welcomeSelReturnFromCity');
  if (wSelRet && wSelRet.value !== (state.returnFromAirport || 'AUTO')) {
    wSelRet.value = state.returnFromAirport || 'AUTO';
  }

  const paxTxt = getCurrentPaxShortText();
  const cBtn = document.getElementById('btnConfirmWelcomeTravelers');
  if (cBtn) {
    cBtn.textContent = isFl
      ? `✈️ Buscar vuelos (${getFlightTripTypeHumanLabel(curType)}) · ${paxTxt} →`
      : isCr
      ? `🚢 Ver cruceros para ${paxTxt} →`
      : `🔍 Buscar ofertas para ${paxTxt} →`;
  }
}

function syncTravelerControlsUI() {
  const aStr = String(state.adults);
  const cStr = String(state.childrenAges.length);
  const rStr = String(state.rooms);

  const selAd = document.getElementById('selAdults');
  if (selAd) selAd.value = aStr;
  const selCh = document.getElementById('selChildrenCount');
  if (selCh) selCh.value = cStr;
  const selRm = document.getElementById('selRooms');
  if (selRm) selRm.value = rStr;

  const adValEl = document.getElementById('welcomeAdultsCountVal');
  if (adValEl) adValEl.textContent = aStr;
  const kdValEl = document.getElementById('welcomeKidsCountVal');
  if (kdValEl) kdValEl.textContent = cStr;
  const rmValEl = document.getElementById('welcomeRoomsCountVal');
  if (rmValEl) rmValEl.textContent = rStr;

  const btnAdMinus = document.getElementById('btnWelcomeAdultsMinus');
  if (btnAdMinus) btnAdMinus.disabled = state.adults <= 1;
  const btnAdPlus = document.getElementById('btnWelcomeAdultsPlus');
  if (btnAdPlus) btnAdPlus.disabled = state.adults >= 8;

  const btnKdMinus = document.getElementById('btnWelcomeKidsMinus');
  if (btnKdMinus) btnKdMinus.disabled = state.childrenAges.length <= 0;
  const btnKdPlus = document.getElementById('btnWelcomeKidsPlus');
  if (btnKdPlus) btnKdPlus.disabled = state.childrenAges.length >= 4;

  const btnRmMinus = document.getElementById('btnWelcomeRoomsMinus');
  if (btnRmMinus) btnRmMinus.disabled = state.rooms <= 1;
  const btnRmPlus = document.getElementById('btnWelcomeRoomsPlus');
  if (btnRmPlus) btnRmPlus.disabled = state.rooms >= 3;

  const wSelOrig = document.getElementById('welcomeSelOrigin');
  if (wSelOrig) {
    wSelOrig.value = state.origin || 'BJX';
    wSelOrig.classList.toggle('non-leon', state.origin !== 'BJX');
  }
  const wSelMonth = document.getElementById('welcomeSelMonth');
  if (wSelMonth && wSelMonth.options.length > 0) {
    wSelMonth.value = state.dateSelection || 'AUTO';
  }

  renderChildAgeSelectsInto('childAgesWrap', state.childrenAges);
  renderChildAgeSelectsInto('welcomeChildAgesWrap', state.childrenAges);

  syncWelcomeTripTypeControls();
  updateFamilyButtonLabel();
}

function openWelcomeTravelersModal() {
  if (state.mode === 'cruises_u1000') {
    state.welcomeProductChoice = 'cruises';
    state.welcomeTarget = 'CRUISE:ALL';
  } else if (state.onlyFlightsView || state.mode === 'northern_europe_flights') {
    state.welcomeProductChoice = 'flights';
    if (!String(state.welcomeTarget || '').startsWith('DEST:')) {
      state.welcomeTarget = `MODE:${state.mode === 'saved_trips' ? 'usa_4n' : state.mode}`;
    }
  } else {
    state.welcomeProductChoice = 'packages';
    state.flightTripType = 'roundtrip';
    if (!String(state.welcomeTarget || '').startsWith('DEST:')) {
      state.welcomeTarget = `MODE:${state.mode === 'saved_trips' ? 'usa_4n' : state.mode}`;
    }
  }
  const chkConsent = document.getElementById('chkWelcomeUnmissableConsent');
  if (chkConsent) chkConsent.checked = Boolean(state.unmissableConsent);
  syncTravelerControlsUI();
  document.getElementById('welcomeTravelersModal')?.classList.add('open');
}

function switchSection(newMode) {
  state.mode = newMode;
  state.filter = 'ALL';
  if (newMode === 'cruises_u1000') {
    state.onlyFlightsView = false;
  }
  renderRecommendationPills();
  renderPage();
  window.scrollTo({ top: 0, behavior: 'smooth' });

  if (newMode === 'northern_europe_flights') {
    showToast('❄️ Mostrando vuelos hacia Islandia, Escocia y Noruega');
    if (!state.isStaticCloud && !state.activeEventSource) {
      const now = Date.now();
      if (!state._lastNorthEurAutoScan || now - state._lastNorthEurAutoScan > 5 * 60 * 1000) {
        state._lastNorthEurAutoScan = now;
        startLiveBatchScan();
      }
    }
  }
}

function applyCacheSnapshot(payload) {
  if (!payload) return;
  if (payload.hourlyStatus) {
    state.hourlyStatus = payload.hourlyStatus;
  }
  if (payload.fxRates?.USD && payload.fxRates.USD > 0) {
    state.usdToMxnRate = Math.round((1 / payload.fxRates.USD) * 100) / 100;
  }
  if (payload.cruises?.results) {
    state.cruisesCatalog = payload.cruises.results;
    if (payload.cruises.usdToMxnRate) state.usdToMxnRate = payload.cruises.usdToMxnRate;
  }
  const c = payload.cache;
  if (c) {
    if (c.usa_4n?.results) state.dealsByMode.usa_4n = c.usa_4n.results;
    if (c.mexico_ai?.results) state.dealsByMode.mexico_ai = c.mexico_ai.results;
    if (c.europe_guru?.results) state.dealsByMode.europe_guru = c.europe_guru.results;
    if (c.northern_europe_flights?.results) state.dealsByMode.northern_europe_flights = c.northern_europe_flights.results;
    if (c.japan_couple?.results) state.dealsByMode.japan_couple = c.japan_couple.results;
  }
}

async function loadBootstrapData() {
  try {
    const res = await fetch(`./api/bootstrap?t=${Date.now()}`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(2500)
    });
    if (res.ok) {
      const ct = res.headers.get('content-type') || '';
      if (ct.includes('application/json')) {
        const d = await res.json();
        if (d && d.ok) {
          state.isStaticCloud = false;
          return d;
        }
      }
    }
  } catch (_) {}

  const staticRes = await fetch(`./static-bootstrap.json?t=${Date.now()}`, { cache: 'no-store' });
  const staticData = await staticRes.json();
  state.isStaticCloud = true;
  return staticData;
}

async function pollHourlyOffersUpdate(silent = true) {
  try {
    const prevStamp = state.hourlyStatus?.lastScanAt || '';
    if (!state.isStaticCloud) {
      const r = await fetch(`./api/hourly-status?t=${Date.now()}`, { cache: 'no-store' });
      if (r.ok) {
        const d = await r.json();
        if (d?.ok) {
          applyCacheSnapshot(d);
          renderPage();
          maybeNotifyConsentedUnmissableDeal(false);
          if (!silent || (d.hourlyStatus?.lastScanAt && d.hourlyStatus.lastScanAt !== prevStamp)) {
            showToast('🔄 Todas las promociones se actualizaron');
          }
          return;
        }
      }
    }
    const sr = await fetch(`./static-bootstrap.json?t=${Date.now()}`, { cache: 'no-store' });
    if (sr.ok) {
      const sd = await sr.json();
      if (sd?.ok) {
        applyCacheSnapshot(sd);
        renderPage();
        maybeNotifyConsentedUnmissableDeal(false);
        if (!silent || (sd.hourlyStatus?.lastScanAt && sd.hourlyStatus.lastScanAt !== prevStamp)) {
          showToast('🔄 Promociones sincronizadas');
        }
      }
    }
  } catch (_) {}
}

async function triggerFullHourlyUpdate() {
  const btn = document.getElementById('btnHourlyRefreshNow');
  if (state.isStaticCloud) {
    if (btn) btn.disabled = true;
    await pollHourlyOffersUpdate(false);
    if (btn) btn.disabled = false;
    return;
  }

  try {
    if (btn) btn.disabled = true;
    const r = await fetch('./api/run-hourly-now', { method: 'POST' });
    const d = await r.json();
    if (d?.hourlyStatus) state.hourlyStatus = { ...d.hourlyStatus, running: true };
    updateHourlyStatusBadge();
    showToast('⚡ Actualizando todas las promociones en segundo plano...');
  } catch (_) {
    showToast('⚠️ No se pudo iniciar la actualización');
  } finally {
    setTimeout(() => {
      if (btn) btn.disabled = false;
    }, 3000);
  }
}

function startHourlyAutoRefreshWatcher() {
  setInterval(() => {
    pollHourlyOffersUpdate(true);
  }, 60 * 1000);
}

function setFlightTripType(nextType = 'roundtrip', showNotice = false) {
  const norm = ['oneway', 'return_only', 'openjaw'].includes(nextType) ? nextType : 'roundtrip';
  state.flightTripType = norm;
  if (!state.onlyFlightsView && state.mode !== 'northern_europe_flights') {
    state.onlyFlightsView = true;
  }
  state.welcomeProductChoice = 'flights';
  syncWelcomeTripTypeControls();
  renderPage();
  if (showNotice) {
    const msgMap = {
      roundtrip: '🔄 Mostrando vuelos de Ida y vuelta',
      oneway: '➡️ Mostrando vuelos de Solo ida',
      return_only: '⬅️ Mostrando vuelos de Solo vuelta (regreso a tu ciudad)',
      openjaw: '🔀 Mostrando vuelos de Ida y regreso desde otra ciudad'
    };
    showToast(msgMap[norm] || msgMap.roundtrip);
  }
}

function toggleSoloVueloGlobalMode(forceVal = null, tripType = null) {
  const nextVal = typeof forceVal === 'boolean' ? forceVal : !state.onlyFlightsView;
  state.onlyFlightsView = nextVal;
  if (!nextVal && state.mode === 'northern_europe_flights') {
    state.mode = 'europe_guru';
  }
  if (nextVal) {
    state.flightTripType = ['oneway', 'return_only', 'openjaw'].includes(tripType)
      ? tripType
      : (['oneway', 'return_only', 'openjaw'].includes(state.flightTripType) && tripType === null ? state.flightTripType : 'roundtrip');
    state.welcomeProductChoice = 'flights';
    if (state.mode === 'cruises_u1000' || state.mode === 'saved_trips') {
      state.mode = 'usa_4n';
    }
  } else {
    state.flightTripType = 'roundtrip';
    state.welcomeProductChoice = 'packages';
  }
  syncWelcomeTripTypeControls();
  renderRecommendationPills();
  renderPage();
  showToast(
    state.onlyFlightsView
      ? `✈️ Buscador de Solo Vuelos (${getFlightTripTypeHumanLabel(state.flightTripType)})`
      : '🏨+✈️ Mostrando Paquetes (Vuelo + Hotel con impuestos)'
  );
}

async function initApp() {
  detectAndApplyOwnerAdminMode();
  loadLocalAffiliateStats();
  state.unmissableConsent = localStorage.getItem('nomad_unmissable_consent') === 'granted';

  if ('caches' in window) {
    caches
      .keys()
      .then((keys) => {
        keys.forEach((k) => {
          if (k !== 'nomad-v31') {
            caches.delete(k).catch(() => {});
          }
        });
      })
      .catch(() => {});
  }

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker
      .getRegistrations()
      .then((regs) => regs.forEach((r) => r.update().catch(() => {})))
      .catch(() => {});
    navigator.serviceWorker.register('./sw.js?v=31', { updateViaCache: 'none' }).catch(() => {});
  }

  // Aviso global + rastreador de redirecciones monetizadas al abrir cualquier enlace externo de promoción
  document.addEventListener('click', (ev) => {
    const aEl = ev.target?.closest?.('a[target="_blank"]');
    if (!aEl) return;
    const href = aEl.getAttribute('href') || '';
    if (!href || href.includes('whatsapp.com') || href.includes('chispippen.github.io') || href.includes('qrserver.com')) return;
    notifyDynamicPriceOnClick();
    const portalKey = detectPortalFromHref(href);
    if (portalKey) {
      const destCtx =
        state.activeModalDestId ||
        aEl.closest('[data-card-dest-id]')?.dataset?.cardDestId ||
        aEl.closest('[data-card-cruise-id]')?.dataset?.cardCruiseId ||
        '';
      recordOutboundAffiliateRedirect(portalKey, destCtx, 15000);
    }
  });

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    state.deferredInstallPrompt = e;
  });

  if (window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true) {
    const btnInst = document.getElementById('btnInstallApp');
    if (btnInst) btnInst.style.display = 'none';
  }

  try {
    const savedBm = JSON.parse(localStorage.getItem('chisparo_roam_bookmarks') || '[]');
    if (Array.isArray(savedBm)) state.bookmarkedIds = savedBm;
  } catch (_) {}

  try {
    const localPhotos = JSON.parse(localStorage.getItem('nomad_custom_city_photos') || '{}');
    if (localPhotos && typeof localPhotos === 'object') state.customPhotos = localPhotos;
  } catch (_) {}

  try {
    const localAff = JSON.parse(localStorage.getItem('nomad_agency_affiliates') || 'null');
    if (localAff && typeof localAff === 'object') {
      state.affiliates = { ...state.affiliates, ...localAff };
    }
  } catch (_) {}

  const boot = await loadBootstrapData();
  if (!boot?.ok) return;

  if (!state.isStaticCloud && state.isOwnerAdmin) {
    fetch('./api/affiliates/stats')
      .then((r) => r.json())
      .then((d) => {
        if (d?.ok && d.stats && (d.stats.totalClicks || 0) >= (state.affiliateStats?.totalClicks || 0)) {
          state.affiliateStats = d.stats;
          localStorage.setItem('nomad_affiliate_click_stats', JSON.stringify(d.stats));
        }
      })
      .catch(() => {});
  }

  state.destinations = boot.destinations;
  if (boot.customPhotos && typeof boot.customPhotos === 'object') {
    state.customPhotos = state.isOwnerAdmin
      ? { ...boot.customPhotos, ...state.customPhotos }
      : { ...boot.customPhotos };
  }
  if (boot.affiliates && typeof boot.affiliates === 'object') {
    const mergedAff = { ...boot.affiliates, ...state.affiliates };
    for (const [k, v] of Object.entries(boot.affiliates)) {
      if (v && (!state.isOwnerAdmin || !state.affiliates[k])) {
        mergedAff[k] = v;
      }
    }
    state.affiliates = mergedAff;
  }
  injectTravelpayoutsDriveScript();

  // Inicia en 2 Adultos por defecto, pero el usuario puede cambiar de 1 a 8 adultos y 0 a 4 niños con los botones - / +
  state.adults = 2;
  state.childrenAges = [];
  state.rooms = 1;
  state.flightTripType = 'roundtrip';
  state.returnFromAirport = 'AUTO';

  const retOptionsHtml = buildReturnCitySelectOptionsHtml('AUTO');
  const selRetBar = document.getElementById('selReturnFromCity');
  if (selRetBar) selRetBar.innerHTML = retOptionsHtml;
  const selRetWelcome = document.getElementById('welcomeSelReturnFromCity');
  if (selRetWelcome) selRetWelcome.innerHTML = retOptionsHtml;

  const localPrefs = JSON.parse(localStorage.getItem('chisparo_roam_prefs') || 'null');
  state.waPhone = localPrefs?.waPhone || boot.settings?.whatsapp?.phone || '';
  state.emailTo = localPrefs?.emailTo || boot.settings?.email?.toEmail || '';

  applyCacheSnapshot(boot);

  const months = buildMonthsList();
  const quickMonthOptsHtml =
    `<option value="AUTO" selected>🗓️ Mejores fechas detectadas</option>` +
    months.map(m => `<option value="${m.ym}">${m.label}</option>`).join('');
  document.getElementById('selMonthQuick').innerHTML = quickMonthOptsHtml;
  const welcomeMonthEl = document.getElementById('welcomeSelMonth');
  if (welcomeMonthEl) {
    welcomeMonthEl.innerHTML =
      `<option value="AUTO" selected>🗓️ Mejores fechas</option>` +
      months.map(m => `<option value="${m.ym}">${m.label}</option>`).join('');
  }

  document.getElementById('modalMonthSelect').innerHTML = months
    .map(m => `<option value="${m.ym}">${m.label}</option>`)
    .join('');

  document.getElementById('cfgWaPhone').value = state.waPhone;
  document.getElementById('cfgEmailTo').value = state.emailTo;

  const urlParams = new URLSearchParams(window.location.search);
  const hashRaw = (window.location.hash || '').replace(/^#/, '');
  const hashParams = new URLSearchParams(hashRaw.includes('=') ? hashRaw : '');
  const urlOriginParam = (urlParams.get('origen') || urlParams.get('origin') || hashParams.get('origen') || '').trim().toUpperCase();
  if (urlOriginParam && ORIGIN_AIRPORTS_CLIENT.some((o) => o.code === urlOriginParam)) {
    state.origin = urlOriginParam;
  }
  const sharedOfertaId = (urlParams.get('oferta') || hashParams.get('oferta') || '').trim();
  const sharedCruceroId = (urlParams.get('crucero') || hashParams.get('crucero') || '').trim();
  let handledSharedDeepLink = false;

  if (sharedOfertaId || sharedCruceroId) {
    const adParam = Number(urlParams.get('ad') || hashParams.get('ad'));
    if (adParam >= 1 && adParam <= 8) state.adults = adParam;
    const kidsParam = (urlParams.get('kids') || hashParams.get('kids') || '').trim();
    if (kidsParam) {
      state.childrenAges = kidsParam
        .split(',')
        .map((n) => Number(n))
        .filter((n) => !Number.isNaN(n) && n >= 0 && n <= 17)
        .slice(0, 4);
    }

    if (sharedOfertaId) {
      const targetDest = state.destinations.find((d) => d.id === sharedOfertaId);
      if (targetDest) {
        handledSharedDeepLink = true;
        state.deepLinkedDestId = targetDest.id;
        state.mode = targetDest.category;
        const sharedSlot = (urlParams.get('slot') || hashParams.get('slot')) === 'long' ? 'long' : 'short';
        state.focusSlot = sharedSlot;
        state.cardSelectedSlot[targetDest.id] = sharedSlot;
        const sharedModo = (urlParams.get('modo') || hashParams.get('modo') || '').toLowerCase();
        if (sharedModo === 'vuelo_ow') {
          state.onlyFlightsView = targetDest.category !== 'northern_europe_flights';
          state.flightTripType = 'oneway';
        } else if (sharedModo === 'vuelo_ret') {
          state.onlyFlightsView = targetDest.category !== 'northern_europe_flights';
          state.flightTripType = 'return_only';
        } else if (sharedModo === 'vuelo_oj') {
          state.onlyFlightsView = targetDest.category !== 'northern_europe_flights';
          state.flightTripType = 'openjaw';
          const retParam = (urlParams.get('ret') || hashParams.get('ret') || '').trim().toUpperCase();
          if (retParam) state.returnFromAirport = retParam;
        } else if (sharedModo === 'vuelo_rt') {
          state.onlyFlightsView = targetDest.category !== 'northern_europe_flights';
          state.flightTripType = 'roundtrip';
        } else {
          state.onlyFlightsView = false;
          state.flightTripType = 'roundtrip';
        }
      }
    } else if (sharedCruceroId) {
      const targetCruise = (state.cruisesCatalog || []).find((c) => c.id === sharedCruceroId);
      if (targetCruise) {
        handledSharedDeepLink = true;
        state.deepLinkedDestId = targetCruise.id;
        state.mode = 'cruises_u1000';
      }
    }
  }

  syncTravelerControlsUI();
  updateSavedTripsBadges();
  renderRecommendationPills();
  renderPage();
  startHourlyAutoRefreshWatcher();
  startPromoCountdownTicker();

  if (handledSharedDeepLink) {
    setTimeout(() => {
      if (sharedOfertaId) {
        const slotToOpen = state.cardSelectedSlot[sharedOfertaId] || state.focusSlot || 'short';
        const cardEl = document.querySelector(`[data-card-dest-id="${sharedOfertaId}"]`);
        cardEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        openPromoCheckoutModal(sharedOfertaId, slotToOpen);
      } else if (sharedCruceroId) {
        const cEl = document.querySelector(`[data-card-cruise-id="${sharedCruceroId}"]`);
        cEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 180);
  } else if (urlParams.get('install') === '1') {
    openInstallModal(false);
  } else if (urlParams.get('skipWelcome') !== '1') {
    openWelcomeTravelersModal();
  }

  [
    'btnModeUsa', 'btnModeMexAi', 'btnModeEur', 'btnModeNorthEur', 'btnModeJapan', 'btnModeCruises', 'btnModeSaved',
    'mobTabUsa', 'mobTabMex', 'mobTabEur', 'mobTabNorthEur', 'mobTabJap', 'mobTabCruises', 'mobTabSaved'
  ].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', () => switchSection(el.dataset.mode));
  });

  // Selector principal Paquetes vs Solo Vuelos
  document.getElementById('btnPrimaryModePackages')?.addEventListener('click', () => {
    toggleSoloVueloGlobalMode(false);
  });
  document.getElementById('btnPrimaryModeFlights')?.addEventListener('click', () => {
    toggleSoloVueloGlobalMode(true);
  });

  // Las 4 modalidades del buscador de vuelos en la barra superior
  document.getElementById('btnBarRoundTrip')?.addEventListener('click', () => {
    setFlightTripType('roundtrip', true);
  });
  document.getElementById('btnBarOneWay')?.addEventListener('click', () => {
    setFlightTripType('oneway', true);
  });
  document.getElementById('btnBarReturnOnly')?.addEventListener('click', () => {
    setFlightTripType('return_only', true);
  });
  document.getElementById('btnBarOpenJaw')?.addEventListener('click', () => {
    setFlightTripType('openjaw', true);
  });

  document.getElementById('selReturnFromCity')?.addEventListener('change', (e) => {
    state.returnFromAirport = e.target.value || 'AUTO';
    state.cardReturnFrom = {};
    syncWelcomeTripTypeControls();
    renderPage();
    showToast(
      state.returnFromAirport === 'AUTO'
        ? '✨ Regreso automático desde ciudad cercana recomendada'
        : `🔙 Regresando desde ${getCityShortLabelByIata(state.returnFromAirport)}`
    );
  });

  // Cajón plegable de presupuesto y filtros secundarios
  document.getElementById('btnToggleExtraFilters')?.addEventListener('click', () => {
    state.extraFiltersOpen = !state.extraFiltersOpen;
    updateTopDaysButtonsLabels();
  });

  document.getElementById('btnTopSavedQuick')?.addEventListener('click', () => {
    switchSection('saved_trips');
  });

  // Desbloqueo secreto de Modo Dueño en celular (5 toques seguidos al logo en bienvenida)
  let secretTapCount = 0;
  let secretTapTimer = null;
  document.getElementById('welcomeLogoSecretTap')?.addEventListener('click', () => {
    secretTapCount += 1;
    clearTimeout(secretTapTimer);
    secretTapTimer = setTimeout(() => { secretTapCount = 0; }, 1800);
    if (secretTapCount >= 5) {
      secretTapCount = 0;
      const nextAdmin = !state.isOwnerAdmin;
      if (nextAdmin) localStorage.setItem('nomad_owner_admin', '1');
      else localStorage.removeItem('nomad_owner_admin');
      state.isOwnerAdmin = nextAdmin;
      document.body.classList.toggle('is-owner-admin', nextAdmin);
      showToast(nextAdmin ? '🔓 Modo Dueño activado (Fotos y Agencia visibles para ti)' : '🔒 Modo Dueño oculto');
    }
  });

  // Botones de Galería de Fotos por Ciudad y Agencia / Comisiones (Solo visibles en Modo Dueño)
  document.getElementById('btnOpenPhotoPickerTop')?.addEventListener('click', () => openCityPhotoPickerModal());
  document.getElementById('btnHeroPhotoPicker')?.addEventListener('click', () => openCityPhotoPickerModal());
  document.getElementById('btnClosePhotoPicker')?.addEventListener('click', () => {
    document.getElementById('cityPhotoPickerModal')?.classList.remove('open');
  });

  document.getElementById('btnOpenAgencyTop')?.addEventListener('click', openAgencyAffiliatesModal);
  document.getElementById('btnHeroAgencyGuide')?.addEventListener('click', openAgencyAffiliatesModal);
  document.getElementById('btnCloseAgencyModal')?.addEventListener('click', () => {
    document.getElementById('agencyAffiliatesModal')?.classList.remove('open');
  });

  // Controles del buscador de Cruceros (<$1,000 USD p/p)
  document.getElementById('selCruiseLine')?.addEventListener('change', (e) => {
    state.cruiseFilterLine = e.target.value;
    renderPage();
  });
  document.getElementById('selCruiseMaxUsd')?.addEventListener('change', (e) => {
    state.cruiseMaxUsd = Math.min(1000, Number(e.target.value) || 1000);
    renderPage();
  });
  document.getElementById('inpCruiseSearch')?.addEventListener('input', (e) => {
    state.cruiseSearchQuery = e.target.value;
    renderPage();
  });

  // Controles de la ficha inicial de búsqueda fácil (#welcomeTravelersModal)
  document.getElementById('btnSkipWelcomeModal')?.addEventListener('click', () => {
    document.getElementById('welcomeTravelersModal')?.classList.remove('open');
  });

  document.getElementById('btnWelcomeProdPackages')?.addEventListener('click', () => {
    state.welcomeProductChoice = 'packages';
    state.flightTripType = 'roundtrip';
    syncWelcomeTripTypeControls();
  });
  document.getElementById('btnWelcomeProdFlights')?.addEventListener('click', () => {
    state.welcomeProductChoice = 'flights';
    syncWelcomeTripTypeControls();
  });
  document.getElementById('btnWelcomeProdCruises')?.addEventListener('click', () => {
    state.welcomeProductChoice = 'cruises';
    syncWelcomeTripTypeControls();
  });

  document.querySelectorAll('.js-welcome-triptype').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.welcomeProductChoice = 'flights';
      const picked = btn.dataset.tripType || 'roundtrip';
      state.flightTripType = ['oneway', 'return_only', 'openjaw'].includes(picked) ? picked : 'roundtrip';
      syncWelcomeTripTypeControls();
    });
  });

  document.getElementById('welcomeSelReturnFromCity')?.addEventListener('change', (e) => {
    state.returnFromAirport = e.target.value || 'AUTO';
    state.cardReturnFrom = {};
    const barSel = document.getElementById('selReturnFromCity');
    if (barSel) barSel.value = state.returnFromAirport;
  });

  document.getElementById('welcomeSelTarget')?.addEventListener('change', (e) => {
    state.welcomeTarget = e.target.value || 'MODE:usa_4n';
  });

  document.getElementById('welcomeSelOrigin')?.addEventListener('change', (e) => {
    state.origin = String(e.target.value || 'BJX').toUpperCase();
    syncTravelerControlsUI();
    updateOriginSelectorUI();
  });

  document.getElementById('welcomeSelMonth')?.addEventListener('change', (e) => {
    state.dateSelection = e.target.value || 'AUTO';
  });

  // Contadores directos (- / +) para Adultos (1 a 8), Niños (0 a 4) y Habitaciones (1 a 3)
  document.getElementById('btnWelcomeAdultsMinus')?.addEventListener('click', () => {
    if (state.adults > 1) {
      state.adults -= 1;
      syncTravelerControlsUI();
    }
  });
  document.getElementById('btnWelcomeAdultsPlus')?.addEventListener('click', () => {
    if (state.adults < 8) {
      state.adults += 1;
      syncTravelerControlsUI();
    }
  });

  document.getElementById('btnWelcomeKidsMinus')?.addEventListener('click', () => {
    if (state.childrenAges.length > 0) {
      state.childrenAges.pop();
      syncTravelerControlsUI();
    }
  });
  document.getElementById('btnWelcomeKidsPlus')?.addEventListener('click', () => {
    if (state.childrenAges.length < 4) {
      state.childrenAges.push(8);
      syncTravelerControlsUI();
    }
  });

  document.getElementById('btnWelcomeRoomsMinus')?.addEventListener('click', () => {
    if (state.rooms > 1) {
      state.rooms -= 1;
      syncTravelerControlsUI();
    }
  });
  document.getElementById('btnWelcomeRoomsPlus')?.addEventListener('click', () => {
    if (state.rooms < 3) {
      state.rooms += 1;
      syncTravelerControlsUI();
    }
  });

  document.getElementById('btnConfirmWelcomeTravelers')?.addEventListener('click', () => {
    const prod = state.welcomeProductChoice || 'packages';
    const selTargetVal = document.getElementById('welcomeSelTarget')?.value || state.welcomeTarget || 'MODE:usa_4n';
    state.welcomeTarget = selTargetVal;

    const wOrig = document.getElementById('welcomeSelOrigin')?.value;
    if (wOrig) state.origin = String(wOrig).toUpperCase();
    const wMonth = document.getElementById('welcomeSelMonth')?.value;
    if (wMonth) {
      state.dateSelection = wMonth;
      const selMonthBar = document.getElementById('selMonthQuick');
      if (selMonthBar) selMonthBar.value = wMonth;
    }

    let directDestToFocus = null;

    if (prod === 'cruises' || selTargetVal.startsWith('CRUISE:')) {
      state.onlyFlightsView = false;
      state.flightTripType = 'roundtrip';
      state.mode = 'cruises_u1000';
      state.filter = selTargetVal.startsWith('CRUISE:') ? selTargetVal.slice(7) : 'ALL';
    } else {
      const wantsFlights = prod === 'flights';
      state.onlyFlightsView = wantsFlights;
      if (!wantsFlights) {
        state.flightTripType = 'roundtrip';
      }
      state.filter = 'ALL';

      if (selTargetVal.startsWith('DEST:')) {
        const destId = selTargetVal.slice(5);
        const foundDest = state.destinations.find((x) => x.id === destId);
        if (foundDest) {
          state.mode = foundDest.category;
          state.deepLinkedDestId = foundDest.id;
          directDestToFocus = foundDest.id;
          if (foundDest.category === 'northern_europe_flights') {
            state.onlyFlightsView = false;
          }
        }
      } else if (selTargetVal.startsWith('MODE:')) {
        const nextMode = selTargetVal.slice(5);
        state.mode = nextMode;
        state.deepLinkedDestId = null;
        if (nextMode === 'northern_europe_flights') {
          state.onlyFlightsView = false;
        }
      }
    }

    const chkConsent = document.getElementById('chkWelcomeUnmissableConsent');
    const wantsConsent = Boolean(chkConsent?.checked);

    document.getElementById('welcomeTravelersModal')?.classList.remove('open');
    if (wantsConsent !== Boolean(state.unmissableConsent)) {
      setUnmissableAlertsConsent(wantsConsent, { askBrowserPermission: wantsConsent, announce: false });
    }
    renderRecommendationPills();
    renderPage();
    if (state.unmissableConsent && !directDestToFocus) {
      setTimeout(() => maybeNotifyConsentedUnmissableDeal(false), 350);
    }

    if (directDestToFocus) {
      setTimeout(() => {
        const cardEl = document.querySelector(`[data-card-dest-id="${directDestToFocus}"]`);
        cardEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        openPromoCheckoutModal(directDestToFocus, state.focusSlot || 'short');
      }, 150);
    }

    const paxMsg = getCurrentPaxShortText();
    showToast(
      prod === 'flights'
        ? `✈️ Solo Vuelos (${getFlightTripTypeHumanLabel(state.flightTripType)}) · ${paxMsg}`
        : prod === 'cruises'
        ? `🚢 Cruceros cotizados para ${paxMsg}`
        : `✅ Ofertas cotizadas para ${paxMsg}`
    );
  });

  document.getElementById('btnEditPaxInline')?.addEventListener('click', openWelcomeTravelersModal);

  // Barra superior principal: "Buscas ofertas saliendo desde:" + 8 botones rápidos
  document.getElementById('selTopOriginMaster')?.addEventListener('change', (e) => {
    setGlobalOriginAirport(e.target.value, { triggerLiveScan: true, showNotice: true });
  });
  document.querySelectorAll('.top-origin-pill').forEach((pillBtn) => {
    pillBtn.addEventListener('click', () => {
      setGlobalOriginAirport(pillBtn.dataset.originCode, { triggerLiveScan: true, showNotice: true });
    });
  });

  document.getElementById('selOriginHub')?.addEventListener('change', (e) => {
    setGlobalOriginAirport(e.target.value, { triggerLiveScan: true, showNotice: true });
  });

  document.getElementById('btnResetLeonOrigin')?.addEventListener('click', () => {
    setGlobalOriginAirport('BJX', { triggerLiveScan: false, showNotice: true });
  });

  document.getElementById('btnHourlyRefreshNow')?.addEventListener('click', triggerFullHourlyUpdate);

  document.getElementById('btnFocus4d').addEventListener('click', () => {
    state.focusSlot = 'short';
    state.cardSelectedSlot = {};
    renderPage();
  });
  document.getElementById('btnFocus7d').addEventListener('click', () => {
    state.focusSlot = 'long';
    state.cardSelectedSlot = {};
    renderPage();
  });

  document.getElementById('selMonthQuick').addEventListener('change', (e) => {
    state.dateSelection = e.target.value;
    renderPage();
    showToast(
      state.dateSelection === 'AUTO'
        ? '🗓️ Mostrando mejores fechas detectadas'
        : `🗓️ Promociones ajustadas a ${state.dateSelection}`
    );
  });

  document.getElementById('btnScanNow').addEventListener('click', startLiveBatchScan);
  document.getElementById('btnReRunCheapestModal').addEventListener('click', runModalCheapestScan);

  document.getElementById('btnCloseFlightsModal')?.addEventListener('click', () => {
    document.getElementById('flightsCompareModal').classList.remove('open');
  });

  document.getElementById('btnClosePromoModal')?.addEventListener('click', () => {
    document.getElementById('promoCheckoutModal').classList.remove('open');
  });

  document.getElementById('btnInstallApp')?.addEventListener('click', () => openInstallModal(false));
  document.getElementById('brandCoverBtn')?.addEventListener('click', () => openInstallModal(true));
  document.getElementById('heroEmblemTap')?.addEventListener('click', () => openInstallModal(true));
  document.getElementById('btnEasyShareAddApp')?.addEventListener('click', shareOrEasyAddAppToPhone);

  document.getElementById('btnCloseInstallModal')?.addEventListener('click', () => {
    document.getElementById('installModal').classList.remove('open');
  });

  document.getElementById('btnCloseCheapestModal')?.addEventListener('click', () => {
    document.getElementById('cheapestDatesModal').classList.remove('open');
  });
  document.getElementById('btnCloseVpnCompare')?.addEventListener('click', () => {
    document.getElementById('vpnCompareModal').classList.remove('open');
  });

  document.getElementById('btnFamilyAlerts')?.addEventListener('click', openWelcomeTravelersModal);
  document.getElementById('btnCloseSettings')?.addEventListener('click', () => {
    document.getElementById('settingsModal').classList.remove('open');
  });

  document.getElementById('selAdults')?.addEventListener('change', (e) => {
    state.adults = Number(e.target.value) || 2;
    syncTravelerControlsUI();
  });
  document.getElementById('selRooms')?.addEventListener('change', (e) => {
    state.rooms = Number(e.target.value) || 1;
    syncTravelerControlsUI();
  });
  document.getElementById('selChildrenCount')?.addEventListener('change', (e) => {
    const count = Number(e.target.value) || 0;
    while (state.childrenAges.length < count) state.childrenAges.push(8);
    if (state.childrenAges.length > count) state.childrenAges.length = count;
    syncTravelerControlsUI();
  });

  document.getElementById('btnSaveSettings')?.addEventListener('click', async () => {
    state.waPhone = document.getElementById('cfgWaPhone').value.trim();
    state.emailTo = document.getElementById('cfgEmailTo').value.trim();

    localStorage.setItem(
      'chisparo_roam_prefs',
      JSON.stringify({
        waPhone: state.waPhone,
        emailTo: state.emailTo
      })
    );

    if (!state.isStaticCloud) {
      await fetch('./api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          family: { adults: state.adults, childrenAges: state.childrenAges, rooms: state.rooms },
          whatsapp: { phone: state.waPhone },
          email: { toEmail: state.emailTo }
        })
      }).catch(() => {});
    }

    syncTravelerControlsUI();
    document.getElementById('settingsModal').classList.remove('open');
    renderPage();
    showToast('✅ Viajeros actualizados');
  });

  // Cerrar cualquier modal al tocar el fondo oscuro fuera de la tarjeta
  document.querySelectorAll('.modal-backdrop').forEach((bd) => {
    bd.addEventListener('click', (e) => {
      if (e.target === bd) {
        bd.classList.remove('open');
      }
    });
  });

  const openWhatsAppCleanAppOnly = () => {
    window.open(buildCleanAppOnlyWhatsAppUrl(), '_blank', 'noopener');
  };

  document.getElementById('btnShareWhatsAppBottom')?.addEventListener('click', openWhatsAppCleanAppOnly);

  document.getElementById('btnShareFacebookBottom')?.addEventListener('click', () => {
    const viral = buildViralCampaignTextsFromTop3();
    const fbUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent('https://chispippen.github.io/')}&quote=${encodeURIComponent(viral.facebookPost)}`;
    window.open(fbUrl, '_blank', 'noopener');
  });

  document.getElementById('btnShareInstagramBottom')?.addEventListener('click', async () => {
    const viral = buildViralCampaignTextsFromTop3();
    const igText = `${viral.facebookPost}\n\n#ViajesBaratos #VuelosBaratos #LeonGto #Bajio #OfertasDeViaje #NomadViajes`;
    try { await navigator.clipboard.writeText(igText); } catch (_) {}
    showToast('📸 Ofertas y link copiados. Pégalos en tu Historia, Bio o Post de Instagram');
    window.open('https://www.instagram.com/', '_blank', 'noopener');
  });

  document.getElementById('btnShareTikTokBottom')?.addEventListener('click', async () => {
    const viral = buildViralCampaignTextsFromTop3();
    const ttText = `${viral.whatsappMsg.replace(/\*/g, '')}\n\n#vuelosbaratos #viajesbaratos #leongto #bajio #ofertasdeviajes`;
    try { await navigator.clipboard.writeText(ttText); } catch (_) {}
    showToast('🎵 Ofertas y hashtags copiados. Pégalos en tu video o perfil de TikTok');
    window.open('https://www.tiktok.com/upload', '_blank', 'noopener');
  });
}

window.addEventListener('DOMContentLoaded', initApp);
