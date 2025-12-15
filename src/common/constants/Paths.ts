import { get } from 'mongoose';

export default {
  Base: '/api',
  Motos: {
    Base: '/motos',
    Get: '/all',
    GetById: '/:id',
    GetByMarque: '/filtre/marque',
    GetByKiloMax: '/filtre/kiloMax',
    Add: '/add',
    Update: '/update',
    Delete: '/delete/:id',
  },
  GenerateToken: {
    Base: '/generatetoken',
    Get: '/',
  },
  Utilisateur:{
    Base: '/utilisateur',
    Get: '/all',
  },
} as const;
