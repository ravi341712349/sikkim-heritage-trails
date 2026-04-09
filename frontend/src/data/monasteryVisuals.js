const wikiFile = (fileName) =>
  `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(fileName)}`;

export const MONASTERY_VISUALS = {
  'rumtek-monastery': {
    images: [
      wikiFile('Rumtek Monastery alias Dharma Chakra Centre near Gangtok in East Sikkim 01.jpg'),
      wikiFile('Rumtek Monastery 04.jpg'),
      wikiFile('Rumtek Monastery seen from across courtyard, Sikkim.jpg'),
    ],
    heroImage: wikiFile('Rumtek Monastery , Dharma Chakra Center, Rumtek, Sikkim.jpg'),
    tagline: 'Seat of the Karma Kagyu tradition in Sikkim',
  },
  'pemayangtse-monastery': {
    images: [
      wikiFile('Pemayangtse Monastery, Pelling, West Sikkim 14.jpg'),
      wikiFile('Pemayangtse Monastery 01.jpg'),
      wikiFile('Front view of Pemayangtse monastery.jpg'),
    ],
    heroImage: wikiFile('The pemayangtse monastery - west sikkim.jpg'),
    tagline: 'Royal monastery with commanding Kangchenjunga views',
  },
  'tashiding-monastery': {
    images: [
      wikiFile('Tashiding Monastery, West Sikkim 03.jpg'),
      wikiFile('Tashiding Monastery in West Sikkim 01.jpg'),
      wikiFile('India - sikkim.jpg'),
    ],
    heroImage: wikiFile('Tashiding Monastery, West Sikkim 03.jpg'),
    tagline: 'One of the most sacred Buddhist sites in Sikkim',
  },
  'enchey-monastery': {
    images: [
      wikiFile('Enchey Monastery in Gangtok district, East Sikkim 21.jpg'),
      wikiFile('Enchey Monastery in Gangtok district, East Sikkim 17.jpg'),
      wikiFile('Enchey Monastery in Gangtok district, East Sikkim 13.jpg'),
    ],
    heroImage: wikiFile('Enchey Monastery in Gangtok district, East Sikkim 20.jpg'),
    tagline: 'Historic ridge-top monastery overlooking Gangtok',
  },
  'ralang-monastery': {
    images: [
      wikiFile('Ralang Monastery, Sikkim, India.jpg'),
      wikiFile('Ralang monastery sikkim 1.jpg'),
      wikiFile('Buddha Statue in New Ralong monastery, South Sikkim.jpg'),
    ],
    heroImage: wikiFile('Ralang Monastery, Sikkim.jpg'),
    tagline: 'Grand Kagyu monastery above South Sikkim’s valleys',
  },
  'dubdi-monastery': {
    images: [
      wikiFile('Dubdi Monastery 3.jpg'),
      wikiFile('Dubdi monastery.jpg'),
      wikiFile('Yuksom Dubdi Gompa4.jpg'),
    ],
    heroImage: wikiFile('The dubdi monastery.jpg'),
    tagline: 'Forest-set hermitage known as one of Sikkim’s oldest monasteries',
  },
  'yuksom-monastery': {
    images: [
      wikiFile('Kartok gumpa - yuksam.jpg'),
      wikiFile('Yuksom Dubdi Gompa3.jpg'),
      wikiFile('Dubdi Monastery 3.jpg'),
    ],
    heroImage: wikiFile('Kartok gumpa - yuksam.jpg'),
    tagline: 'Historic monastery landscape at the first capital of Sikkim',
  },
  'namdroling-monastery': {
    images: [
      wikiFile('Namdroling Monastery 01.jpg'),
      wikiFile('The Namdroling Monastery134.jpg'),
      wikiFile('Golden Temple (Namdroling Monastery).jpg'),
    ],
    heroImage: wikiFile('Namdroling monastery , karnataka.jpg'),
    tagline: 'Vibrant Nyingma monastery complex with richly gilded interiors',
  },
  'sinon-monastery': {
    images: [
      wikiFile('Sinon Monastery, West Sikkim 01.jpg'),
      wikiFile('Sinon Monastery, West Sikkim 08.jpg'),
      wikiFile('Tashiding Monastery in West Sikkim 01.jpg'),
    ],
    heroImage: wikiFile('Sinon Monastery, West Sikkim 01.jpg'),
    tagline: 'Quiet hilltop monastery near the sacred Tashiding ridge',
  },
  'ralong-monastery': {
    images: [
      wikiFile('Courtyard with Monks quarter around New Ralong Monastery, alias or Ralong Palchen Choling Monastery, South Sikkim 02.jpg'),
      wikiFile('Buddha Statue in New Ralong monastery, South Sikkim.jpg'),
      wikiFile('Ralong Monastery, South Sikkim.jpg'),
    ],
    heroImage: wikiFile('Courtyard with Monks quarter around New Ralong Monastery, alias or Ralong Palchen Choling Monastery, South Sikkim 02.jpg'),
    tagline: 'Expansive monastery complex framed by the Ravangla hills',
  },
};

const dedupe = (items) => [...new Set(items.filter(Boolean))];

export function enrichMonastery(monastery) {
  if (!monastery) return monastery;

  const visuals = MONASTERY_VISUALS[monastery.slug] || {};
  const images = dedupe([...(visuals.images || []), ...(monastery.images || [])]);

  return {
    ...monastery,
    images,
    heroImage: visuals.heroImage || images[0],
    tagline: visuals.tagline || monastery.tagline,
  };
}

export function enrichMonasteries(monasteries = []) {
  return monasteries.map(enrichMonastery);
}
