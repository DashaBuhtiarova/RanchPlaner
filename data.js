const RANCH_DATA = {
  plotsCount: 8,
  decorSlotsCount: 4,

  buildings: {
    none: { id: 'none', name: 'Пустой участок', icon: '➕', cost: 0 },
    corral: { id: 'corral', name: 'Загон', icon: '🧱', cost: 250 },
    garden: { id: 'garden', name: 'Огород', icon: '🌱', cost: 300 },
    coop: { id: 'coop', name: 'Курятник', icon: '🐔', cost: 250 },
    pond: { id: 'pond', name: 'Пруд', icon: '💧', cost: 350 }
  },

  corralUpgrades: [
    { id: 'highWalls', name: 'Высокие стены', cost: 350 },
    { id: 'colonka', name: 'Колонка', cost: 350 },
    { id: 'airNet', name: 'Воздушная сеть', cost: 425 },
    { id: 'nosun', name: 'Солнечная сеть', cost: 425 },
    { id: 'autoFeeder', name: 'Автокормушка', cost: 500 },
    { id: 'plortCollector', name: 'Плортосборник', cost: 500 }
  ],

  gardenUpgrades: [
    { id: 'soil', name: 'Чёрнозём', cost: 350 },
    { id: 'sprinkler', name: 'Разбрызгиватель', cost: 500 },
    { id: 'pugal', name: 'Пугаслайм', cost: 425 },
    { id: 'smes', name: 'Волшебная смесь', cost: 500 },
    { id: 'deluxe', name: 'Улучшение делюкс', cost: 650 }
  ],

  coopUpgrades: [
    { id: 'coopHighWalls', name: 'Высокие стены', cost: 350 },
    { id: 'springGrass', name: 'Весенняя трава', cost: 425 },
    { id: 'vitamizer', name: 'Витаминизатор', cost: 500 },
    { id: 'coopDeluxe', name: 'Улучшение делюкс', cost: 650 }
  ],

  slimes: [
    { id: 'pink', name: 'Розовый слайм', icon: '🩷', diet: 'всеядный', foodNeed: 1 },
    { id: 'rock', name: 'Скалистый слайм', icon: '🪨', diet: 'овощи', foodNeed: 1 },
    { id: 'tabby', name: 'Мяуровый слайм', icon: '🐱', diet: 'мясо', foodNeed: 1 },
    { id: 'phosphor', name: 'Фосфорный слайм', icon: '✨', diet: 'фрукты', foodNeed: 1 },
    { id: 'honey', name: 'Медовый слайм', icon: '🍯', diet: 'фрукты', foodNeed: 1 },
    { id: 'boom', name: 'Бабах-слайм', icon: '💥', diet: 'мясо', foodNeed: 1 },
    { id: 'radiation', name: 'Радиоактивный слайм', icon: '☢️', diet: 'овощи', foodNeed: 1 },
    { id: 'hunter', name: 'Охотник-слайм', icon: '🐈‍⬛', diet: 'мясо', foodNeed: 1 },
    { id: 'crystal', name: 'Кристальный слайм', icon: '💎', diet: 'овощи', foodNeed: 1 },
    { id: 'cvant', name: 'Квантовый слайм', icon: '🟡', diet: 'овоши', foodNeed: 1 },
    { id: 'saturn', name: 'Дервиш-слайм', icon: '🪐', diet: 'фрукты', foodNeed: 1 },
    { id: 'mosaic', name: 'Мозаичный слайм', icon: '🎨', diet: 'овощи', foodNeed: 1 },
    { id: 'tangle', name: 'Вьюнок-слайм', icon: '🪷', diet: 'мясо', foodNeed: 1 }
  ],

  crops: [
    { id: 'carrot', name: 'Морковка', type: 'овощи', foodOutput: 13 },
    { id: 'pogo', name: 'Погофрукт', type: 'фрукты', foodOutput: 15 },
    { id: 'cuberry', name: 'Кубника', type: 'фрукты', foodOutput: 15 },
    { id: 'heartbeet', name: 'Сердцевёкла', type: 'овощи', foodOutput: 12 },
    { id: 'Mango', name: 'Мятное манго', type: 'фрукты', foodOutput: 17 },
    { id: 'lemon', name: 'Фазовый лимой', type: 'фрукты', foodOutput: 17 },
    { id: 'onion', name: 'Чудной лук', type: 'овощи', foodOutput: 8 },
    { id: 'oka', name: 'Ока-ока', type: 'овощи', foodOutput: 12 },
    { id: 'pear', name: 'Грушёвник', type: 'фрукты', foodOutput: 13 },
    { id: 'pasternak', name: 'Серебристый партернак', type: 'овощи', foodOutput: 14 }
  ],

  chickens: [
    { id: 'henhen', name: 'Кур-курица', icon: '🐔', foodOutput: 7 },
    { id: 'stonedHen', name: 'Каменнистая курица', icon: '🪨', foodOutput: 9 },
    { id: 'briarHen', name: 'Тернистая курица', icon: '🌿', foodOutput: 9 },
    { id: 'paintedHen', name: 'Крашеная курица', icon: '🎨', foodOutput: 10 }
  ],

  decors: [
    { id: 'none', name: 'Пусто', icon: '+', cost: 0, science: 0 },
    { id: 'lamp', name: 'Фонарь ранчо', icon: '🏮', cost: 120, science: 3 },
    { id: 'fountain', name: 'Слайм-фонтан', icon: '⛲', cost: 400, science: 10 },
    { id: 'tree', name: 'Дерево-эхо', icon: '🌳', cost: 220, science: 6 },
    { id: 'teleporter', name: 'Телепорт', icon: '🌀', cost: 650, science: 15 }
  ],

  presets: [
    {
      id: 'starter',
      title: 'Старт новичка',
      badge: 'Лёгкий старт',
      desc: 'Пара розовых и полосатых слаймов + грядка морковки.',
      zones: {
        main: {
          plots: {
            0: { building: 'corral', slime1: 'pink', slime2: 'none', slimeCount: 5, upgrades: ['highWalls'] },
            1: { building: 'garden', crop: 'carrot', upgrades: [] },
            2: { building: 'coop', chicken: 'henhen', upgrades: [] }
          },
          decors: {
            0: 'lamp'
          }
        }
      }
    },
    {
      id: 'largo_farm',
      title: 'Ферма Ларго',
      badge: 'Больше плортов',
      desc: 'Гибриды медовых и скалистых слаймов с огородами.',
      zones: {
        main: {
          plots: {
            0: { building: 'corral', slime1: 'honey', slime2: 'rock', slimeCount: 6, upgrades: ['highWalls', 'airNet', 'autoFeeder'] },
            1: { building: 'corral', slime1: 'phosphor', slime2: 'tabby', slimeCount: 5, upgrades: ['highWalls', 'airNet'] },
            2: { building: 'garden', crop: 'pogo', upgrades: ['soil'] },
            3: { building: 'garden', crop: 'heartbeet', upgrades: ['soil'] }
          },
          decors: {
            0: 'fountain',
            1: 'tree'
          }
        }
      }
    },
    {
      id: 'night_grotto',
      title: 'Ночной Грот',
      badge: 'Грот + декор',
      desc: 'Уютная раскладка под пещеру с украшением и телепортом.',
      zones: {
        grotto: {
          plots: {
            0: { building: 'corral', slime1: 'phosphor', slime2: 'none', slimeCount: 8, upgrades: ['highWalls', 'airNet'] },
            1: { building: 'garden', crop: 'cuberry', upgrades: ['soil'] },
            2: { building: 'pond' }
          },
          decors: {
            0: 'teleporter',
            1: 'lamp'
          }
        }
      }
    }
  ]
};