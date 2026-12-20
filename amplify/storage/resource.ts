import { defineStorage } from '@aws-amplify/backend';

export const storage = defineStorage({
  name: 'portfolioStorage',

  access: (allow) => ({
    'public/images/*': [
      allow.guest.to(['read']),
      allow.groups(['ADMINS']).to(['read', 'write', 'delete']),
    ],

    'public/resume/*': [
      allow.guest.to(['read']),
      allow.groups(['ADMINS']).to(['read', 'write', 'delete']),
    ],

    'public/documents/*': [
      allow.guest.to(['read']),
      allow.groups(['ADMINS']).to(['read', 'write', 'delete']),
    ],
  }),
});