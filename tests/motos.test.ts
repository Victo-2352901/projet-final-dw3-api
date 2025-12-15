/* eslint-disable @typescript-eslint/no-unsafe-assignment,@typescript-eslint/no-unsafe-call,@typescript-eslint/no-unsafe-member-access,@typescript-eslint/no-require-imports,n/no-unpublished-require */
import insertUrlParams from 'inserturlparams';
import { customDeepCompare } from 'jet-validators/utils';

import MotoRepo from '@src/repos/MotoRepo';

import { MOTO_NOT_FOUND_ERR } from '@src/services/MotoService';

import HttpStatusCodes from '@src/common/constants/HttpStatusCodes';
import { ValidationError } from '@src/common/util/route-errors';

import Paths from './common/Paths';
import { parseValidationErr, TRes } from './common/util';
import { agent } from './support/setup';
import { IMoto, Moto } from '@src/models/Motos';

/******************************************************************************
                               Constants
******************************************************************************/

// Données bidon pour les motos (simulacre de GET)
const DB_MOTOS: IMoto[] = [
  {
    _id: '6924b565ab56702cea',
    numero_concessionnaire: '1',
    marque: 'Yamaha',
    modele: 'MT-09',
    annee: 2023,
    dateMiseEnVente: new Date('2024-02-10'),
    disponible: true,
    prix: 10499,
    categories: ['Roadster', 'A2'],
    kilometrage: 3500,
    photo: 'https://cdn.dealerspike.com/imglib/v1/800x600/imglib/Assets/Inventory/0D/90/0D902C3D-408C-4287-955A-179741896FAB.jpg',
  },
  {
    _id: '6924b5650952a9d7c2',
    numero_concessionnaire: '2',
    marque: 'Kawasaki',
    modele: 'ZX-10R',
    annee: 2022,
    dateMiseEnVente: new Date('2023-08-15'),
    disponible: false,
    prix: 18999,
    categories: ['Sportive', 'Superbike'],
    kilometrage: 8900,
    photo: 'https://cdpcdn.dx1app.com/products-private/prod/824d9872-d284-4e06-bcdb-ce44f3d190ec/fccc0674-afed-4072-922d-a7fc00cdd653/00000000-0000-0000-0000-000000000000/92fc7be6-8c9b-42dc-96c9-adbb00884d38/d2567b4a-f33f-40b9-8028-b34b013df352/6000000001.jpg',
  },
  {
    _id: '6924b565f693a7893b',
    numero_concessionnaire: '3',
    marque: 'BMW',
    modele: 'M 1000 R',
    annee: 2024,
    dateMiseEnVente: new Date('2024-06-01'),
    disponible: true,
    prix: 21490,
    categories: ['Roadster', 'Hyper Naked'],
    kilometrage: 1200,
    photo: 'https://cdn.dealerspike.com/imglib/v1/800x600/imglib/Assets/Inventory/D5/AE/D5AE911C-CC0B-4D9F-BE4D-AB0F4FCFEE06.jpg',
  },
] as const;

// Don't compare 'id' and 'created' cause those are set dynamically by the
// database
const compareMotosArrays = customDeepCompare({
  onlyCompareProps:  [
    'numero_concessionnaire',
    'marque',
    'modele',
    'annee',
    'dateMiseEnVente',
    'disponible',
    'prix',
    'categories',
    'kilometrage',
    'photo',
  ],
});

const mockify = require('@jazim/mock-mongoose');
/******************************************************************************
                                 Tests
  IMPORTANT: Following TypeScript best practices, we test all scenarios that 
  can be triggered by a user under normal circumstances. Not all theoretically
  scenarios (i.e. a failed database connection). 
******************************************************************************/

describe('motoRouter', () => {
  const dbMotos: IMoto[] = [];

  // Extraire toutes les motos
  describe(`'GET:${Paths.Motos.Get}'`, () => {
    // Succès
    it(
      'doit retourner un JSON avec toutes les motos et un code de ' +
        `of '${HttpStatusCodes.OK}' si réussi.`,
      async () => {
        // Préparer le simulacre de Mongoose
        const data = [...DB_MOTOS];
        mockify(Moto).toReturn(data, 'find');
        const res: TRes<{ motos: IMoto[] }> = await agent.get(
          Paths.Motos.Get,
        );
        expect(res.status).toBe(HttpStatusCodes.OK);
        expect(compareMotosArrays(res.body.motos, DB_MOTOS)).toBeTruthy();
      },
    );
  });

  // Tester l'ajout d'une moto
  describe(`'POST:${Paths.Motos.Add}'`, () => {
    // Ajout réussi
    it(
      `doit retourner le code '${HttpStatusCodes.CREATED}' si la ` +
        'transaction est réussie',
      async () => {
        const moto: IMoto = {
          _id : '6924b565ab56702cbq',
          numero_concessionnaire: '4',
          marque: 'Suzuki',
          modele: 'Hayabusa',
          annee: 1999,
          dateMiseEnVente: new Date('2023-09-05'),
          disponible: true,
          prix: 13000,
          categories: ['Sportive', 'Hyper Sport'],
          kilometrage: 23000,
          photo: 'https://iconicmotorbikeauctions.com/wp-content/uploads/2022/10/Suzuki-Hayabusa-Front-Right-Featured.jpg',
        };
        // Préparer le simulacre de Mongoose
        mockify(Moto).toReturn(moto, 'save');
        const res = await agent.post(Paths.Motos.Add).send({ moto });
        expect(res.status).toBe(HttpStatusCodes.CREATED);
      },
    );

    // Paramètre manquant
    it(
      'doit retourner un JSON avec les erreurs et un code de ' +
        `'${HttpStatusCodes.BAD_REQUEST}' si un paramètre est ` +
        'manquant.',
      async () => {
        const res: TRes = await agent
          .post(Paths.Motos.Add)
          .send({ moto: null });
        expect(res.status).toBe(HttpStatusCodes.BAD_REQUEST);
        expect(res.body.error).toBe('Moto requise');
      },
    );
  });

  // Mise à jour d'une moto
  describe(`'PUT:${Paths.Motos.Update}'`, () => {
    // Succès
    it(
      `doit retourner un code de '${HttpStatusCodes.OK}' si la mise à jour ` +
        'est réussie.',
      async () => {
        const moto = { ...DB_MOTOS[0] };
        moto.modele = 'SX4';

        // Préparer le simulacre de Mongoose
        mockify(Moto).toReturn(moto, 'findOne').toReturn(moto, 'save');

        const res = await agent.put(Paths.Motos.Update).send({ moto });
        expect(res.status).toBe(HttpStatusCodes.OK);
      },
    );

    // Moto non trouvée
    it(
      'doit retourner un JSON avec erreur  ' +
        `'${MOTO_NOT_FOUND_ERR}' et un code de ` +
        `'${HttpStatusCodes.NOT_FOUND}' si l'id n'est pas trouvé.`,
      async () => {
        // Préparer le simulacre de Mongoose
        mockify(Moto).toReturn(null, 'findOne');
        const moto = {
            numero_concessionnaire: '5',
            marque: 'Triumph',
            modele: 'Street Triple',
            annee: 2020,
            dateMiseEnVente: new Date('2024-10-12'),
            disponible: true,
            prix: 9000,
            categories: ['Naked'],
            kilometrage: 10500,
            photo: 'https://www.motoarc.com/wp-content/uploads/2020/04/2020-Triumph-Street-Triple-RS-first-ride-review-RevZilla.png',     
          },
          res: TRes = await agent.put(Paths.Motos.Update).send({ moto });

        expect(res.status).toBe(HttpStatusCodes.NOT_FOUND);
        expect(res.body.error).toBe(MOTO_NOT_FOUND_ERR);
      },
    );
  });

  // Supprimer la moto
  describe(`'DELETE:${Paths.Motos.Delete}'`, () => {
    const getPath = (id: string) =>
      insertUrlParams(Paths.Motos.Delete, { id });

    // Succès
    it(
      `doit retourner un code de '${HttpStatusCodes.OK}' si la ` +
        'suppression est réussie.',
      async () => {
        // Préparer le simulacre de Mongoose
        mockify(Moto)
          .toReturn(DB_MOTOS[0], 'findOne')
          .toReturn(DB_MOTOS[0], 'findOneAndRemove');
        const id = DB_MOTOS[0].numero_concessionnaire,
          res = await agent.delete(getPath(id));
        expect(res.status).toBe(HttpStatusCodes.OK);
      },
    );

    // Moto non trouvée
    it(
      'doit retourner un JSON avec erreur ' +
        `'${MOTO_NOT_FOUND_ERR}' et un code de  ` +
        `'${HttpStatusCodes.NOT_FOUND}' si la moto est introuvable.`,
      async () => {
        // Préparer le simulacre de Mongoose
        mockify(Moto).toReturn(null, 'findOne');

        const res: TRes = await agent.delete(getPath('-1'));
        expect(res.status).toBe(HttpStatusCodes.NOT_FOUND);
        expect(res.body.error).toBe(MOTO_NOT_FOUND_ERR);
      },
    );
  });
});


// import insertUrlParams from 'inserturlparams';
// import { customDeepCompare } from 'jet-validators/utils';

// import MotoRepo from '@src/repos/MotoRepo';

// import { MOTO_NOT_FOUND_ERR } from '@src/services/MotoService';

// import HttpStatusCodes from '@src/common/constants/HttpStatusCodes';
// import { ValidationError } from '@src/common/util/route-errors';

// import Paths from './common/Paths';
// import { parseValidationErr, TRes } from './common/util';
// import { agent } from './support/setup';
// import { IMoto, Moto } from '@src/models/Motos';

// /******************************************************************************
//                                Constants
// ******************************************************************************/

// // Données bidon pour les auteurs (simulacre de GET)
// const DB_MOTOS: IMoto[] = [
//  {
//     _id: 1,
//     numero_concessionnaire: "1",
//     marque: "Yamaha",
//     modele: "MT-09",
//     annee: 2023,
//     dateMiseEnVente: new Date("2024-02-10"),
//     disponible: true,
//     prix: 10499,
//     categories: ["Roadster", "A2"],
//     kilometrage: 3500,
//     photo: "https://cdn.dealerspike.com/imglib/v1/800x600/imglib/Assets/Inventory/0D/90/0D902C3D-408C-4287-955A-179741896FAB.jpg"
//   },
//   {
//     _id: 2,
//     numero_concessionnaire: "2",
//     marque: "Kawasaki",
//     modele: "ZX-10R",
//     annee: 2022,
//     dateMiseEnVente: new Date("2023-08-15"),
//     disponible: false,
//     prix: 18999,
//     categories: ["Sportive", "Superbike"],
//     kilometrage: 8900,
//     photo: "https://cdpcdn.dx1app.com/products-private/prod/824d9872-d284-4e06-bcdb-ce44f3d190ec/fccc0674-afed-4072-922d-a7fc00cdd653/00000000-0000-0000-0000-000000000000/92fc7be6-8c9b-42dc-96c9-adbb00884d38/d2567b4a-f33f-40b9-8028-b34b013df352/6000000001.jpg"
//   },
//   {
//     _id: 3,
//     numero_concessionnaire: "3",
//     marque: "BMW",
//     modele: "M 1000 R",
//     annee: 2024,
//     dateMiseEnVente: new Date("2024-06-01"),
//     disponible: true,
//     prix: 21490,
//     categories: ["Roadster", "Hyper Naked"],
//     kilometrage: 1200,
//     photo: "https://cdn.dealerspike.com/imglib/v1/800x600/imglib/Assets/Inventory/D5/AE/D5AE911C-CC0B-4D9F-BE4D-AB0F4FCFEE06.jpg"
//   },
// ] as const;

// // Don't compare 'id' and 'created' cause those are set dynamically by the
// // database
// const compareUserArrays = customDeepCompare({
//   onlyCompareProps:  [
//     'numero_concessionnaire',
//     'marque',
//     'modele',
//     'annee',
//     'dateMiseEnVente',
//     'disponible',
//     'prix',
//     'categories',
//     'kilometrage',
//     'photo',
//   ],
// });

// const mockify = require('@jazim/mock-mongoose');
// /******************************************************************************
//                                  Tests
//   IMPORTANT: Following TypeScript best practices, we test all scenarios that 
//   can be triggered by a user under normal circumstances. Not all theoretically
//   scenarios (i.e. a failed database connection). 
// ******************************************************************************/

// describe('motoRouter', () => {
//   let dbMotos: IMoto[] = [];

//   // Extraire tous les auteurs
//   describe(`'GET:${Paths.Motos.Get}'`, () => {
//     // Succès
//     it(
//       'doit retourner un JSON avec tous les auteurs et un code de ' +
//         `of '${HttpStatusCodes.OK}' si réussi.`,
//       async () => {
//         // Préparer le simulacre de Mongoose
//         const data = [...DB_MOTOS];
//         mockify(Moto).toReturn(data, 'find');
//         const res: TRes<{ motos: IMoto[] }> = await agent.get(
//           Paths.Motos.Get,
//         );
//         expect(res.status).toBe(HttpStatusCodes.OK);
//         expect(compareUserArrays(res.body.motos, DB_MOTOS)).toBeTruthy();
//       },
//     );
//   });

//   // Tester l'ajout d'un auteur
//   describe(`'POST:${Paths.Motos.Add}'`, () => {
//     // Ajout réussi
//     it(
//       `doit retourner le code '${HttpStatusCodes.CREATED}' si la ` +
//         'transaction est réussie',
//       async () => {
//         const moto: IMoto = {
//             _id : 4,
//             numero_concessionnaire: "4",
//             marque: "Suzuki",
//             modele: "Hayabusa",
//             annee: 1999,
//             dateMiseEnVente: new Date("2023-09-05"),
//             disponible: true,
//             prix: 13000,
//             categories: ["Sportive", "Hyper Sport"],
//             kilometrage: 23000,
//             photo: "https://iconicmotorbikeauctions.com/wp-content/uploads/2022/10/Suzuki-Hayabusa-Front-Right-Featured.jpg"
//         };
//         // Préparer le simulacre de Mongoose
//         mockify(Moto).toReturn(moto, 'save');
//         const res = await agent.post(Paths.Motos.Add).send({ moto });
//         expect(res.status).toBe(HttpStatusCodes.CREATED);
//       },
//     );

//     // Paramètre manquant
//     it(
//       'doit retourner un JSON avec les erreurs et un code de ' +
//         `'${HttpStatusCodes.BAD_REQUEST}' si un paramètre est ` +
//         'manquant.',
//       async () => {
//         const res: TRes = await agent
//           .post(Paths.Motos.Add)
//           .send({ moto: null });
//         expect(res.status).toBe(HttpStatusCodes.BAD_REQUEST);
//         expect(res.body.error).toBe('Auteur requis');
//       },
//     );
//   });

//   // Mise à jour d'un auteur
//   describe(`'PUT:${Paths.Motos.Update}'`, () => {
//     // Succès
//     it(
//       `doit retourner un code de '${HttpStatusCodes.OK}' si la mise à jour ` +
//         'est réussie.',
//       async () => {
//         const moto = DB_MOTOS[0];
//         moto.modele = 'SX4';

//         // Préparer le simulacre de Mongoose
//         mockify(Moto).toReturn(moto, 'findOne').toReturn(moto, 'save');

//         const res = await agent.put(Paths.Motos.Update).send({ moto });
//         expect(res.status).toBe(HttpStatusCodes.OK);
//       },
//     );

//     // Réservation non trouvée
//     it(
//       'doit retourner un JSON avec erreur  ' +
//         `'${MOTO_NOT_FOUND_ERR}' et un code de ` +
//         `'${HttpStatusCodes.NOT_FOUND}' si l'id n'est pas trouvé.`,
//       async () => {
//         // Préparer le simulacre de Mongoose
//         mockify(Moto).toReturn(null, 'findOne');
//         const moto = {
//             numero_concessionnaire: "5",
//             marque: "Triumph",
//             modele: "Street Triple",
//             annee: 2020,
//             dateMiseEnVente: new Date("2024-10-12"),
//             disponible: true,
//             prix: 9000,
//             categories: ["Naked"],
//             kilometrage: 10500,
//             photo: "https://www.motoarc.com/wp-content/uploads/2020/04/2020-Triumph-Street-Triple-RS-first-ride-review-RevZilla.png"     
//           },
//           res: TRes = await agent.put(Paths.Motos.Update).send({ moto });

//         expect(res.status).toBe(HttpStatusCodes.NOT_FOUND);
//         expect(res.body.error).toBe(MOTO_NOT_FOUND_ERR);
//       },
//     );
//   });

//   // Supprimer la réservation
//   describe(`'DELETE:${Paths.Motos.Delete}'`, () => {
//     const getPath = (id: string) =>
//       insertUrlParams(Paths.Motos.Delete, { id });

//     // Succès
//     it(
//       `doit retourner un code de '${HttpStatusCodes.OK}' si la ` +
//         'suppression est réussie.',
//       async () => {
//         // Préparer le simulacre de Mongoose
//         mockify(Moto)
//           .toReturn(DB_MOTOS[0], 'findOne')
//           .toReturn(DB_MOTOS[0], 'findOneAndRemove');
//         const id = DB_MOTOS[0].numero_concessionnaire,
//           res = await agent.delete(getPath(id));
//         expect(res.status).toBe(HttpStatusCodes.OK);
//       },
//     );

//     // Réservation non trouvée
//     it(
//       'doit retourner un JSON avec erreur ' +
//         `'${MOTO_NOT_FOUND_ERR}' et un code de  ` +
//         `'${HttpStatusCodes.NOT_FOUND}' si la moto est introuvable.`,
//       async () => {
//         // Préparer le simulacre de Mongoose
//         mockify(Moto).toReturn(null, 'findOne');

//         const res: TRes = await agent.delete(getPath('-1'));
//         expect(res.status).toBe(HttpStatusCodes.NOT_FOUND);
//         expect(res.body.error).toBe(MOTO_NOT_FOUND_ERR);
//       },
//     );
//   });
// });

// // import insertUrlParams from 'inserturlparams';
// // import { customDeepCompare } from 'jet-validators/utils';

// // import MotoRepo from '@src/repos/MotoRepo';
// // import { MOTO_NOT_FOUND_ERR } from '@src/services/MotoService';

// // import HttpStatusCodes from '@src/common/constants/HttpStatusCodes';
// // import { ValidationError } from '@src/common/util/route-errors';

// // import Paths from './common/Paths';
// // import { parseValidationErr, TRes } from './common/util';
// // import { agent } from './support/setup';
// // import { IMoto, Moto } from '@src/models/Motos';

// // /******************************************************************************
// //                                Constants
// // ******************************************************************************/

// // // Données bidon pour les réservations (simulacre de GET)
// // const DB_MOTOS: IMoto[] = [
// //   {
// //     _id: 1,
// //     numero_concessionnaire: 1,
// //     marque: "Yamaha",
// //     modele: "MT-09",
// //     annee: 2023,
// //     dateMiseEnVente: new Date("2024-02-10"),
// //     disponible: true,
// //     prix: 10499,
// //     categories: ["Roadster", "A2"],
// //     kilometrage: 3500,
// //     photo: "https://cdn.dealerspike.com/imglib/v1/800x600/imglib/Assets/Inventory/0D/90/0D902C3D-408C-4287-955A-179741896FAB.jpg"
// //   },
// //   {
// //     _id: 2,
// //     numero_concessionnaire: 2,
// //     marque: "Kawasaki",
// //     modele: "ZX-10R",
// //     annee: 2022,
// //     dateMiseEnVente: new Date("2023-08-15"),
// //     disponible: false,
// //     prix: 18999,
// //     categories: ["Sportive", "Superbike"],
// //     kilometrage: 8900,
// //     photo: "https://cdpcdn.dx1app.com/products-private/prod/824d9872-d284-4e06-bcdb-ce44f3d190ec/fccc0674-afed-4072-922d-a7fc00cdd653/00000000-0000-0000-0000-000000000000/92fc7be6-8c9b-42dc-96c9-adbb00884d38/d2567b4a-f33f-40b9-8028-b34b013df352/6000000001.jpg"
// //   },
// //   {
// //     _id: 3,
// //     numero_concessionnaire: 3,
// //     marque: "BMW",
// //     modele: "M 1000 R",
// //     annee: 2024,
// //     dateMiseEnVente: new Date("2024-06-01"),
// //     disponible: true,
// //     prix: 21490,
// //     categories: ["Roadster", "Hyper Naked"],
// //     kilometrage: 1200,
// //     photo: "https://cdn.dealerspike.com/imglib/v1/800x600/imglib/Assets/Inventory/D5/AE/D5AE911C-CC0B-4D9F-BE4D-AB0F4FCFEE06.jpg"
// //   },
// // ] as const;


// // const compareMotosArrays = customDeepCompare({
// //   onlyCompareProps: [
// //     'numero_concessionnaire',
// //     'marque',
// //     'modele',
// //     'annee',
// //     'dateMiseEnVente',
// //     'disponible',
// //     'prix',
// //     'categories',
// //     'kilometrage',
// //     'photo',
// //   ],
// // });


// // /******************************************************************************
// //                                  Tests
// //   IMPORTANT: Following TypeScript best practices, we test all scenarios that 
// //   can be triggered by a user under normal circumstances. Not all theoretically
// //   scenarios (i.e. a failed database connection). 
// // ******************************************************************************/

// // describe('motoRouter', () => {
// //   let dbMoto: IMoto[] = [];

// //   // S'exécute avant chaque test
// //   beforeEach(async () => {
// //     dbMoto = DB_MOTOS;
// //   });

// //   // Extraire toutes les motos
// //   describe(`'GET:${Paths.Motos.Get}'`, () => {
// //     // Succès
// //     it(
// //       'doit retourner un JSON avec toutes les motos et un code de ' +
// //         `of '${HttpStatusCodes.OK}' si réussi.`,
// //       async () => {
// //         const res: TRes<{ motos: IMoto[] }> = await agent.get(
// //           Paths.Motos.Get,
// //         );
// //         expect(res.status).toBe(HttpStatusCodes.OK);
// //         expect(
// //           compareMotosArrays(res.body.motos, DB_MOTOS),
// //         ).toBeTruthy();
// //       },
// //     );
// //   });

// //   // Tester l'ajout d'une moto
// //   describe(`'POST:${Paths.Motos.Add}'`, () => {
// //     // Ajout réussi
// //     it(
// //       `doit retourner le code '${HttpStatusCodes.CREATED}' si la ` +
// //         'transaction est réussie',
// //       async () => {
// //         const moto = {
// //             numero_concessionnaire: 4,
// //             marque: "Suzuki",
// //             modele: "Hayabusa",
// //             annee: 1999,
// //             dateMiseEnVente: new Date("2023-09-05"),
// //             disponible: true,
// //             prix: 13000,
// //             categories: ["Sportive", "Hyper Sport"],
// //             kilometrage: 23000,
// //             photo: "https://iconicmotorbikeauctions.com/wp-content/uploads/2022/10/Suzuki-Hayabusa-Front-Right-Featured.jpg"
// //           },
// //           res = await agent.post(Paths.Motos.Add).send({ moto });
// //         expect(res.status).toBe(HttpStatusCodes.CREATED);
// //       },
// //     );

// //     // Paramètre manquant
// //     it(
// //       'doit retourner un JSON avec les erreurs et un code de ' +
// //         `'${HttpStatusCodes.BAD_REQUEST}' si un paramètre est ` +
// //         'manquant.',
// //       async () => {
// //         const res: TRes = await agent
// //           .post(Paths.Motos.Add)
// //           .send({ moto: null });
// //         expect(res.status).toBe(HttpStatusCodes.BAD_REQUEST);
// //         const errorObj = parseValidationErr(res.body.error);
// //         expect(errorObj.message).toBe(ValidationError.MESSAGE);
// //         expect(errorObj.errors[0].prop).toBe('moto');
// //       },
// //     );
// //   });

// //   // Mise à jour d'une moto
// //   describe(`'PUT:${Paths.Motos.Update}'`, () => {
// //     // Succès
// //     it(
// //       `doit retourner un code de '${HttpStatusCodes.OK}' si la mise à jour ` +
// //         'est réussie.',
// //       async () => {
// //         const moto = DB_MOTOS[0];
// //         moto.numero_concessionnaire = 1;
// //         const res = await agent
// //           .put(Paths.Motos.Update)
// //           .send({ reservation: moto });
// //         expect(res.status).toBe(HttpStatusCodes.OK);
// //       },
// //     );

// //     // Moto non trouvée
// //     it(
// //       'doit retourner un JSON avec erreur  ' +
// //         `'${MOTO_NOT_FOUND_ERR}' et un code de ` +
// //         `'${HttpStatusCodes.NOT_FOUND}' si l'id n'est pas trouvé.`,
// //       async () => {
// //         const moto = {
// //             numero_concessionnaire: 5,
// //             marque: "Triumph",
// //             modele: "Street Triple",
// //             annee: 2020,
// //             dateMiseEnVente: new Date("2024-10-12"),
// //             disponible: true,
// //             prix: 9000,
// //             categories: ["Naked"],
// //             kilometrage: 10500,
// //             photo: "https://www.motoarc.com/wp-content/uploads/2020/04/2020-Triumph-Street-Triple-RS-first-ride-review-RevZilla.png"
// //           },
// //           res: TRes = await agent
// //             .put(Paths.Motos.Update)
// //             .send({ moto });
// //         expect(res.status).toBe(HttpStatusCodes.NOT_FOUND);
// //         expect(res.body.error).toBe(MOTO_NOT_FOUND_ERR);
// //       },
// //     );
// //   });

// //   // Supprimer la réservation
// //   describe(`'DELETE:${Paths.Motos.Delete}'`, () => {
// //     const getPath = (id: number) =>
// //       insertUrlParams(Paths.Motos.Delete, { id });

// //     // Succès
// //     it(
// //       `doit retourner un code de '${HttpStatusCodes.OK}' si la ` +
// //         'suppression est réussie.',
// //       async () => {
// //         const id = dbMoto[0].numero_concessionnaire,
// //           res = await agent.delete(getPath(id));
// //         expect(res.status).toBe(HttpStatusCodes.OK);
// //       },
// //     );

// //     // Réservation non trouvée
// //     it(
// //       'doit retourner un JSON avec erreur ' +
// //         `'${MOTO_NOT_FOUND_ERR}' et un code de  ` +
// //         `'${HttpStatusCodes.NOT_FOUND}' si la réservation est introuvable.`,
// //       async () => {
// //         const res: TRes = await agent.delete(getPath(-1));
// //         expect(res.status).toBe(HttpStatusCodes.NOT_FOUND);
// //         expect(res.body.error).toBe(MOTO_NOT_FOUND_ERR);
// //       },
// //     );
// //   });
// // });