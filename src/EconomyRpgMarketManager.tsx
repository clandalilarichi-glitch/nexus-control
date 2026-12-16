import type { NexusLanguage } from "./data/moduleTranslations";

export type RpgMarketSettings = {
  enabled: boolean;
  listing_fee_percent: number;
  sale_tax_percent: number;
  max_active_listings: number;
  listing_duration_hours: number;
  min_unit_price: number;
  max_unit_price: number;
  allow_auctions: boolean;
  auction_min_increment: number;
  auction_duration_hours: number;
  max_quantity: number;
};

export const defaultRpgMarketSettings: RpgMarketSettings = {
  enabled: true,
  listing_fee_percent: 2,
  sale_tax_percent: 5,
  max_active_listings: 10,
  listing_duration_hours: 168,
  min_unit_price: 1,
  max_unit_price: 100000000,
  allow_auctions: false,
  auction_min_increment: 10,
  auction_duration_hours: 48,
  max_quantity: 10000
};

type Props = {
  language: NexusLanguage;
  settings: RpgMarketSettings;
  onChange: (settings: RpgMarketSettings) => void;
  disabled?: boolean;
};

const copy: Record<string, {title:string;desc:string;enabled:string;auctions:string;fee:string;tax:string;slots:string;duration:string;min:string;max:string;increment:string;auctionDuration:string;quantity:string;note:string}> = {
  es:{title:"Mercado entre jugadores · FREE",desc:"Reglas del mercado global. Los objetos y las monedas se transfieren entre servidores; estos límites se aplican al publicar desde esta comunidad.",enabled:"Permitir operaciones del mercado",auctions:"Permitir subastas y pujas",fee:"Comisión al publicar (%)",tax:"Impuesto al completar una venta (%)",slots:"Anuncios activos máximos por jugador",duration:"Duración de anuncios (horas)",min:"Precio mínimo por unidad",max:"Precio máximo por unidad",increment:"Incremento mínimo de puja",auctionDuration:"Duración de subastas (horas)",quantity:"Cantidad máxima por anuncio",note:"La tienda /shop sigue siendo independiente. El mercado usa el inventario RPG global y reserva los artículos anunciados para evitar venderlos dos veces."},
  en:{title:"Player marketplace · FREE",desc:"Global marketplace rules. Items and coins move across servers; these limits apply when listing from this community.",enabled:"Allow marketplace activity",auctions:"Enable auctions and bids",fee:"Listing fee (%)",tax:"Sale tax (%)",slots:"Maximum active listings per player",duration:"Listing duration (hours)",min:"Minimum unit price",max:"Maximum unit price",increment:"Minimum bid increment",auctionDuration:"Auction duration (hours)",quantity:"Maximum quantity per listing",note:"The /shop remains separate. The marketplace uses the global RPG inventory and reserves listed items to prevent double-selling."},
  fr:{title:"Marché entre joueurs · FREE",desc:"Règles du marché global. Les objets et pièces circulent entre serveurs.",enabled:"Autoriser le marché",auctions:"Autoriser les enchères et les offres",fee:"Frais de mise en vente (%)",tax:"Taxe de vente (%)",slots:"Annonces actives max. par joueur",duration:"Durée des annonces (heures)",min:"Prix minimum par unité",max:"Prix maximum par unité",increment:"Incrément minimum",auctionDuration:"Durée des enchères (heures)",quantity:"Quantité maximale par annonce",note:"La boutique /shop reste séparée. Les objets annoncés sont réservés dans l'inventaire global."},
  de:{title:"Spielermarkt · FREE",desc:"Regeln für den globalen Markt. Gegenstände und Münzen gelten serverübergreifend.",enabled:"Markt erlauben",auctions:"Auktionen und Gebote erlauben",fee:"Einstellgebühr (%)",tax:"Verkaufssteuer (%)",slots:"Maximale aktive Angebote pro Spieler",duration:"Angebotsdauer (Stunden)",min:"Mindestpreis pro Stück",max:"Höchstpreis pro Stück",increment:"Mindestgebotsschritt",auctionDuration:"Auktionsdauer (Stunden)",quantity:"Maximale Menge pro Angebot",note:"Der /shop bleibt getrennt. Eingestellte Gegenstände werden im globalen Inventar reserviert."},
  it:{title:"Mercato tra giocatori · FREE",desc:"Regole del mercato globale. Oggetti e monete sono condivisi tra server.",enabled:"Consenti il mercato",auctions:"Consenti aste e offerte",fee:"Commissione di pubblicazione (%)",tax:"Imposta sulla vendita (%)",slots:"Annunci attivi massimi per giocatore",duration:"Durata annunci (ore)",min:"Prezzo minimo unitario",max:"Prezzo massimo unitario",increment:"Incremento minimo offerta",auctionDuration:"Durata aste (ore)",quantity:"Quantità massima per annuncio",note:"Il negozio /shop resta separato. Gli oggetti pubblicati vengono riservati nell'inventario globale."},
  pt:{title:"Mercado entre jogadores · FREE",desc:"Regras do mercado global. Itens e moedas são partilhados entre servidores.",enabled:"Permitir operações do mercado",auctions:"Permitir leilões e lances",fee:"Taxa de publicação (%)",tax:"Imposto de venda (%)",slots:"Anúncios ativos máximos por jogador",duration:"Duração dos anúncios (horas)",min:"Preço mínimo por unidade",max:"Preço máximo por unidade",increment:"Incremento mínimo da licitação",auctionDuration:"Duração dos leilões (horas)",quantity:"Quantidade máxima por anúncio",note:"A loja /shop continua separada. Os itens anunciados ficam reservados no inventário global."}
};

export default function EconomyRpgMarketManager({language,settings,onChange,disabled=false}:Props) {
  const t=copy[language]||copy.es;
  const number=(key:keyof RpgMarketSettings,min:number,max:number,label:string)=><label className="field-label">{label}<input type="number" min={min} max={max} step="1" value={settings[key] as number} disabled={disabled||!settings.enabled||(key==="auction_min_increment"||key==="auction_duration_hours")&&!settings.allow_auctions} onChange={event=>onChange({...settings,[key]:Number(event.target.value)})}/></label>;
  return <section className="content-card community-role-card levels-card">
    <div className="card-heading"><div><h3>{t.title}</h3><p>{t.desc}</p></div></div>
    <label className="field-label"><span><input type="checkbox" checked={settings.enabled} disabled={disabled} onChange={event=>onChange({...settings,enabled:event.target.checked})}/> {t.enabled}</span></label>
    <label className="field-label"><span><input type="checkbox" checked={settings.allow_auctions} disabled={disabled||!settings.enabled} onChange={event=>onChange({...settings,allow_auctions:event.target.checked})}/> {t.auctions}</span></label>
    <div className="community-form-grid levels-fields">
      {number("listing_fee_percent",0,25,t.fee)}
      {number("sale_tax_percent",0,25,t.tax)}
      {number("max_active_listings",1,100,t.slots)}
      {number("listing_duration_hours",1,720,t.duration)}
      {number("min_unit_price",1,1000000000,t.min)}
      {number("max_unit_price",1,1000000000,t.max)}
      {number("auction_min_increment",1,1000000000,t.increment)}
      {number("auction_duration_hours",1,168,t.auctionDuration)}
      {number("max_quantity",1,1000000,t.quantity)}
    </div>
    <p className="field-hint">{t.note}</p>
  </section>;
}
