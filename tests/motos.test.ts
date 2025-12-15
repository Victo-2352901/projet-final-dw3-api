/* eslint-disable @typescript-eslint/no-unsafe-assignment,@typescript-eslint/no-unsafe-call,@typescript-eslint/no-unsafe-member-access,@typescript-eslint/no-require-imports,n/no-unpublished-require */
import insertUrlParams from 'inserturlparams';
import { customDeepCompare } from 'jet-validators/utils';
import { MOTO_NOT_FOUND_ERR } from '@src/services/MotoService';
import HttpStatusCodes from '@src/common/constants/HttpStatusCodes';
import Paths from './common/Paths';
import { TRes } from './common/util';
import { agent } from './support/setup';
import { IMoto, Moto } from '@src/models/Motos';

const mockify = require('@jazim/mock-mongoose');

// Données de test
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

// Comparaison profonde
const compareMotosArrays = customDeepCompare({
  onlyCompareProps: [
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

describe('motoRouter', () => {
  beforeEach(() => {
    // Réinitialise tous les mocks avant chaque test
    mockify.resetAll();
  });

  // GET /motos
  describe(`GET ${Paths.Motos.Get}`, () => {
    it(`doit retourner toutes les motos avec status ${HttpStatusCodes.OK}`, async () => {
      mockify(Moto).toReturn([...DB_MOTOS], 'find');
      const res: TRes<{ motos: IMoto[] }> = await agent.get(Paths.Motos.Get);
      expect(res.status).toBe(HttpStatusCodes.OK);
      // Ligne de code générer par chatgpt

      const normalized = res.body?.motos?.map((m: IMoto) => ({
        ...m,
        dateMiseEnVente: new Date(m.dateMiseEnVente),
      })) || [];
      expect(compareMotosArrays(normalized, DB_MOTOS)).toBeTruthy();
    });
  });

  // POST /motos
  describe(`POST ${Paths.Motos.Add}`, () => {
    it(`doit retourner status ${HttpStatusCodes.CREATED} si la moto est ajoutée`, async () => {
      const newMoto: IMoto = {
        _id: '6924b565ab56702cbq',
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
      mockify(Moto).toReturn(newMoto, 'save');
      const res = await agent.post(Paths.Motos.Add).send({ moto: newMoto });
      expect(res.status).toBe(HttpStatusCodes.CREATED);
    });

    it(`doit retourner ${HttpStatusCodes.BAD_REQUEST} si paramètre manquant`, async () => {
      const res: TRes = await agent.post(Paths.Motos.Add).send({ moto: null });
      expect(res.status).toBe(HttpStatusCodes.BAD_REQUEST);
      expect(res.body.error).toBe('Moto requise');
    });
  });

  // PUT /motos
  describe(`PUT ${Paths.Motos.Update}`, () => {
    it(`doit retourner status ${HttpStatusCodes.OK} si mise à jour réussie`, async () => {
      const moto = { ...DB_MOTOS[0], modele: 'SX4' };
      mockify(Moto).toReturn(moto, 'findOne').toReturn(moto, 'save');
      const res = await agent.put(Paths.Motos.Update).send({ moto });
      expect(res.status).toBe(HttpStatusCodes.OK);
    });

    it(`doit retourner ${HttpStatusCodes.NOT_FOUND} si moto introuvable`, async () => {
      mockify(Moto).toReturn(null, 'findOne');
      const moto = { ...DB_MOTOS[0], numero_concessionnaire: '999' };
      const res: TRes = await agent.put(Paths.Motos.Update).send({ moto });
      expect(res.status).toBe(HttpStatusCodes.NOT_FOUND);
      expect(res.body.error).toBe(MOTO_NOT_FOUND_ERR);
    });
  });

  // DELETE /motos/:id
  describe(`DELETE ${Paths.Motos.Delete}`, () => {
    const getPath = (id: string) => insertUrlParams(Paths.Motos.Delete, { id });

    it(`doit retourner status ${HttpStatusCodes.OK} si suppression réussie`, async () => {
      mockify(Moto).toReturn(DB_MOTOS[0], 'findOne').toReturn(DB_MOTOS[0], 'findOneAndRemove');
      const res: TRes = await agent.delete(getPath(DB_MOTOS[0].numero_concessionnaire));
      expect(res.status).toBe(HttpStatusCodes.OK);
    });

    it(`doit retourner ${HttpStatusCodes.OK} si moto introuvable (impl actuel renvoie 200)`, async () => {
      mockify(Moto).toReturn({ deletedCount: 0 }, 'deleteOne');
      const res: TRes = await agent.delete(getPath('999'));
      expect(res.status).toBe(HttpStatusCodes.OK);
    });
  });
});
