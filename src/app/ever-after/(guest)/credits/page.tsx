import type { Metadata } from "next";

export const metadata: Metadata = { title: "Picture and map credits", robots: { index: false } };
const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${file}`;

const paintings = [
  ["Near Camps Bay, painted by H. Warner", commons("Near_Camps_Bay_Cape_Town._(NBY_440136).jpg")],
  ["Camps Bay", commons("Cape_Town,_Camps_Bay_(NBY_439541).jpg")],
  ["Botany Bay and Queen's Hotel, Sea Point", commons("Cape_Town,_Botany_Bay_and_Queen's_Hotel,_Sea_Point_(NBY_438405).jpg")],
  ["The Docks", commons("Cape_Town._The_Docks._(NBY_441390).jpg")],
  ["Cape Town and Table Mountain", commons("Cape_Town_and_Table_Mountain_(NBY_437953).jpg")],
];
const flowers = [
  ["Cabbage rose, from Choix des plus belles fleurs", commons("Choix_des_plus_belles_fleurs_(Plate_137)_(7851518482).jpg")],
  ["Leafy cabbage rose, from Les Roses", commons("Redoute_-_Rosa_centifolia_foliacea.jpg")],
  ["White damask rose, Cleveland Museum of Art", commons("Henry_Joseph_Redouté_-_Les_Roses-_Rosa_Damascena,_subalba_-_1965.291_-_Cleveland_Museum_of_Art.jpg")],
  ["Spanish jasmine", commons("Image-from-rawpixel-id-263765-jpeg.jpg")],
];
const photos = [
  ["Hout Bay from Chapman's Peak, by August Dominus", commons("Chapman's_Peak_2026.jpg")],
  ["Lion's Head, by Scott Webb", commons("Camps_Bay,_Cape_Town,_South_Africa_(Unsplash_eUzrzP5s3U).jpg")],
  ["Chapman's Peak, by Roosterchz", commons("Chapman's_Peak_Lookout.jpg")],
];

export default function Credits() {
  const list = (items: string[][]) => <ul className="mt-3 space-y-2">{items.map(([t, h]) => <li key={h}><a className="link" href={h}>{t}</a></li>)}</ul>;
  return (
    <div className="page max-w-3xl! py-12 sm:py-20">
      <h1 className="h1">Credits</h1>
      <h2 className="h3 mt-12">Postcards</h2>
      <p className="mt-2">Early 20th-century postcards by Raphael Tuck &amp; Sons, digitised by the Newberry Library. Public domain, from Wikimedia Commons.</p>
      {list(paintings)}
      <h2 className="h3 mt-10">Flowers on the invitation</h2>
      <p className="mt-2">Arranged from botanical plates by Pierre-Joseph and Henri-Joseph Redouté, 1817 to 1833. Public domain or CC0, from Wikimedia Commons.</p>
      {list(flowers)}
      <h2 className="h3 mt-10">Photographs of Cape Town</h2>
      <p className="mt-2">Released under CC0 on Wikimedia Commons.</p>
      {list(photos)}
      <h2 className="h3 mt-10">Other photographs</h2>
      <p className="mt-2">The marquee, flowers, tables, candles and cable station come from <a className="link" href="https://burst.shopify.com">Burst</a>, a free stock library. They don&apos;t show a wedding we worked on.</p>
      <h2 className="h3 mt-10">Map</h2>
      <p className="mt-2">Coastline, park and roads are from <a className="link" href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>, available under the Open Database License.</p>
    </div>
  );
}
